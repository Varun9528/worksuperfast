import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get('email');

    if (!email) {
      return NextResponse.json({ success: false, message: 'Missing email' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const user = await db.collection('users').findOne({ email });

    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    // Get referral history
    const referrals = await db.collection('referrals')
      .find({ referrerUserId: user._id.toString() })
      .sort({ createdAt: -1 })
      .toArray();

    // Enrich referral data with referred user info
    const enrichedReferrals = await Promise.all(referrals.map(async (referral) => {
      let referredUser = null;
      if (referral.referredUserId) {
        referredUser = await db.collection('users').findOne({ _id: referral.referredUserId });
      }
      
      return {
        ...referral,
        referredUser: referredUser ? {
          name: referredUser.name,
          email: referredUser.email,
          phone: referredUser.phone ? `${referredUser.phone.substring(0, 3)}****${referredUser.phone.substring(7)}` : null
        } : null,
        createdAt: referral.createdAt,
        completedAt: referral.completedAt,
        rewardAmount: referral.status === 'completed' ? 100 : 0
      };
    }));

    return NextResponse.json({
      success: true,
      referrals: enrichedReferrals
    });
  } catch (error) {
    console.error('[REFERRAL_HISTORY_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}