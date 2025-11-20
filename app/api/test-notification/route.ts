import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: Request) {
  try {
    const { userId, title, message } = await req.json();
    
    if (!userId || !message) {
      return NextResponse.json({ message: 'userId and message are required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const notification = {
      userId: ObjectId.isValid(userId) ? new ObjectId(userId) : userId,
      title: title || 'Test Notification',
      message,
      type: 'test',
      isRead: false,
      createdAt: new Date(),
    };

    const result = await db.collection('notifications').insertOne(notification);

    return NextResponse.json({ 
      message: 'Test notification created successfully',
      notificationId: result.insertedId
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating test notification:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}