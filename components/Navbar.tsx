'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationBadge from '@/components/NotificationBadge';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false); // Added notifications state
  const [notifications, setNotifications] = useState<any[]>([]); // Added notifications data
  const [unreadCount, setUnreadCount] = useState(0); // Added unread count
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState(''); // Added user ID state
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notificationDropdownRef = useRef<HTMLDivElement>(null); // Added notification dropdown ref

  // Mark notification as read
  const markNotificationAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true })
      });
      
      // Update local state
      setNotifications(prev => 
        prev.map(notification => 
          notification._id === id ? { ...notification, isRead: true } : notification
        )
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Delete notification
  const deleteNotification = async (id: string) => {
    try {
      // Validate ID before making request
      if (!id || id === "help-request-notification") {
        console.error('Invalid notification ID:', id);
        return;
      }
      
      const res = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
      });
      
      if (res.ok) {
        // Remove notification from the list
        setNotifications((prev) => prev.filter((n) => n._id !== id));
        // Update unread count
        setUnreadCount((prev) => prev - 1);
      } else {
        // Simple error logging to avoid complex object creation
        console.error('Failed to delete notification - Status:', res.status, 'ID:', id);
      }
    } catch (error) {
      // Simple error logging to avoid complex object creation
      console.error('Error deleting notification - ID:', id, 'Error:', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  // Check login and fetch user name or email
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem('authToken');
      let name = '';
      let id = '';

      const userJSON = localStorage.getItem('user');
      const email = localStorage.getItem('userEmail');

      console.log('Navbar: Checking login status', { token, userJSON, email }); // Debug log

      if (userJSON) {
        try {
          const userObj = JSON.parse(userJSON);
          name = userObj.name || email || '';
          id = userObj._id || '';
          console.log('Navbar: Parsed user data', { userObj, name, id }); // Debug log
        } catch (e) {
          console.error('Navbar: Error parsing user data:', e);
          name = email || '';
        }
      } else {
        name = email || '';
      }

      if (token && name) {
        console.log('Navbar: User is logged in', { name, id }); // Debug log
        setIsLoggedIn(true);
        setUserName(name);
        setUserId(id);
        // Fetch notifications for logged-in users
        if (id) {
          fetchUserNotifications();
        }
      } else {
        console.log('Navbar: User is not logged in', { token, name }); // Debug log
        setIsLoggedIn(false);
        setUserName('');
        setUserId('');
      }
    };

    // Check login status on component mount
    checkLoginStatus();

    // Listen for storage changes (login/logout events)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'authToken' || e.key === 'user' || e.key === 'userEmail') {
        console.log('Navbar: Storage changed, rechecking login status', e.key, e.newValue);
        checkLoginStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Fetch user notifications
  const fetchUserNotifications = async () => {
    try {
      const email = localStorage.getItem('userEmail');
      if (!email) return;

      // First get user ID
      const profileRes = await fetch(`/api/users/profile?email=${email}`);
      const profileData = await profileRes.json();
      console.log('User profile data for notifications:', profileData); // Debug log
      
      if (profileData?.user?._id) {
        const res = await fetch(`/api/users/notifications?userId=${profileData.user._id}`);
        const data = await res.json();
        console.log('User notifications data:', data); // Debug log
        
        if (data.success) {
          setNotifications(data.notifications || []);
          const unread = (data.notifications || []).filter((n: any) => !n.isRead).length;
          setUnreadCount(unread);
          console.log('Unread notifications count:', unread); // Debug log
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Poll for notifications every 30 seconds
  useEffect(() => {
    if (isLoggedIn && userId) {
      console.log('Navbar: Setting up notification polling', { isLoggedIn, userId }); // Debug log
      fetchUserNotifications();
      const interval = setInterval(fetchUserNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, userId]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as any)) {
        setShowUserDropdown(false);
      }
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(e.target as any)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUserId('');
    // Dispatch storage event to trigger Navbar update in other components
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'authToken',
      newValue: null
    }));
    window.location.href = '/';
  };

  const navItems = [
    { name: 'Search Work', href: '/search-work', icon: 'ri-search-line' },
    { name: 'Post Work', href: '/post-work', icon: 'ri-add-circle-line' },
    { name: 'Add Contractor', href: '/add-contractor', icon: 'ri-user-add-line' },
    { name: 'About', href: '/about', icon: 'ri-information-line' },
    { name: 'Complaints', href: '/complaints', icon: 'ri-flag-line' },
    { name: 'Contact', href: '/contact', icon: 'ri-phone-line' },
    { name: 'Refer & Earn', href: '/refer-earn', icon: 'ri-gift-line' },
  ];

  console.log('Navbar: Rendering with state', { isLoggedIn, userId, userName }); // Debug log

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <Link href="/" className="flex items-center">
            <img src="/logo/logo.png" alt="WorkSuperFast Logo" className="h-24 sm:h-28 w-auto" />
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors px-2 py-2 rounded-lg hover:bg-blue-50 text-sm lg:text-base whitespace-nowrap"
              >
                <i className={`${item.icon} text-base lg:text-lg`}></i>
                <span className="font-medium">{item.name}</span>
              </Link>
            ))}
          </div>

          {/* Profile/Login */}
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                <div className="relative">
                  <Link href="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                    <i className="ri-user-line text-xl"></i>
                    <span className="hidden md:inline">Profile</span>
                  </Link>
                </div>
                {/* Notification bell with badge */}
                <div className="relative" ref={notificationDropdownRef}>
                  <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="flex items-center text-gray-700 hover:text-blue-600 relative"
                  >
                    <i className="ri-notification-line text-xl"></i>
                    {userId && (
                      <NotificationBadge userId={userId} userType="user" />
                    )}
                  </button>
                  
                  {/* Notification dropdown */}
                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 max-h-96 overflow-y-auto"
                      >
                        <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                          <h3 className="font-semibold text-gray-900">Notifications</h3>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            {unreadCount} unread
                          </span>
                        </div>
                        
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-gray-500">
                            <i className="ri-notification-off-line text-2xl mb-2"></i>
                            <p>No notifications</p>
                          </div>
                        ) : (
                          <div className="divide-y divide-gray-100">
                            {notifications.slice(0, 10).map((notification) => (
                              <div 
                                key={notification._id} 
                                className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${!notification.isRead ? 'bg-blue-50' : ''}`}
                              >
                                <div className="flex justify-between items-start">
                                  <div 
                                    className="flex-1"
                                    onClick={() => {
                                      // Mark as read and navigate if needed
                                      markNotificationAsRead(notification._id);
                                      setShowNotifications(false);
                                      // Navigate to relevant page based on notification type
                                      if (notification.type === 'payment_status') {
                                        window.location.href = '/profile?tab=payments';
                                      } else if (notification.type === 'help_request_resolved') {
                                        window.location.href = '/profile?tab=help';
                                      } else if (notification.type === 'help_request_message') {
                                        window.location.href = '/profile?tab=help';
                                      } else {
                                        window.location.href = '/profile';
                                      }
                                    }}
                                  >
                                    <div className="flex justify-between items-start">
                                      <h4 className="text-sm font-medium text-gray-900">{notification.title}</h4>
                                      <div className="flex space-x-1">
                                        {!notification.isRead && (
                                          <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>
                                        )}
                                      </div>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{notification.message}</p>
                                    <p className="text-xs text-gray-400 mt-2">
                                      {new Date(notification.createdAt).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </p>
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation(); // Prevent triggering the notification click
                                      deleteNotification(notification._id);
                                    }}
                                    className="text-red-500 hover:text-red-700 ml-2"
                                    title="Delete notification"
                                  >
                                    <i className="ri-delete-bin-line text-base"></i>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600"
                >
                  <i className="ri-logout-box-line text-xl"></i>
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            ) : (
              <Link 
                href="/login" 
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <i className={`${isMenuOpen ? 'ri-close-line' : 'ri-menu-line'} text-xl sm:text-2xl`}></i>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden"
          >
            <div className="px-4 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 px-3 py-2 rounded-lg transition-colors text-sm"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <i className={`${item.icon} text-base`}></i>
                  <span>{item.name}</span>
                </Link>
              ))}

              {isLoggedIn ? (
                <div className="border-t border-gray-200 pt-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/profile"
                      className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:text-blue-600 rounded-lg text-sm"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className="ri-user-line text-base"></i>
                      <span className="truncate max-w-[150px]">{userName}</span>
                    </Link>
                    <div className="relative mr-3">
                      <Link href="/profile" className="flex items-center text-gray-700 hover:text-blue-600">
                        <i className="ri-notification-line text-base"></i>
                      </Link>
                      {userId && (
                        <NotificationBadge userId={userId} userType="user" />
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-red-600 hover:text-red-700 rounded-lg text-left text-sm"
                  >
                    <i className="ri-logout-circle-line text-base"></i>
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="pt-2 space-y-2 border-t border-gray-200">
                  <Link
                    href="/login"
                    className="block px-3 py-2 text-gray-700 hover:text-blue-600 rounded-lg text-sm"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    href="/login?tab=register"
                    className="block px-3 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-center text-sm"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );

}
