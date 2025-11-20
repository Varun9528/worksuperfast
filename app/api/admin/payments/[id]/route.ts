import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid payment ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the payment to get its data
    const payment = await db.collection('transactions').findOne({ _id: new ObjectId(id) });
    
    if (!payment) {
      return NextResponse.json({ success: false, message: 'Payment not found' }, { status: 404 });
    }
    
    // Move payment to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'payment',
      data: payment,
      deletedAt: new Date()
    });
    
    // Delete the payment from the transactions collection
    await db.collection('transactions').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Payment moved to trash successfully' });
  } catch (error) {
    console.error('[DELETE_PAYMENT_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to delete payment' }, { status: 500 });
  }
}