// app/api/jobs/[id]/route.ts
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const { status, adminId } = await req.json();

  if (!['approved', 'rejected'].includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const db = client.db();
    
    // Prepare update data
    const updateData: any = {
      status,
      approvedAt: new Date(),
    };
    
    // Handle adminId - if it's a valid ObjectId, use it, otherwise use as string
    if (adminId) {
      if (ObjectId.isValid(adminId)) {
        updateData.approvedBy = new ObjectId(adminId);
      } else {
        updateData.approvedBy = adminId; // Use as string
      }
    }
    
    const result = await db.collection('jobs').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: updateData,
      }
    );
    
    // If job was updated successfully, send notification to job owner
    if (result.matchedCount > 0) {
      // Get the job details to get the owner ID
      const job = await db.collection('jobs').findOne({ _id: new ObjectId(id) });
      
      if (job && job.postedBy) {
        // Create notification for job owner
        await db.collection('notifications').insertOne({
          userId: job.postedBy,
          title: `Job ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your job "${job.title}" has been ${status}.`,
          type: 'job_status',
          isRead: false,
          createdAt: new Date()
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin update failed:', error);
    return NextResponse.json({ success: false, message: 'Admin update failed' }, { status: 500 });
  }
}

// Add DELETE method to move job to trash
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;

  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, message: 'Invalid job ID' }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const db = client.db();
    
    // Find the job to get its data
    const job = await db.collection('jobs').findOne({ _id: new ObjectId(id) });
    
    if (!job) {
      return NextResponse.json({ success: false, message: 'Job not found' }, { status: 404 });
    }
    
    // Move job to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'job',
      data: job,
      deletedAt: new Date()
    });
    
    // Delete the job from the jobs collection
    await db.collection('jobs').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Job moved to trash successfully' });
  } catch (error) {
    console.error('Delete job failed:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete job' }, { status: 500 });
  }
}