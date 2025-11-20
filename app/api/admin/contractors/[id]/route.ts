import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid contractor ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the contractor to get its data
    const contractor = await db.collection('contractors').findOne({ _id: new ObjectId(id) });
    
    if (!contractor) {
      return NextResponse.json({ success: false, message: 'Contractor not found' }, { status: 404 });
    }
    
    // Move contractor to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'contractor',
      data: contractor,
      deletedAt: new Date()
    });
    
    // Delete the contractor from the contractors collection
    await db.collection('contractors').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Contractor moved to trash successfully' });
  } catch (error) {
    console.error('[DELETE_CONTRACTOR_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to delete contractor' }, { status: 500 });
  }
}