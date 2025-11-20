import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params as required by Next.js
    const { id: userId } = await params;

    if (!ObjectId.isValid(userId)) {
      return NextResponse.json({ success: false, message: 'Invalid user ID' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const transactions = await db.collection('transactions')
      .find({ contractor: userId })
      .sort({ createdAt: -1 })
      .toArray();

    // Enrich transactions with job details
    const enrichedTransactions = await Promise.all(transactions.map(async (transaction: any) => {
      let jobDetails: { title: string, _id?: string } | null = null;
      
      if (transaction.jobId) {
        try {
          const job = await db.collection('jobs').findOne({ _id: new ObjectId(transaction.jobId) });
          if (job) {
            jobDetails = {
              title: job.title || 'Untitled Job',
              _id: job._id.toString()
            };
          }
        } catch (err) {
          console.error('Error fetching job details:', err);
        }
      }
      
      return {
        ...transaction,
        _id: transaction._id.toString(),
        jobId: jobDetails?._id || transaction.jobId,
        jobTitle: jobDetails?.title || 'Untitled Job',
        createdAt: transaction.createdAt.toISOString()
      };
    }));

    return NextResponse.json(enrichedTransactions);
  } catch (error) {
    console.error('[USER_TRANSACTIONS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}