import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid complaint ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the complaint to get its data
    const complaint = await db.collection('complaints').findOne({ _id: new ObjectId(id) });
    
    if (!complaint) {
      return NextResponse.json({ success: false, message: 'Complaint not found' }, { status: 404 });
    }
    
    // Move complaint to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'complaint',
      data: complaint,
      deletedAt: new Date()
    });
    
    // Delete the complaint from the complaints collection
    await db.collection('complaints').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Complaint moved to trash successfully' });
  } catch (error) {
    console.error('[DELETE_COMPLAINT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to delete complaint' }, { status: 500 });
  }
}