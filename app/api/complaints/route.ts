import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    const client = await clientPromise;
    const db = client.db();

    let filter = {};
    if (userId) {
      filter = {
        $or: [
          { complainantId: userId },
          { complainantId: new ObjectId(userId) }
        ]
      };
    }

    const complaints = await db.collection('complaints').find(filter).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({ success: true, complaints });
  } catch (error) {
    console.error('[COMPLAINTS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Updated to match what the frontend is sending
    const { title, description, complaintType, priority, userEmail } = body;

    // Validate required fields
    if (!title || !description || !userEmail) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Get user ID from email
    const user = await db.collection('users').findOne({ email: userEmail });
    if (!user || !user._id) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Create complaint with the data the frontend is sending
    const result = await db.collection('complaints').insertOne({
      title,
      description,
      complaintType: complaintType || 'General',
      priority: priority || 'Medium',
      complainantId: user._id,
      status: 'Pending',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create notification for admin
    await db.collection('notifications').insertOne({
      userId: 'admin',
      title: 'New Complaint Filed',
      message: `A new complaint has been filed: ${title}`,
      type: 'complaint',
      relatedId: result.insertedId,
      isRead: false,
      createdAt: new Date()
    });

    return NextResponse.json({ success: true, complaintId: result.insertedId });
  } catch (error) {
    console.error('[CREATE_COMPLAINT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}