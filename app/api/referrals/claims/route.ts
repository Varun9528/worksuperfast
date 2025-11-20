import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const userId = formData.get('userId') as string;
    const referralId = formData.get('referralId') as string;
    const claimReason = formData.get('claimReason') as string;
    const proofFile = formData.get('proof') as File | null;

    console.log('=== DEBUG: Referral Claim Submission ===');
    console.log('userId:', userId);
    console.log('referralId:', referralId);
    console.log('claimReason:', claimReason);

    if (!userId || !referralId || !claimReason) {
      console.log('Missing required fields');
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // First, let's try to find the referral by ID alone to see if it exists
    let referral: any = null;
    try {
      const referralObjectId = new ObjectId(referralId);
      console.log('Searching for referral with ID:', referralObjectId);
      
      // Try to find with ObjectId first
      try {
        referral = await db.collection('referrals').findOne({ _id: referralObjectId });
        console.log('Found with ObjectId query:', referral ? 'YES' : 'NO');
      } catch (objectIdError) {
        console.log('ObjectId query failed');
      }
      
      if (!referral) {
        // Try with string ID
        try {
          const stringQuery: any = { _id: referralId };
          referral = await db.collection('referrals').findOne(stringQuery);
          console.log('Found with string query:', referral ? 'YES' : 'NO');
        } catch (stringError) {
          console.log('String query failed');
        }
      }
      
      if (!referral) {
        console.log('Referral not found with any query approach');
        // Let's check what referrals actually exist
        const allReferrals = await db.collection('referrals').find({}).toArray();
        console.log('All referrals in database:', allReferrals.map(r => ({
          id: r._id.toString(),
          referrerUserId: r.referrerUserId,
          status: r.status
        })));
        return NextResponse.json({ success: false, message: 'Referral not found' }, { status: 404 });
      }
      
      console.log('Found referral:', JSON.stringify(referral, null, 2));
      
      // Now check if it belongs to the user - handle both string and ObjectId formats
      const userMatches = [
        referral.referrerUserId === userId,
        referral.referrerUserId?.toString() === userId,
        referral.referrerUserId instanceof ObjectId && referral.referrerUserId.toString() === userId
      ];
      
      console.log('User match checks:', userMatches);
      
      const userBelongsToReferral = userMatches.some(match => match);
      if (!userBelongsToReferral) {
        console.log('Referral does not belong to user');
        console.log('- Referral referrerUserId:', referral.referrerUserId);
        console.log('- Request userId:', userId);
        console.log('- Typeof referrerUserId:', typeof referral.referrerUserId);
        console.log('- Typeof userId:', typeof userId);
        return NextResponse.json({ success: false, message: 'Referral does not belong to user' }, { status: 403 });
      }
      
      // Check if referral is eligible
      const isEligible = referral.status === 'eligible';
      if (!isEligible) {
        console.log('Referral is not eligible. Current status:', referral.status);
        let userFriendlyMessage = `Referral is not eligible for claiming. Current status: ${referral.status}`;
        
        // Provide more specific messages based on status
        if (referral.status === 'completed') {
          userFriendlyMessage = 'This referral reward has already been claimed and approved. You cannot claim it again.';
        } else if (referral.status === 'claimed') {
          userFriendlyMessage = 'This referral has already been claimed and is awaiting admin approval.';
        } else if (referral.status === 'registered') {
          userFriendlyMessage = 'This referral is not yet eligible for claiming. The referred user needs to complete a job or add a contractor first.';
        }
        
        return NextResponse.json({ success: false, message: userFriendlyMessage }, { status: 400 });
      }
      
    } catch (error) {
      console.error('Error finding referral:', error);
      return NextResponse.json({ success: false, message: 'Invalid referral ID format' }, { status: 400 });
    }

    // Update referral status to claimed
    await db.collection('referrals').updateOne(
      { _id: new ObjectId(referralId) },
      { 
        $set: { 
          status: 'claimed',
          claimedAt: new Date()
        }
      }
    );

    // Create claim request
    const claimData = {
      referralId: new ObjectId(referralId),
      userId: new ObjectId(userId), // Store as ObjectId
      claimReason,
      status: 'pending', // Pending admin review
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('referral_claims').insertOne(claimData);

    // Create notification for admin
    await db.collection('notifications').insertOne({
      userId: 'admin',
      title: 'New Referral Reward Claim Submitted',
      message: `A user has submitted a referral reward claim. Please review and approve the claim. Reason: ${claimReason}`,
      type: 'referral_claim_submitted',
      relatedId: result.insertedId.toString(),
      isRead: false,
      createdAt: new Date()
    });

    // Create notification for user
    await db.collection('notifications').insertOne({
      userId,
      title: 'Referral Claim Submitted',
      message: 'Your referral claim has been submitted and is awaiting admin review and approval.',
      type: 'referral_claim_pending',
      isRead: false,
      createdAt: new Date()
    });

    return NextResponse.json({ 
      success: true, 
      claimId: result.insertedId.toString(),
      message: 'Referral claim submitted successfully. Awaiting admin approval.' 
    });
  } catch (error) {
    console.error('[REFERRAL_CLAIM_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Fetch claims for the user - handle both string and ObjectId formats
    let claims: any[] = [];
    try {
      // Try with ObjectId first
      try {
        const objectIdQuery: any = { userId: new ObjectId(userId) };
        claims = await db.collection('referral_claims')
          .find(objectIdQuery)
          .sort({ createdAt: -1 })
          .toArray();
      } catch (objectIdError) {
        console.log('ObjectId query failed for claims');
      }
      
      // If ObjectId fails, try with string
      if (claims.length === 0) {
        try {
          const stringQuery: any = { userId: userId };
          claims = await db.collection('referral_claims')
            .find(stringQuery)
            .sort({ createdAt: -1 })
            .toArray();
        } catch (stringError) {
          console.log('String query failed for claims');
        }
      }
    } catch (error) {
      console.log('Both query approaches failed for claims');
    }

    // Convert ObjectId to string for serialization
    const serializedClaims = claims.map(claim => ({
      ...claim,
      _id: claim._id.toString(),
      referralId: claim.referralId.toString(),
      userId: claim.userId.toString ? claim.userId.toString() : claim.userId,
      createdAt: claim.createdAt.toISOString(),
      updatedAt: claim.updatedAt.toISOString()
    }));

    return NextResponse.json({ 
      success: true, 
      claims: serializedClaims 
    });
  } catch (error) {
    console.error('[REFERRAL_CLAIMS_LIST_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}