import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { stat } from 'fs/promises';

// Helper function to ensure uploads directory exists
async function ensureUploadsDir() {
  const uploadsDir = join(process.cwd(), 'public', 'uploads', 'payment-files');
  try {
    await stat(uploadsDir);
  } catch {
    await mkdir(uploadsDir, { recursive: true });
  }
  return uploadsDir;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    
    const file = formData.get('file') as File;
    const transactionId = formData.get('transactionId') as string;
    const sender = formData.get('sender') as string;
    const senderId = formData.get('senderId') as string;
    
    if (!file || !transactionId || !sender || !senderId) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    // Ensure uploads directory exists
    const uploadsDir = await ensureUploadsDir();
    
    // Create unique filename
    const fileExtension = file.name.split('.').pop();
    const filename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExtension}`;
    const filepath = join(uploadsDir, filename);
    
    // Convert File to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Save file
    await writeFile(filepath, buffer);
    
    // Set file URL
    const fileUrl = `/uploads/payment-files/${filename}`;
    
    return NextResponse.json({ 
      success: true, 
      fileUrl,
      message: 'File uploaded successfully' 
    });
  } catch (error) {
    console.error('[PAYMENT_FILE_UPLOAD_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// Disable body parsing for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};