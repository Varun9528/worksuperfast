import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Create query that can match both ObjectId and string userIds
    let query: any = {};
    
    if (ObjectId.isValid(userId)) {
      // If userId is a valid ObjectId, search for both ObjectId and string versions
      query.$or = [
        { userId: new ObjectId(userId) },
        { userId: userId }
      ];
    } else {
      // If userId is not an ObjectId, search as string
      query.userId = userId;
    }

    const contractors = await db.collection('contractors').find(query).toArray();

    return NextResponse.json({ success: true, contractors });
  } catch (error) {
    console.error('[CONTRACTORS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, message: 'Contractor ID is required' }, { status: 400 });
    }

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid contractor ID' }, { status: 400 });
    }

    const body = await req.json();
    const { bankName, bankAccountNumber, upiId } = body;

    const client = await clientPromise;
    const db = client.db();

    // Update contractor information
    const result = await db.collection('contractors').updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          bankName: bankName || '',
          bankAccountNumber: bankAccountNumber || '',
          upiId: upiId || '',
          updatedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Contractor not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Contractor details updated successfully' });
  } catch (error) {
    console.error('[CONTRACTOR_UPDATE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}