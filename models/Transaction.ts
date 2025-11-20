import { ObjectId } from "mongodb";

export interface Transaction {
  _id?: ObjectId;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  transactionId: string;
  description?: string;
  relatedId?: string; // e.g., referral ID
}