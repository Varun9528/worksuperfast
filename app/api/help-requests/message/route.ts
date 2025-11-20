import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { requestId, text, sender } = body;

    // Validate required fields
    if (!requestId || !text || !sender) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Create message
    const message = {
      id: new ObjectId().toString(),
      text,
      sender,
      timestamp: new Date().toISOString()
    };

    // Add message to help request
    const result = await db.collection('help_requests').updateOne(
      { _id: new ObjectId(requestId) },
      { 
        $push: { messages: message },
        $set: { updatedAt: new Date() }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Help request not found' },
        { status: 404 }
      );
    }

    // Get the help request to access user information
    const request = await db.collection('help_requests').findOne({ _id: new ObjectId(requestId) });
    
    if (!request) {
      return NextResponse.json(
        { success: false, message: 'Help request not found' },
        { status: 404 }
      );
    }

    // Send notification to the appropriate recipient based on sender
    if (sender === 'user') {
      // When user sends message, notify admin
      await db.collection('notifications').insertOne({
        userId: 'admin',
        title: 'New Message from User',
        message: `New message from ${request.userName || 'User'}: ${text.substring(0, 50)}${text.length > 50 ? '...' : ''}`,
        type: 'help_request_message',
        relatedId: requestId,
        isRead: false,
        createdAt: new Date()
      });
    } else if (sender === 'agent') {
      // When agent sends message, notify user
      await db.collection('notifications').insertOne({
        userId: request.userId,
        title: 'New Message from Support',
        message: `You have a new message from support regarding: ${request.query.substring(0, 30)}${request.query.length > 30 ? '...' : ''}`,
        type: 'help_request_message',
        relatedId: requestId,
        isRead: false,
        createdAt: new Date()
      });
    }

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error('[CREATE_HELP_MESSAGE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const requestId = searchParams.get('requestId');

    if (!requestId) {
      return NextResponse.json(
        { success: false, message: 'Missing request ID' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const request = await db.collection('help_requests').findOne({ _id: new ObjectId(requestId) });

    if (!request) {
      return NextResponse.json(
        { success: false, message: 'Help request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      messages: request.messages || [] 
    });
  } catch (error) {
    console.error('[GET_HELP_MESSAGES_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}