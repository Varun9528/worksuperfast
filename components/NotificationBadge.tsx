'use client';

import { useState, useEffect } from 'react';

interface NotificationBadgeProps {
  userId: string;
  userType: 'admin' | 'user';
}

export default function NotificationBadge({ userId, userType }: NotificationBadgeProps) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const fetchUnreadCount = async () => {
      try {
        // For users, show all unread notifications
        // For admins, we might want to filter by specific types
        const typeParam = userType === 'user' ? '' : '&type=payment_message';
        const res = await fetch(`/api/notifications/unread?userId=${userId}${typeParam}`);
        console.log('Fetching unread count for userId:', userId, 'userType:', userType); // Debug log
        if (res.ok) {
          const data = await res.json();
          console.log('Unread notifications count response:', data); // Debug log
          setUnreadCount(data.count || 0);
        } else {
          console.log('Failed to fetch unread count, status:', res.status);
        }
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    console.log('NotificationBadge mounted with userId:', userId, 'userType:', userType); // Debug log
    fetchUnreadCount();
    
    // Poll for updates every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [userId, userType]);

  console.log('NotificationBadge rendering with unreadCount:', unreadCount); // Debug log

  if (unreadCount === 0) {
    console.log('NotificationBadge: No unread notifications, returning null'); // Debug log
    return null;
  }

  console.log('NotificationBadge: Rendering badge with count:', unreadCount); // Debug log
  return (
    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
      {unreadCount}
    </span>
  );
}