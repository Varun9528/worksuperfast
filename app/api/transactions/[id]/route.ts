import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const body = await req.json()
    const { status, paymentMethod, adminMessage, paymentProof } = body
    console.log('Updating transaction status for ID:', id, 'to status:', status); // Debug log

    if (!status) {
      return NextResponse.json({ success: false, message: 'Status missing' }, { status: 400 })
    }

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid ID' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db()

    // Find the transaction
    const transaction = await db.collection('transactions').findOne({ _id: new ObjectId(id) })
    console.log('Found transaction:', transaction); // Debug log
    
    if (!transaction) {
      return NextResponse.json({ success: false, message: 'Transaction not found' }, { status: 404 })
    }

    // Prepare update data
    const updateData: any = {
      status,
      updatedAt: new Date()
    }

    // If payment method details are provided, add them
    if (paymentMethod) {
      updateData.paymentMethod = paymentMethod
    }

    const result = await db.collection('transactions').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )
    console.log('Update result:', result); // Debug log

    // If admin message is provided, save it as a payment message
    if (adminMessage) {
      const messageData = {
        transactionId: new ObjectId(id),
        sender: 'admin',
        senderId: 'admin',
        message: adminMessage,
        createdAt: new Date(),
        isRead: false
      };

      await db.collection('payment_messages').insertOne(messageData);
    }

    // If payment proof is provided, save it as a payment message with file
    if (paymentProof) {
      const messageData = {
        transactionId: new ObjectId(id),
        sender: 'admin',
        senderId: 'admin',
        message: 'Payment proof attached',
        fileUrl: paymentProof.fileUrl,
        fileName: paymentProof.fileName,
        fileType: paymentProof.fileType,
        createdAt: new Date(),
        isRead: false
      };

      await db.collection('payment_messages').insertOne(messageData);
    }

    // Send notification to contractor for status changes
    // Get job details to send notification to job owner as well
    let job: any = null;
    let jobOwner: any = null;
    if (transaction.jobId) {
      job = await db.collection('jobs').findOne({ _id: new ObjectId(transaction.jobId) });
      if (job && job.postedBy) {
        jobOwner = await db.collection('users').findOne({ 
          $or: [
            { _id: new ObjectId(job.postedBy) },
            { _id: job.postedBy }
          ]
        });
      }
    }
    
    if (status === 'completed') {
      let message = `Your payment request of ₹${transaction.amount} has been approved.`;
      if (paymentMethod) {
        message += ' Please check the payment details to receive your payment.';
      }
      if (adminMessage) {
        message += ` Message from admin: ${adminMessage}`;
      }
      
      // Notification to contractor
      await db.collection('notifications').insertOne({
        userId: transaction.contractor,
        title: 'Payment Approved',
        message,
        type: 'payment_approved',
        isRead: false,
        createdAt: new Date()
      });
      
      // Notification to job owner
      if (jobOwner) {
        await db.collection('notifications').insertOne({
          userId: jobOwner._id.toString(),
          title: `Payment for "${job?.title || 'Untitled Job'}" Approved`,
          message: `The payment request for your job "${job?.title || 'Untitled Job'}" has been approved. Amount: ₹${transaction.amount}`,
          type: 'payment_status_owner',
          isRead: false,
          createdAt: new Date()
        });
      }
      
      // Update user's total payments
      await db.collection('users').updateOne(
        { _id: new ObjectId(transaction.contractor) },
        { 
          $inc: { 
            totalPayments: transaction.contractorPayout || transaction.amount
          }
        }
      );
    } else if (status === 'failed') {
      // Notification to contractor
      let message = `Your payment request of ₹${transaction.amount} has been rejected.`;
      if (adminMessage) {
        message += ` Reason: ${adminMessage}`;
      }
      
      await db.collection('notifications').insertOne({
        userId: transaction.contractor,
        title: 'Payment Rejected',
        message,
        type: 'payment_rejected',
        isRead: false,
        createdAt: new Date()
      });
      
      // Notification to job owner
      if (jobOwner) {
        await db.collection('notifications').insertOne({
          userId: jobOwner._id.toString(),
          title: `Payment for "${job?.title || 'Untitled Job'}" Rejected`,
          message: `The payment request for your job "${job?.title || 'Untitled Job'}" has been rejected. Amount: ₹${transaction.amount}`,
          type: 'payment_status_owner',
          isRead: false,
          createdAt: new Date()
        });
      }
    } else if (status === 'pending') {
      // Notification to contractor when payment is set back to pending
      await db.collection('notifications').insertOne({
        userId: transaction.contractor,
        title: 'Payment Retried',
        message: `Your payment request of ₹${transaction.amount} has been set back to pending status.`,
        type: 'payment_retried',
        isRead: false,
        createdAt: new Date()
      });
      
      // Notification to job owner
      if (jobOwner) {
        await db.collection('notifications').insertOne({
          userId: jobOwner._id.toString(),
          title: `Payment for "${job?.title || 'Untitled Job'}" Retried`,
          message: `The payment request for your job "${job?.title || 'Untitled Job'}" has been set back to pending status. Amount: ₹${transaction.amount}`,
          type: 'payment_status_owner',
          isRead: false,
          createdAt: new Date()
        });
      }
    }

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, message: 'Transaction not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Status updated' })
  } catch (error) {
    console.error('Error updating transaction:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}