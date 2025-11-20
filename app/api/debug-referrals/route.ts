import { NextRequest } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get all referrals
    const referrals = await db.collection('referrals').find({}).toArray();
    
    // Format the data for display
    const formattedReferrals = referrals.map(referral => ({
      id: referral._id.toString(),
      referrerUserId: referral.referrerUserId,
      referrerUserIdType: typeof referral.referrerUserId,
      referredUserId: referral.referredUserId,
      referredUserIdType: typeof referral.referredUserId,
      status: referral.status,
      createdAt: referral.createdAt,
      referralCodeUsed: referral.referralCodeUsed
    }));

    return NextResponse.json({
      success: true,
      referrals: formattedReferrals,
      count: formattedReferrals.length
    });
  } catch (error) {
    console.error('[DEBUG_REFERRALS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
