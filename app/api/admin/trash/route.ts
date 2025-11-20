import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// Get all items in trash
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    
    const trashItems = await db.collection('trash').find({}).sort({ deletedAt: -1 }).toArray();
    
    return NextResponse.json({ 
      success: true, 
      trashItems: trashItems.map(item => ({
        ...item,
        id: item._id.toString(),
        deletedAt: item.deletedAt
      }))
    });
  } catch (error) {
    console.error('[TRASH_GET_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch trash items' }, { status: 500 });
  }
}

// Move item to trash (this would be called by the delete endpoints)
export async function POST(req: NextRequest) {
  try {
    const { id, type, data } = await req.json();
    
    if (!id || !type || !data) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Add item to trash collection
    const result = await db.collection('trash').insertOne({
      originalId: id,
      type,
      data,
      deletedAt: new Date()
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Item moved to trash',
      trashId: result.insertedId.toString()
    });
  } catch (error) {
    console.error('[TRASH_POST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to move item to trash' }, { status: 500 });
  }
}

// Permanently delete item from trash
export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    
    if (!id) {
      return NextResponse.json({ success: false, message: 'Missing item ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Permanently delete from trash collection
    const result = await db.collection('trash').deleteOne({
      _id: new ObjectId(id)
    });
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, message: 'Item not found in trash' }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Item permanently deleted'
    });
  } catch (error) {
    console.error('[TRASH_DELETE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to permanently delete item' }, { status: 500 });
  }
}