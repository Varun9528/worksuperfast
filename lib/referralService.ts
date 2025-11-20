import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// Function to check if a user has completed their first job post
export async function checkFirstJobPost(userId: string): Promise<boolean> {
  const client = await clientPromise;
  const db = client.db();
  
  // Check if user has any jobs with status 'approved' or 'completed'
  // Handle different formats for postedBy (string vs ObjectId)
  const query: any = {
    status: { $in: ['approved', 'completed'] }
  };
  
  // Try to build query with both possible formats
  if (ObjectId.isValid(userId)) {
    // If userId is a valid ObjectId, check both formats
    query.$or = [
      { postedBy: userId }, // String format
      { postedBy: new ObjectId(userId) } // ObjectId format
    ];
  } else {
    // If userId is not a valid ObjectId, only check string format
    query.postedBy = userId;
  }
  
  const jobCount = await db.collection('jobs').countDocuments(query);
  
  return jobCount > 0;
}

// Function to check if a user has added at least one contractor
export async function checkContractorAdded(userId: string): Promise<boolean> {
  const client = await clientPromise;
  const db = client.db();
  
  // Check if user has any contractors
  // Handle different formats for userId (string vs ObjectId)
  const query: any = {};
  
  // Try to build query with both possible formats
  if (ObjectId.isValid(userId)) {
    // If userId is a valid ObjectId, check both formats
    query.$or = [
      { userId: userId }, // String format
      { userId: new ObjectId(userId) } // ObjectId format
    ];
  } else {
    // If userId is not a valid ObjectId, only check string format
    query.userId = userId;
  }
  
  const contractorCount = await db.collection('contractors').countDocuments(query);
  
  return contractorCount > 0;
}

// Function to complete pending referrals for a user when they perform an eligible action
export async function completeReferralEligibilityForUser(userId: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db();
  
  // Find registered referrals for this user (not yet eligible)
  // Handle different formats for referredUserId (string vs ObjectId)
  const query: any = {
    status: 'registered'
  };
  
  // Try to build query with both possible formats
  if (ObjectId.isValid(userId)) {
    // If userId is a valid ObjectId, check both formats
    query.$or = [
      { referredUserId: userId }, // String format
      { referredUserId: new ObjectId(userId) } // ObjectId format
    ];
  } else {
    // If userId is not a valid ObjectId, only check string format
    query.referredUserId = userId;
  }
  
  const registeredReferrals = await db.collection('referrals').find(query).toArray();
  
  // Mark each registered referral as eligible
  for (const referral of registeredReferrals) {
    // Update referral status to eligible
    await db.collection('referrals').updateOne(
      { _id: referral._id },
      {
        $set: {
          status: 'eligible',
          eligibleAt: new Date(),
          qualifyingEvent: 'first_action' // Will be updated when user claims
        }
      }
    );
    
    // Create notification for referrer that their referral is now eligible
    await db.collection('notifications').insertOne({
      userId: referral.referrerUserId,
      title: 'Referral Now Eligible for Reward!',
      message: `Your referral has completed registration and is now eligible for reward. They have either posted work or added a contractor. You can now submit a claim for your ₹100 reward.`,
      type: 'referral_eligible',
      relatedId: referral._id.toString(),
      isRead: false,
      createdAt: new Date()
    });
  }
}

// Function to award referral reward when admin approves claim
export async function awardReferralReward(referralId: string, qualifyingEvent: string): Promise<void> {
  const client = await clientPromise;
  const db = client.db();
  
  // Get the referral
  const referral = await db.collection('referrals').findOne({ _id: new ObjectId(referralId) });
  
  if (!referral || referral.status !== 'claimed') {
    throw new Error('Referral not found or not in claimed status');
  }
  
  // Create transaction for reward
  const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  await db.collection('transactions').insertOne({
    userId: referral.referrerUserId,
    amount: 100,
    type: 'credit',
    status: 'completed',
    createdAt: new Date(),
    transactionId,
    description: `Referral reward for user ${referral.referredUserId}`,
    relatedId: referral._id.toString()
  });
  
  // Update referral status to completed
  await db.collection('referrals').updateOne(
    { _id: referral._id },
    {
      $set: {
        status: 'completed',
        completedAt: new Date(),
        transactionId,
        qualifyingEvent: qualifyingEvent // 'job_posted' or 'contractor_added'
      }
    }
  );
  
  // Update referrer's total referral rewards
  await db.collection('users').updateOne(
    { _id: new ObjectId(referral.referrerUserId) },
    { 
      $inc: { 
        totalReferralRewards: 100,
        totalEarnings: 100
      }
    }
  );
  
  // Create notification for referrer
  await db.collection('notifications').insertOne({
    userId: referral.referrerUserId,
    title: 'Referral Reward Approved!',
    message: `Your referral reward of ₹100 has been approved and credited to your account.`,
    type: 'referral_reward_approved',
    relatedId: referral._id.toString(),
    isRead: false,
    createdAt: new Date()
  });
  
  // Create notification for referred user
  await db.collection('notifications').insertOne({
    userId: referral.referredUserId,
    title: 'Congratulations!',
    message: `Your referrer has been rewarded for your successful referral.`,
    type: 'referral_rewarded',
    relatedId: referral._id.toString(),
    isRead: false,
    createdAt: new Date()
  });
}

// Function to check and mark referrals as eligible when a job status changes
export async function checkAndMarkReferralsEligibleForJob(jobId: string, newStatus: string): Promise<void> {
  // Only proceed if job is approved or completed
  if (newStatus !== 'approved' && newStatus !== 'completed') {
    return;
  }
  
  const client = await clientPromise;
  const db = client.db();
  
  // Get the job to find the user who posted it
  const job = await db.collection('jobs').findOne({ _id: new ObjectId(jobId) });
  
  if (!job) {
    return;
  }
  
  const userId = job.postedBy.toString();
  
  // Check if this is the user's first approved job
  const isFirstJob = await checkFirstJobPost(userId);
  
  if (isFirstJob) {
    // Mark referrals as eligible for this user
    await completeReferralEligibilityForUser(userId);
  }
}

// Function to check and mark referrals as eligible when a contractor is added
export async function checkAndMarkReferralsEligibleForContractor(userId: string): Promise<void> {
  // Check if user has added a contractor
  const hasContractor = await checkContractorAdded(userId);
  
  if (hasContractor) {
    // Mark referrals as eligible for this user
    await completeReferralEligibilityForUser(userId);
  }
}