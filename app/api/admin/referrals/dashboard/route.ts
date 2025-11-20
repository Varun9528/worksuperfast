import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get referral statistics
    const totalReferrals = await db.collection('referrals').countDocuments();
    const pendingReferrals = await db.collection('referrals').countDocuments({ status: 'pending' });
    const completedReferrals = await db.collection('referrals').countDocuments({ status: 'completed' });
    
    // Calculate total payout liability (₹100 per pending/completed referral)
    const totalPayoutLiability = (pendingReferrals + completedReferrals) * 100;

    return NextResponse.json({
      success: true,
      stats: {
        totalReferrals,
        pendingReferrals,
        completedReferrals,
        totalPayoutLiability
      }
    });
  } catch (error) {
    console.error('[ADMIN_REFERRAL_DASHBOARD_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}