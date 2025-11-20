import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const referrerId = searchParams.get('referrerId');
    const status = searchParams.get('status');

    if (!referrerId) {
      return NextResponse.json({ success: false, message: 'Referrer ID is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Build query to handle both string and ObjectId formats
    let referrals: any[] = [];
    
    // Try with ObjectId first
    try {
      const query: any = {
        $or: [
          { referrerUserId: new ObjectId(referrerId) },
        ]
      };
      
      // Add status filter if provided
      if (status) {
        query.status = status;
      }
      
      referrals = await db.collection('referrals')
        .find(query)
        .sort({ createdAt: -1 })
        .toArray();
    } catch (objectIdError) {
      console.log('ObjectId query failed, trying string query');
    }
    
    // If ObjectId query failed or returned no results, try with string
    if (referrals.length === 0) {
      try {
        const query: any = {
          $or: [
            { referrerUserId: referrerId },
          ]
        };
        
        // Add status filter if provided
        if (status) {
          query.status = status;
        }
        
        referrals = await db.collection('referrals')
          .find(query)
          .sort({ createdAt: -1 })
          .toArray();
      } catch (stringError) {
        console.log('String query also failed');
      }
    }

    // Enrich referral data with user info
    const enrichedReferrals = await Promise.all(referrals.map(async (referral) => {
      // Get referred user if exists
      let referredUser: any = null;
      if (referral.referredUserId) {
        try {
          if (ObjectId.isValid(referral.referredUserId)) {
            referredUser = await db.collection('users').findOne({ _id: new ObjectId(referral.referredUserId) });
          } else {
            referredUser = await db.collection('users').findOne({ _id: referral.referredUserId });
          }
        } catch (error) {
          console.log('Error fetching referred user:', error);
        }
      }
      
      return {
        ...referral,
        _id: referral._id.toString(),
        referrerUserId: referral.referrerUserId.toString ? referral.referrerUserId.toString() : referral.referrerUserId,
        referredUserId: referral.referredUserId?.toString ? referral.referredUserId.toString() : referral.referredUserId,
        referred: referredUser ? {
          name: referredUser.name,
          email: referredUser.email,
          phone: referredUser.phone
        } : null,
        rewardAmount: referral.status === 'completed' ? 100 : 0,
        createdAt: referral.createdAt.toISOString()
      };
    }));

    return NextResponse.json({
      success: true,
      referrals: enrichedReferrals
    });
  } catch (error) {
    console.error('[USER_REFERRALS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}