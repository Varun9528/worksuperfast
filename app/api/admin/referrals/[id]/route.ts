import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid referral ID' }, { status: 400 });
    }
    
    const client = await clientPromise;
    const db = client.db();
    
    // Find the referral to get its data
    const referral = await db.collection('referrals').findOne({ _id: new ObjectId(id) });
    
    if (!referral) {
      return NextResponse.json({ success: false, message: 'Referral not found' }, { status: 404 });
    }
    
    // Move referral to trash collection
    await db.collection('trash').insertOne({
      originalId: id,
      type: 'referral',
      data: referral,
      deletedAt: new Date()
    });
    
    // Delete the referral from the referrals collection
    await db.collection('referrals').deleteOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({ success: true, message: 'Referral moved to trash successfully' });
  } catch (error) {
    console.error('[DELETE_REFERRAL_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Failed to delete referral' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status, notes } = await req.json();
    const { id } = params;

    if (!id || !status) {
      return NextResponse.json({ success: false, message: 'Missing referral ID or status' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Find the referral
    const referral = await db.collection('referrals').findOne({ _id: new ObjectId(id) });
    
    if (!referral) {
      return NextResponse.json({ success: false, message: 'Referral not found' }, { status: 404 });
    }

    // Update referral status
    const updateData: any = {
      status,
      notes,
      updatedAt: new Date()
    };

    // If marking as completed, set completedAt and create transaction
    if (status === 'completed' && referral.status !== 'completed') {
      updateData.completedAt = new Date();
      
      // Create transaction for reward
      const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      await db.collection('transactions').insertOne({
        userId: referral.referrerUserId,
        amount: 100,
        type: 'credit',
        status: 'completed',
        createdAt: new Date(),
        transactionId,
        description: `Referral reward for user ${referral.referredUserId}`,
        relatedId: id
      });
      
      updateData.transactionId = transactionId;
      
      // Send notification to referrer
      await db.collection('notifications').insertOne({
        userId: referral.referrerUserId,
        title: 'Referral Reward Approved',
        message: `Your referral reward of ₹100 has been approved and credited to your account.`,
        type: 'referral_reward',
        isRead: false,
        createdAt: new Date()
      });
      
      // Send notification to referred user
      if (referral.referredUserId) {
        await db.collection('notifications').insertOne({
          userId: referral.referredUserId,
          title: 'Referral Successful',
          message: `Congratulations! Your referral has been successful and the referrer has been rewarded.`,
          type: 'referral_success',
          isRead: false,
          createdAt: new Date()
        });
      }
    }
    
    // If marking as rejected, send notification to referrer
    if (status === 'rejected' && referral.status !== 'rejected') {
      await db.collection('notifications').insertOne({
        userId: referral.referrerUserId,
        title: 'Referral Request Rejected',
        message: `Your referral request has been rejected. Reason: ${notes || 'No reason provided'}`,
        type: 'referral_rejected',
        isRead: false,
        createdAt: new Date()
      });
      
      // Send notification to referred user
      if (referral.referredUserId) {
        await db.collection('notifications').insertOne({
          userId: referral.referredUserId,
          title: 'Referral Status Update',
          message: `Your referral request has been rejected by the admin. Reason: ${notes || 'No reason provided'}`,
          type: 'referral_rejected',
          isRead: false,
          createdAt: new Date()
        });
      }
    }

    // Update the referral
    await db.collection('referrals').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    return NextResponse.json({
      success: true,
      message: `Referral ${status} successfully`
    });
  } catch (error) {
    console.error('[UPDATE_REFERRAL_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}