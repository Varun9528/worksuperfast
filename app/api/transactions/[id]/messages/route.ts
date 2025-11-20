import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js
    const { id: transactionId } = await params;

    if (!transactionId) {
      return NextResponse.json({ success: false, message: 'Transaction ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const messages = await db.collection('payment_messages')
      .find({ transactionId: new ObjectId(transactionId) })
      .sort({ createdAt: 1 })
      .toArray();

    // Convert ObjectId to string for serialization
    const formattedMessages = messages.map(msg => ({
      ...msg,
      _id: msg._id.toString(),
      createdAt: msg.createdAt.toISOString()
    }));

    return NextResponse.json({ success: true, messages: formattedMessages });
  } catch (error) {
    console.error('[TRANSACTION_MESSAGES_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}