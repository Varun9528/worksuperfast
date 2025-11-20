import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
    
    // Determine the original collection based on type
    let collectionName = '';
    switch (trashItem.type) {
      case 'job':
        collectionName = 'jobs';
        break;
      case 'contractor':
        collectionName = 'contractors';
        break;
      case 'complaint':
        collectionName = 'complaints';
        break;
      case 'contact':
        collectionName = 'contact_messages';
        break;
      case 'payment':
        collectionName = 'transactions';
        break;
      case 'referral':
        collectionName = 'referrals';
        break;
      case 'help':
        collectionName = 'help_requests';
        break;
      default:
        return NextResponse.json({ success: false, message: 'Unknown item type' }, { status: 400 });
    }
    
    // Restore the item to its original collection
    const restoredItem = {
      ...trashItem.data,
      _id: new ObjectId(trashItem.originalId),
      restoredAt: new Date()
    };
    
    // Insert the item back into its original collection
    await db.collection(collectionName).insertOne(restoredItem);
    
    // Remove from trash
    await db.collection('trash').deleteOne({
      _id: new ObjectId(id)
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Item restored successfully'
    });
  } catch (error) {
    console.error('[TRASH_RESTORE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to restore item' }, { status: 500 });
  }
}