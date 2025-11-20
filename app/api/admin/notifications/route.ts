import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Count unread notifications for admin
    const unreadCount = await db.collection('notifications').countDocuments({
      userId: 'admin',
      isRead: false
    });

    // Get recent notifications for admin
    const recentNotifications = await db.collection('notifications')
      .find({ userId: 'admin' })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json({ 
      success: true, 
      count: unreadCount,
      notifications: recentNotifications
    });
  } catch (error) {
    console.error('[ADMIN_NOTIFICATIONS_ERROR]', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}