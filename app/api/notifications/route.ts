import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET - Fetch notifications for a user
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Convert userId to ObjectId if it's a valid ObjectId string
    const userIdObj = ObjectId.isValid(userId) ? new ObjectId(userId) : userId;

    const notifications = await db.collection('notifications')
      .find({ userId: userIdObj })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    return NextResponse.json({ 
      success: true, 
      notifications: notifications.map(notification => ({
        ...notification,
        _id: notification._id.toString(),
        createdAt: notification.createdAt.toISOString()
      }))
    });
  } catch (error) {
    console.error('[FETCH_NOTIFICATIONS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// POST - Create a new notification
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, title, message, type, isRead = false } = body;

    // Validate required fields
    if (!userId || !title || !message) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Create notification
    const result = await db.collection('notifications').insertOne({
      userId: ObjectId.isValid(userId) ? new ObjectId(userId) : userId,
      title,
      message,
      type: type || 'general',
      isRead,
      createdAt: new Date()
    });

    return NextResponse.json({ 
      success: true, 
      notificationId: result.insertedId.toString() 
    }, { status: 201 });
  } catch (error) {
    console.error('[CREATE_NOTIFICATION_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// PUT - Update a notification (mark as read, etc.)
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js 15
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Notification ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const { isRead } = body;

    const client = await clientPromise;
    const db = client.db();

    const updateData: any = {};
    if (isRead !== undefined) {
      updateData.isRead = isRead;
    }

    const result = await db.collection('notifications').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Notification not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[UPDATE_NOTIFICATION_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// DELETE - Remove a notification
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js 15
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Notification ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('notifications').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, message: 'Notification not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE_NOTIFICATION_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}