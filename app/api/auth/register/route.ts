import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";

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

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, phone, referralCode, signupIp, userAgent } = await req.json();

    if (!name || !email || !password || !phone) {
      return NextResponse.json(
        { success: false, message: "All required fields must be filled" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();
    const users = db.collection("users");

    const existingUser = await users.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

    // Generate unique referral code for new user
    const userReferralCode = await generateUniqueReferralCode(db);

    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert the new user
    const result = await users.insertOne({
      name,
      email,
      password: hashedPassword,
      phone,
      referralCode: userReferralCode,
      createdAt: new Date(),
      signupIp,
      signupUserAgent: userAgent,
    });

    const newUserId = result.insertedId.toString();

    // Handle referral if provided
    if (referralCode) {
      const referrer = await users.findOne({ referralCode });
      
      if (referrer && referrer._id.toString() !== newUserId) {
        // Create referral record
        const referralResult = await db.collection("referrals").insertOne({
          referrerUserId: new ObjectId(referrer._id), // Store as ObjectId
          referredUserId: new ObjectId(newUserId), // Store as ObjectId
          referralCodeUsed: referralCode,
          status: 'registered', // Only mark as registered, not completed
          rewardAmount: 100, // Set the reward amount
          createdAt: new Date(),
          signupIp,
          signupUserAgent: userAgent,
        });
        
        // Create notification for admin
        await db.collection('notifications').insertOne({
          userId: 'admin',
          title: 'New Referral Registration',
          message: `A new referral has been created. ${name} was referred by ${referrer.name}. The referral is now registered and waiting for eligible action.`,
          type: 'referral_registered',
          relatedId: referralResult.insertedId.toString(),
          isRead: false,
          createdAt: new Date()
        });
        
        // Create notification for referrer
        await db.collection('notifications').insertOne({
          userId: referrer._id.toString(),
          title: 'Referral Registered',
          message: `Your referral ${name} has successfully registered! Once they post work or add a contractor, you can claim your ₹100 reward.`,
          type: 'referral_registered_user',
          relatedId: referralResult.insertedId.toString(),
          isRead: false,
          createdAt: new Date()
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Registration successful! Please login.",
    });
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}