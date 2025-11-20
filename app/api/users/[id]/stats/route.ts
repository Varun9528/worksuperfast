import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid user ID' }, { status: 400 });
    }
    
    const userId = new ObjectId(id);
    const client = await clientPromise;
    const db = client.db();

    // Fetch complaints count
    const complaintsCount = await db.collection('complaints').countDocuments({
      $or: [
        { complainantId: id },
        { complainantId: userId }
      ]
    });

    // Fetch work posts count
    const workPostsCount = await db.collection('jobs').countDocuments({
      $or: [
        { postedBy: id },
        { postedBy: userId }
      ]
    });

    // Fetch applied works count
    const appliedWorksCount = await db.collection('job_applications').countDocuments({
      $or: [
        { contractorId: id },
        { contractorId: userId }
      ]
    });

    // Fetch total payments received (only completed transactions)
    // Query by contractor field using string ID
    const transactions = await db.collection('transactions').find({
      contractor: id,
      status: 'completed'
    }).toArray();

    const totalPayments = transactions.reduce((sum, transaction) => {
      return sum + (transaction.actualAmount || transaction.amount || 0);
    }, 0);

    // Fetch total referral rewards (if tracked separately)
    const user = await db.collection('users').findOne({ _id: userId });
    const totalReferralRewards = user?.totalReferralRewards || 0;

    // Total earnings = payments + referral rewards
    const totalEarnings = totalPayments + totalReferralRewards;

    // Fetch contractors added (if user is a contractor)
    const contractorsAdded = await db.collection('contractors').countDocuments({
      userId: userId
    });

    return NextResponse.json({
      success: true,
      stats: {
        complaints: complaintsCount,
        workPosts: workPostsCount,
        appliedWorks: appliedWorksCount,
        totalPayments: totalEarnings, // Include both payments and referral rewards
        contractorsAdded
      }
    });
  } catch (error) {
    console.error('[USER_STATS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}