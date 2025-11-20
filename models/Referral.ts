import { ObjectId } from "mongodb";

export interface Referral {
  _id?: ObjectId;
  referrerUserId: string;
  referredUserId?: string;
  referralCodeUsed: string;
  status: 'pending' | 'completed' | 'rejected';
  createdAt: Date;
  completedAt?: Date;
  qualifyingEvent?: string;
  transactionId?: string;
  notes?: string;
  signupIp?: string;
  signupUserAgent?: string;
  verificationTimestamps?: {
    phone?: Date;
    email?: Date;
  };
}