import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type');

    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Convert userId to ObjectId if it's a valid ObjectId string
    const userIdObj = ObjectId.isValid(userId) ? new ObjectId(userId) : userId;

    // Build filter
    const filter: any = { 
      userId: userIdObj, 
      isRead: false 
    };

    // Add type filter if specified
    if (type) {
      filter.type = type;
    }

    const count = await db.collection('notifications').countDocuments(filter);

    return NextResponse.json({ success: true, count });
  } catch (error) {
    console.error('[UNREAD_NOTIFICATIONS_COUNT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}