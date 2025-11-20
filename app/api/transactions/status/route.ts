import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');

    if (!jobId) {
      return NextResponse.json({ success: false, message: 'jobId is required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const latestTransaction = await db
      .collection('transactions')
      .find({ jobId })
      .sort({ createdAt: -1 })
      .limit(1)
      .toArray();

    if (latestTransaction.length === 0) {
      return NextResponse.json({ success: true, status: 'available' });
    }

    return NextResponse.json({
      success: true,
      status: latestTransaction[0].status, // pending/approved/rejected
      transactionId: latestTransaction[0]._id,
    });
  } catch (error) {
    console.error('Transaction status GET error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
