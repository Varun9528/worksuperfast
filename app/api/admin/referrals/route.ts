import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get all referrals with user details
    const referrals = await db.collection('referrals')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Enrich referral data with user info
    const enrichedReferrals = await Promise.all(referrals.map(async (referral) => {
      // Get referrer user - handle both string and ObjectId
      let referrerUser: any = null;
      if (referral.referrerUserId) {
        if (ObjectId.isValid(referral.referrerUserId)) {
          referrerUser = await db.collection('users').findOne({ _id: new ObjectId(referral.referrerUserId) });
        } else {
          referrerUser = await db.collection('users').findOne({ _id: referral.referrerUserId });
        }
      }
      
      // Get referred user if exists - handle both string and ObjectId
      let referredUser: any = null;
      if (referral.referredUserId) {
        if (ObjectId.isValid(referral.referredUserId)) {
          referredUser = await db.collection('users').findOne({ _id: new ObjectId(referral.referredUserId) });
        } else {
          referredUser = await db.collection('users').findOne({ _id: referral.referredUserId });
        }
      }
      
      return {
        ...referral,
        referrer: referrerUser ? {
          name: referrerUser.name,
          email: referrerUser.email,
          phone: referrerUser.phone
        } : null,
        referred: referredUser ? {
          name: referredUser.name,
          email: referredUser.email,
          phone: referredUser.phone
        } : null,
        rewardAmount: referral.status === 'completed' ? 100 : 0
      };
    }));

    return NextResponse.json({
      success: true,
      referrals: enrichedReferrals
    });
  } catch (error) {
    console.error('[ADMIN_REFERRALS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}