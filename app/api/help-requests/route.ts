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
          { userId: userId },
          { userId: new ObjectId(userId) }
        ]
      };
    }

    const requests = await db.collection('help_requests').find(filter).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({ success: true, requests });
  } catch (error) {
    console.error('[HELP_REQUESTS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, userEmail, userName, query, status } = body;

    // Validate required fields
    if (!userId || !query) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Create help request
    const result = await db.collection('help_requests').insertOne({
      userId: ObjectId.isValid(userId) ? new ObjectId(userId) : userId,
      userEmail: userEmail || '',
      userName: userName || '',
      query,
      status: status || 'pending',
      response: '',
      messages: [], // Initialize messages array
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create notification for admin
    const notification = {
      userId: 'admin',
      title: 'New Help Request',
      message: `New Help Request from ${userName || userEmail || userId}: '${query}'`,
      type: 'help_request',
      relatedId: result.insertedId,
      isRead: false,
      createdAt: new Date()
    };
    
    await db.collection('notifications').insertOne(notification);

    return NextResponse.json({ success: true, requestId: result.insertedId });
  } catch (error) {
    console.error('[CREATE_HELP_REQUEST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const requestId = params.id;
    
    if (!requestId) {
      return NextResponse.json(
        { success: false, message: 'Missing request ID' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Delete the help request
    const result = await db.collection('help_requests').deleteOne({
      _id: new ObjectId(requestId)
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Help request not found' },
        { status: 404 }
      );
    }

    // Also delete related notifications
    await db.collection('notifications').deleteMany({
      relatedId: requestId
    });

    return NextResponse.json({ success: true, message: 'Help request deleted successfully' });
  } catch (error) {
    console.error('[DELETE_HELP_REQUEST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// Add this new endpoint to get unread help request count for admin notifications
export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');

    if (action === 'unread-count') {
      const client = await clientPromise;
      const db = client.db();

      const count = await db.collection('help_requests').countDocuments({ status: 'pending' });

      return NextResponse.json({ success: true, count });
    }

    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('[HELP_REQUESTS_COUNT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}