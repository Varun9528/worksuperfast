import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid trash item ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the item in trash
    const trashItem = await db.collection('trash').findOne({
      _id: new ObjectId(id)
    });
    
    if (!trashItem) {
      return NextResponse.json({ success: false, message: 'Trash item not found' }, { status: 404 });
    }
    
    // Permanently delete the item from trash
    await db.collection('trash').deleteOne({
      _id: new ObjectId(id)
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Item permanently deleted'
    });
  } catch (error) {
    console.error('[TRASH_PERMANENT_DELETE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to permanently delete item' }, { status: 500 });
  }
}