import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, message: 'Missing userId' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Create query that can match both ObjectId and string userIds
    let query: any = {};
    
    if (ObjectId.isValid(userId)) {
      // If userId is a valid ObjectId, search for both ObjectId and string versions
      query.$or = [
        { userId: new ObjectId(userId) },
        { userId: userId }
      ];
    } else {
      // If userId is not an ObjectId, search as string
      query.userId = userId;
    }

    const notifications = await db
      .collection('notifications')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}