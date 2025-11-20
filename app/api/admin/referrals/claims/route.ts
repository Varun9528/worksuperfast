import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get all referral claims with user details
    const claims = await db.collection('referral_claims')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Format claims
    const formattedClaims = claims.map(claim => ({
      ...claim,
      _id: claim._id.toString(),
      referralId: claim.referralId.toString(),
      userId: claim.userId.toString(),
      createdAt: claim.createdAt.toISOString(),
      updatedAt: claim.updatedAt.toISOString()
    }));

    return NextResponse.json({
      success: true,
      claims: formattedClaims
    });
  } catch (error) {
    console.error('[ADMIN_REFERRAL_CLAIMS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}