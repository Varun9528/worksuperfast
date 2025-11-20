import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params to properly extract the id
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid notification ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Update notification to mark as read
    const result = await db.collection('notifications').updateOne(
      { _id: new ObjectId(id) },
      { $set: { isRead: true, updatedAt: new Date() } }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Notification not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('[MARK_NOTIFICATION_READ_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}