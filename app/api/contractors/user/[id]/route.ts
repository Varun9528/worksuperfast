import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = params.id;
    console.log('Fetching contractor for user ID:', userId); // Debug log
    
    if (!ObjectId.isValid(userId)) {
      console.log('Invalid user ID:', userId); // Debug log
      return NextResponse.json({ success: false, message: 'Invalid user ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    
    // Find contractor record for this user
    const contractor = await db.collection('contractors').findOne({ 
      userId: new ObjectId(userId) 
    });
    console.log('Found contractor:', contractor); // Debug log
    
    if (!contractor) {
      console.log('Contractor profile not found for user ID:', userId); // Debug log
      return NextResponse.json({ success: false, message: 'Contractor profile not found' }, { status: 404 });
    }
    
    // Return contractor details
    return NextResponse.json({ 
      success: true, 
      contractor: {
        _id: contractor._id,
        userId: contractor.userId,
        status: contractor.status,
        name: contractor.name,
        email: contractor.email,
        phone: contractor.phone
      }
    });
  } catch (error) {
    console.error('[CONTRACTOR_USER_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}