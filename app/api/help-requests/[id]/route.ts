import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js 15
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Missing request ID' }, { status: 400 });
    }

    const body = await req.json();
    const { response, status } = body;

    const client = await clientPromise;
    const db = client.db();

    // Update help request
    const updateData: any = {
      updatedAt: new Date()
    };
    
    if (response !== undefined) {
      updateData.response = response;
    }
    
    if (status !== undefined) {
      updateData.status = status;
    }

    const result = await db.collection('help_requests').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Help request not found' }, { status: 404 });
    }

    // If status is changed to resolved, create notification for user
    if (status === 'resolved') {
      const request = await db.collection('help_requests').findOne({ _id: new ObjectId(id) });
      if (request) {
        await db.collection('notifications').insertOne({
          userId: request.userId,
          title: 'Help Request Resolved',
          message: `Your help request has been resolved: ${request.query.substring(0, 50)}${request.query.length > 50 ? '...' : ''}`,
          type: 'help_request_resolved',
          isRead: false,
          createdAt: new Date()
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[UPDATE_HELP_REQUEST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js 15
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Missing request ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Delete the help request
    const result = await db.collection('help_requests').deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, message: 'Help request not found' }, { status: 404 });
    }

    // Also delete related notifications
    await db.collection('notifications').deleteMany({
      relatedId: id
    });

    return NextResponse.json({ success: true, message: 'Help request deleted successfully' });
  } catch (error) {
    console.error('[DELETE_HELP_REQUEST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js 15
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Missing request ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const request = await db.collection('help_requests').findOne({ _id: new ObjectId(id) });

    if (!request) {
      return NextResponse.json({ success: false, message: 'Help request not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, request });
  } catch (error) {
    console.error('[GET_HELP_REQUEST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}