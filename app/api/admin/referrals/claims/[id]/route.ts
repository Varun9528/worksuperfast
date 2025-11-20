import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { awardReferralReward } from '@/lib/referralService';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    const body = await req.json();
    const { status, adminNotes } = body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Find the claim
    const claim = await db.collection('referral_claims').findOne({ _id: new ObjectId(id) });
    
    if (!claim) {
      return NextResponse.json({ success: false, message: 'Claim not found' }, { status: 404 });
    }

    // Update claim status
    const updateData: any = {
      status,
      updatedAt: new Date()
    };

    if (adminNotes) {
      updateData.adminNotes = adminNotes;
    }

    await db.collection('referral_claims').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    // If approved, award the referral reward
    if (status === 'approved') {
      try {
        // Award the referral reward
        await awardReferralReward(claim.referralId.toString(), 'admin_approved');
        
        // Get referrer user details
        const referrer = await db.collection('users').findOne({ _id: new ObjectId(claim.userId) });
        
        if (referrer) {
          // Create notification for referrer
          await db.collection('notifications').insertOne({
            userId: claim.userId,
            title: 'Referral Reward Approved',
            message: `Your referral reward claim has been approved and ₹100 has been credited to your account. ${adminNotes ? `Admin notes: ${adminNotes}` : ''}`,
            type: 'referral_claim_approved',
            isRead: false,
            createdAt: new Date()
          });
        }
      } catch (error) {
        console.error('Error awarding referral reward:', error);
        return NextResponse.json({ success: false, message: 'Error awarding referral reward' }, { status: 500 });
      }
    } else if (status === 'rejected') {
      // If rejected, update the referral status back to eligible
      await db.collection('referrals').updateOne(
        { _id: new ObjectId(claim.referralId) },
        { 
          $set: { 
            status: 'eligible' // Make it eligible for re-claiming
          }
        }
      );
      
      // Create notification for referrer
      await db.collection('notifications').insertOne({
        userId: claim.userId,
        title: 'Referral Claim Rejected',
        message: `Your referral claim has been rejected. Reason: ${adminNotes || 'No reason provided'}`,
        type: 'referral_claim_rejected',
        isRead: false,
        createdAt: new Date()
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: `Claim ${status === 'approved' ? 'approved' : 'rejected'} successfully`
    });
  } catch (error) {
    console.error('[REFERRAL_CLAIM_UPDATE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id;

    const client = await clientPromise;
    const db = client.db();

    // Find the claim with referral and user details
    const claim = await db.collection('referral_claims').findOne({ _id: new ObjectId(id) });
    
    if (!claim) {
      return NextResponse.json({ success: false, message: 'Claim not found' }, { status: 404 });
    }

    // Get referral details
    const referral = await db.collection('referrals').findOne({ _id: new ObjectId(claim.referralId) });
    
    // Get user details
    const user = await db.collection('users').findOne({ _id: new ObjectId(claim.userId) });

    return NextResponse.json({ 
      success: true, 
      claim: {
        ...claim,
        _id: claim._id.toString(),
        referralId: claim.referralId.toString(),
        userId: claim.userId,
        createdAt: claim.createdAt.toISOString(),
        updatedAt: claim.updatedAt.toISOString()
      },
      referral,
      user
    });
  } catch (error) {
    console.error('[REFERRAL_CLAIM_GET_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}