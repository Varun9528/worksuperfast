import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { jobId, amount, contractor } = body;
    
    // Log for debugging
    console.log('Received transaction request with data:', body);

    if (!jobId || !amount || !contractor) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    // Calculate 3% commission and contractor payout
    const commission = amount * 0.03;
    const contractorPayout = amount - commission;

    const transaction = {
      jobId,
      amount, // Original amount
      contractor,
      commission, // 3% admin fee
      contractorPayout, // Amount paid to contractor
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('transactions').insertOne(transaction);

    // Create notification for admin about new payment request
    await db.collection('notifications').insertOne({
      userId: 'admin',
      title: 'New Payment Request',
      message: `A new payment request of ₹${amount} has been submitted for job ID: ${jobId}`,
      type: 'payment_request',
      relatedId: result.insertedId,
      isRead: false,
      createdAt: new Date()
    });

    console.log('Payment request notification created for admin with transaction ID:', result.insertedId);

    return NextResponse.json({ success: true, insertedId: result.insertedId });
  } catch (error) {
    console.error('Transaction POST error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    const transactions = await db.collection('transactions').find({}).sort({ createdAt: -1 }).toArray();
    
    // Enrich transactions with contractor details and job owner details
    const enrichedTransactions = await Promise.all(transactions.map(async (transaction: any) => {
      // Get contractor details (from transaction.contractor which is the user ID)
      let contractorDetails: { name: string; email: string; phone: string } | null = null;
      if (transaction.contractor) {
        try {
          let user: any = null;
          
          // Log for debugging
          console.log('Fetching contractor with ID:', transaction.contractor);
          
          // Check if contractor is a user ID (new format)
          if (ObjectId.isValid(transaction.contractor)) {
            user = await db.collection('users').findOne({ _id: new ObjectId(transaction.contractor) });
            console.log('Found contractor by ObjectId:', user);
          }
          // If not a valid ObjectId, it might be a user ID stored as string
          else {
            user = await db.collection('users').findOne({ _id: transaction.contractor as any });
            console.log('Found contractor by string ID:', user);
          }
          
          if (user) {
            contractorDetails = {
              name: user.name || 'Unknown User',
              email: user.email || 'N/A',
              phone: user.phone || 'N/A'
            };
          } else {
            // If user not found, use contractor field as name
            contractorDetails = {
              name: typeof transaction.contractor === 'string' ? transaction.contractor : 'Unknown User',
              email: 'N/A',
              phone: 'N/A'
            };
          }
        } catch (err) {
          console.error('Error fetching contractor details:', err);
        }
      }
      
      // Get job details and job owner details
      let jobDetails: { title: string, _id?: string } | null = null;
      let jobOwnerDetails: { name: string; email: string; phone: string; userId?: string } | null = null;
      if (transaction.jobId) {
        try {
          const job = await db.collection('jobs').findOne({ _id: new ObjectId(transaction.jobId) });
          if (job) {
            jobDetails = {
              title: job.title || 'Untitled Job',
              _id: job._id.toString()
            };
            
            // Get job owner details
            if (job.postedBy) {
              console.log('Fetching job owner with ID:', job.postedBy);
              const jobOwner = await db.collection('users').findOne({ 
                $or: [
                  { _id: new ObjectId(job.postedBy) },
                  { _id: job.postedBy }
                ]
              });
              console.log('Found job owner:', jobOwner);
              
              if (jobOwner) {
                jobOwnerDetails = {
                  name: jobOwner.name || 'Unknown User',
                  email: jobOwner.email || 'N/A',
                  phone: jobOwner.phone || 'N/A',
                  userId: jobOwner._id.toString()
                };
              }
            }
          }
        } catch (err) {
          console.error('Error fetching job details:', err);
        }
      }
      
      return {
        ...transaction,
        jobId: jobDetails?._id || transaction.jobId,
        contractorName: contractorDetails?.name || transaction.contractor || 'Unknown User',
        contractorEmail: contractorDetails?.email || 'N/A',
        contractorPhone: contractorDetails?.phone || 'N/A',
        jobTitle: jobDetails?.title || 'Untitled Job',
        jobOwnerId: jobOwnerDetails?.userId || 'N/A',
        jobOwnerName: jobOwnerDetails?.name || 'Unknown User',
        jobOwnerEmail: jobOwnerDetails?.email || 'N/A',
        jobOwnerPhone: jobOwnerDetails?.phone || 'N/A',
        commission: transaction.commission || 0,
        contractorPayout: transaction.contractorPayout || 0
      };
    }));
    
    // Log for debugging
    console.log('Returning enriched transactions:', enrichedTransactions);

    return NextResponse.json(enrichedTransactions);
  } catch (error) {
    console.error('Transaction GET error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}