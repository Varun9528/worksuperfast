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

    // Get referral statistics
    const totalReferrals = await db.collection('referrals').countDocuments({ referrerUserId: user._id.toString() });
    const pendingReferrals = await db.collection('referrals').countDocuments({ 
      referrerUserId: user._id.toString(), 
      status: 'pending' 
    });
    const completedReferrals = await db.collection('referrals').countDocuments({ 
      referrerUserId: user._id.toString(), 
      status: 'completed' 
    });
    
    // Calculate total earned (₹100 per completed referral)
    const totalEarned = completedReferrals * 100;

    return NextResponse.json({
      success: true,
      referralCode: user.referralCode,
      stats: {
        totalReferrals,
        pendingReferrals,
        completedReferrals,
        totalEarned
      }
    });
  } catch (error) {
    console.error('[REFERRAL_USER_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}