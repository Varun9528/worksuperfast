import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { stat } from 'fs/promises';

// Helper function to ensure uploads directory exists
async function ensureUploadsDir() {
  const uploadsDir = join(process.cwd(), 'public', 'uploads');
  try {
    await stat(uploadsDir);
  } catch {
    await mkdir(uploadsDir, { recursive: true });
  }
  return uploadsDir;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');

    const client = await clientPromise;
    const db = client.db();

    let filter: any = {};
    
    // Add user filter if provided
    if (userId) {
      filter = {
        $or: [
          { postedBy: userId },
          { postedBy: new ObjectId(userId) }
        ]
      };
    }
    
    // Add status filter if provided
    if (status) {
      filter.status = status;
    } else if (!userId) {
      // If no user filter and no status filter, only show approved jobs
      filter.status = 'approved';
    }

    const jobs = await db.collection('jobs').find(filter).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({ success: true, jobs });
  } catch (error) {
    console.error('[JOBS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const paymentType = formData.get('paymentType') as string;
    const payment = formData.get('payment') as string;
    const state = formData.get('state') as string;
    const city = formData.get('city') as string;
    const pincode = formData.get('pincode') as string;
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const location = formData.get('location') as string;
    const postedBy = formData.get('postedBy') as string;
    const photo = formData.get('photo') as File | null;

    // Handle photo upload
    let photoUrl: string | null = null;
    if (photo && photo.size > 0) {
      // Ensure uploads directory exists
      const uploadsDir = await ensureUploadsDir();
      
      // Create unique filename
      const filename = `${Date.now()}_${photo.name}`;
      const filepath = join(uploadsDir, filename);
      
      // Convert File to Buffer
      const bytes = await photo.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      // Save file
      await writeFile(filepath, buffer);
      
      // Set photo URL
      photoUrl = `/uploads/${filename}`;
    }

    const jobData: any = {
      title,
      description,
      category,
      paymentType,
      payment: payment ? parseFloat(payment) : 0,
      originalPayment: payment ? parseFloat(payment) : 0, // Store original payment amount
      state,
      city,
      pincode,
      name,
      phone,
      email,
      location: location ? JSON.parse(location) : null,
      postedBy,
      status: 'pending', // Set default status to pending
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Only add photo if it exists
    if (photoUrl) {
      jobData.photo = photoUrl;
    }

    const client = await clientPromise;
    const db = client.db();
    const result = await db.collection('jobs').insertOne(jobData);

    // Create notification for admin
    await db.collection('notifications').insertOne({
      userId: 'admin',
      title: 'New Job Posted',
      message: `A new job has been posted: ${title}`,
      type: 'job_posted',
      relatedId: result.insertedId,
      isRead: false,
      createdAt: new Date()
    });

    return NextResponse.json({ success: true, insertedId: result.insertedId });
  } catch (error) {
    console.error('[CREATE_JOB_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}