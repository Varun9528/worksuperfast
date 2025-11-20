import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message, userId } = body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Save contact message to database
    const result = await db.collection('contact_messages').insertOne({
      name,
      email,
      phone: phone || '',
      subject,
      message,
      userId: userId || null, // Store userId if provided
      createdAt: new Date(),
      status: 'pending'
    });

    // Create notification for admin
    await db.collection('notifications').insertOne({
      userId: 'admin',
      title: 'New Contact Message',
      message: `New contact message from ${name}: ${subject}`,
      type: 'contact',
      relatedId: result.insertedId,
      isRead: false,
      createdAt: new Date()
    });

    return NextResponse.json({ success: true, messageId: result.insertedId });
  } catch (error) {
    console.error('[CONTACT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}