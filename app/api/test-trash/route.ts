import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    
    // Test creating a sample item and moving it to trash
    const testItem = {
      name: 'Test Item',
      description: 'This is a test item for trash system',
      createdAt: new Date()
    };
    
    // Insert test item
    const result = await db.collection('test_items').insertOne(testItem);
    const itemId = result.insertedId.toString();
    
    // Move to trash
    await db.collection('trash').insertOne({
      originalId: itemId,
      type: 'test_item',
      data: testItem,
      deletedAt: new Date()
    });
    
    // Delete from original collection
    await db.collection('test_items').deleteOne({ _id: new ObjectId(itemId) });
    
    // Fetch trash items
    const trashItems = await db.collection('trash').find({ type: 'test_item' }).toArray();
    
    return NextResponse.json({ 
      success: true, 
      message: 'Trash system test completed successfully',
      trashItems: trashItems.map(item => ({
        ...item,
        id: item._id.toString()
      }))
    });
  } catch (error) {
    console.error('[TEST_TRASH_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Trash system test failed' }, { status: 500 });
  }
}