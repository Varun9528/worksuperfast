import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    console.log('Fetching user with ID:', id);

    if (!id) {
      return NextResponse.json({ success: false, message: 'Missing user ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    
    // Try to find user by ObjectId
    let user: any = null;
    if (ObjectId.isValid(id)) {
      console.log('Searching by ObjectId');
      user = await db.collection('users').findOne({ _id: new ObjectId(id) });
    }
    
    // If not found, try to find by string ID
    if (!user) {
      console.log('Searching by string ID');
      // Use a more flexible query for string IDs
      user = await db.collection('users').findOne({ 
        $or: [
          { _id: id },
          { id: id }
        ]
      });
    }

    console.log('Found user:', user);

    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    // Don't send password to client
    const userWithoutPassword = { ...user };
    delete userWithoutPassword.password;

    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('[USER_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}