import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // Allow both ObjectId and string user IDs
    const client = await clientPromise;
    const db = client.db();

    // Create query that can match both ObjectId and string userIds
    let query;
    if (ObjectId.isValid(id)) {
      // If id is a valid ObjectId, search for both ObjectId and string versions
      query = {
        $or: [
          { userId: new ObjectId(id) },
          { userId: id }
        ]
      };
    } else {
      // If id is not an ObjectId, search as string
      query = { userId: id };
    }

    // Fetch contact requests for this user
    const contactRequests = await db.collection('contact_messages')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, contactRequests });
  } catch (error) {
    console.error('[USER_CONTACT_REQUESTS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}