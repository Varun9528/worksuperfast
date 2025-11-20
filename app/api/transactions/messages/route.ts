import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { transactionId, sender, senderId, message, fileUrl, fileName, fileType } = body;

    if (!transactionId || !sender || !senderId) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const messageData = {
      transactionId: new ObjectId(transactionId),
      sender,
      senderId,
      message: message || '',
      fileUrl: fileUrl || undefined,
      fileName: fileName || undefined,
      fileType: fileType || undefined,
      createdAt: new Date(),
      isRead: false
    };

    const result = await db.collection('payment_messages').insertOne(messageData);

    // Return the created message with its ID
    const createdMessage = {
      ...messageData,
      _id: result.insertedId.toString()
    };

    // Create notification for the recipient
    let recipientId = '';
    let recipientType = '';
    let notificationTitle = '';
    let notificationMessage = '';

    // Get transaction details to determine recipient
    const transaction = await db.collection('transactions').findOne({ _id: new ObjectId(transactionId) });
    
    if (transaction) {
      if (sender === 'admin') {
        // Message from admin to user (contractor)
        recipientId = transaction.contractor.toString();
        recipientType = 'user';
        notificationTitle = 'New Message from Admin';
        notificationMessage = message ? `New message regarding payment: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}` : 'New file uploaded regarding your payment';
      } else {
        // Message from user to admin
        recipientId = 'admin';
        recipientType = 'admin';
        notificationTitle = 'New Message from User';
        notificationMessage = message ? `New message regarding payment: ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}` : 'New file uploaded regarding payment';
      }

      // Create notification
      await db.collection('notifications').insertOne({
        userId: recipientId,
        title: notificationTitle,
        message: notificationMessage,
        type: 'payment_message',
        relatedId: transactionId,
        isRead: false,
        createdAt: new Date()
      });

      // Emit WebSocket event for real-time notification if socket.io is available
      // Note: In a Next.js API route, we can't directly access socket.io instance
      // This would typically be handled by the server.js file or through a different approach
    }

    return NextResponse.json({ success: true, message: createdMessage });
  } catch (error) {
    console.error('[PAYMENT_MESSAGE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}