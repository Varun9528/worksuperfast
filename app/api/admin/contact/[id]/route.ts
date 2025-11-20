import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid contact message ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the contact message to get its data
    const contactMessage = await db.collection('contact_messages').findOne({ _id: new ObjectId(id) });
    
    if (!contactMessage) {
      return NextResponse.json({ success: false, message: 'Contact message not found' }, { status: 404 });
    }
    
    // Move contact message to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'contact',
      data: contactMessage,
      deletedAt: new Date()
    });
    
    // Delete the contact message from the contact_messages collection
    await db.collection('contact_messages').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Contact message moved to trash successfully' });
  } catch (error) {
    console.error('[DELETE_CONTACT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to delete contact message' }, { status: 500 });
  }
}