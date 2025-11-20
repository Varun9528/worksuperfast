import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { sendNotification } from '@/lib/sendNotification';
import { ObjectId } from 'mongodb';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { status, response } = await req.json();
    
    const client = await clientPromise;
    const db = client.db();

    // First, get the current complaint data
    const currentComplaint = await db.collection('complaints').findOne({ _id: new ObjectId(params.id) });
    if (!currentComplaint) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    // Update complaint
    const updateData: any = { 
      status, 
      updatedAt: new Date() 
    };
    
    if (response) {
      updateData.response = response;
    }
    
    // If complaint is being resolved, set resolvedAt
    if (status === 'Resolved') {
      updateData.resolvedAt = new Date();
    }

    const result = await db.collection('complaints').updateOne(
      { _id: new ObjectId(params.id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
    }

    // Get the updated complaint
    const updatedComplaint = await db.collection('complaints').findOne({ _id: new ObjectId(params.id) });

    // Send notification to the user who submitted the complaint
    const user = await db.collection('users').findOne({ 
      _id: new ObjectId(currentComplaint.complainantId.toString()) 
    });
    
    if (user) {
      let message = '';
      if (status === 'Resolved') {
        message = `Your complaint "${currentComplaint.title}" has been resolved. Admin response: ${response || 'No additional response provided.'}`;
      } else if (status === 'In Progress') {
        message = `Your complaint "${currentComplaint.title}" is now being reviewed by our team.`;
      } else {
        message = `Status of your complaint "${currentComplaint.title}" has been updated to ${status}.`;
      }
      
      await sendNotification(user._id.toString(), message);
    }

    return NextResponse.json(updatedComplaint);
  } catch (error) {
    console.error('Error updating complaint:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}