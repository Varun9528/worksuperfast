import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { status, reply } = body;

    // Validate ID
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid message ID' }, { status: 400 });
    }

    // Validate status if provided
    if (status && !['pending', 'resolved'].includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Prepare update object
    const updateData: any = {
      updatedAt: new Date()
    };

    // Add status to update if provided
    if (status) {
      updateData.status = status;
    }

    // Add reply to update if provided
    if (reply) {
      updateData.reply = reply;
      updateData.repliedAt = new Date();
    }

    // Update contact message
    const result = await db.collection('contact_messages').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Message not found' }, { status: 404 });
    }

    // If marking as resolved or sending a reply, create notification for the user
    if ((status === 'resolved' || reply) && !body.skipNotification) {
      // Get the message to find the user's email
      const message = await db.collection('contact_messages').findOne({ _id: new ObjectId(id) });
      
      if (message) {
        // Create notification for the user
        await db.collection('notifications').insertOne({
          userId: message.userId || message.email, // Use userId if available, otherwise email
          title: 'Response to Your Contact Request',
          message: reply 
            ? `Admin replied to your contact request: ${reply.substring(0, 50)}${reply.length > 50 ? '...' : ''}`
            : `We have responded to your contact request: ${message.subject}`,
          type: 'contact_response',
          relatedId: id,
          isRead: false,
          createdAt: new Date()
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[UPDATE_CONTACT_MESSAGE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}