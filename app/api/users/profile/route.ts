// File: src/app/api/users/profile/route.ts

import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

// Generate a unique referral code
function generateReferralCode(): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = 'REF';
  for (let i = 0; i < 6; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

// Ensure referral code is unique
async function generateUniqueReferralCode(db: any): Promise<string> {
  let code: string = '';
  let isUnique = false;
  
  while (!isUnique) {
    code = generateReferralCode();
    const existingUser = await db.collection("users").findOne({ referralCode: code });
    if (!existingUser) {
      isUnique = true;
    }
  }
  
  return code;
}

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

    // Ensure user has a referral code, generate one if missing
    let updatedUser = { ...user };
    if (!user.referralCode) {
      const referralCode = await generateUniqueReferralCode(db);
      await db.collection('users').updateOne(
        { _id: user._id },
        { $set: { referralCode } }
      );
      updatedUser = { ...user, referralCode };
    }

    // Fetch contractor information if user is a contractor
    if (user._id) {
      const contractor = await db.collection('contractors').findOne({ userId: user._id });
      if (contractor) {
        updatedUser = { ...updatedUser, contractor };
      }
    }

    // Don't send password to client
    const { password, ...userWithoutPassword } = updatedUser;

    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('[PROFILE_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}