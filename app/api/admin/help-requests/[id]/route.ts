import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid help request ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the help request to get its data
    const helpRequest = await db.collection('help_requests').findOne({ _id: new ObjectId(id) });
    
    if (!helpRequest) {
      return NextResponse.json({ success: false, message: 'Help request not found' }, { status: 404 });
    }
    
    // Move help request to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'help request',
      data: helpRequest,
      deletedAt: new Date()
    });
    
    // Delete the help request from the help_requests collection
    await db.collection('help_requests').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Help request moved to trash successfully' });
  } catch (error) {
    console.error('[DELETE_HELP_REQUEST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to delete help request' }, { status: 500 });
  }
}