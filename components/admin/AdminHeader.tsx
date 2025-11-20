'use client';

import { useState, useEffect } from 'react';

export default function AdminHeader({ 
  toggleSidebar,
  adminData,
  onLogout
}: {
  toggleSidebar: () => void;
  adminData: any;
  onLogout: () => void;
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/notifications');
      const data = await res.json();
      
      if (data.success) {
        setNotifications(data.notifications || []);
        setNotificationCount(data.count || 0);
      }
      
      // Fetch help request count
      const helpRes = await fetch('/api/help-requests?action=unread-count', {
        method: 'PUT'
      });
      const helpData = await helpRes.json();
      
      if (helpData.success && helpData.count > 0) {
        // Add a notification for new help requests
        const helpNotification = {
          _id: 'help-request-notification',
          title: 'New Help Requests',
          message: `You have ${helpData.count} pending help requests`,
          type: 'help_request',
          isRead: false,
          createdAt: new Date().toISOString()
        };
        
        // Only add if not already in notifications
        setNotifications(prev => {
          const exists = prev.some(n => n._id === 'help-request-notification');
          if (!exists) {
            return [helpNotification, ...prev];
          }
          return prev;
        });
        
        setNotificationCount(prev => {
          const exists = notifications.some(n => n._id === 'help-request-notification');
          return prev + (exists ? 0 : 1);
        });
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll for notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id: string) => {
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
      
      // Update notification count
      setNotificationCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Added function to remove notification
  const removeNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the markAsRead function
    
    try {
      // Handle special case for help request notification
      if (id === "help-request-notification") {
        // Just remove from local state, don't make API call
        setNotifications(prev => prev.filter(notification => notification._id !== id));
        setNotificationCount(prev => Math.max(0, prev - 1));
        return;
      }
      
      // Validate ID before making request
      if (!id) {
        console.error('Invalid notification ID:', id);
        return;
      }
      
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        // Update local state
        setNotifications(prev => prev.filter(notification => notification._id !== id));
        
        // Update notification count
        const unreadNotifications = notifications.filter(n => 
          n._id !== id && !n.isRead
        ).length;
        setNotificationCount(unreadNotifications);
      } else {
        // Simple error logging to avoid complex object creation
        console.error('Failed to delete notification - Status:', response.status, 'ID:', id);
      }
    } catch (error) {
      // Simple error logging to avoid complex object creation
      console.error('Error removing notification - ID:', id, 'Error:', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const notificationDropdown = document.querySelector('.notification-dropdown');
      const userDropdown = document.querySelector('.user-dropdown');
      
      if (notificationDropdown && !notificationDropdown.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      
      if (userDropdown && !userDropdown.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors mr-2 lg:mr-4"
            >
              <i className="ri-menu-line text-lg text-gray-600"></i>
            </button>
            
            <div className="flex items-center">
              <img src="/logo/logo2.png" alt="Admin Logo" className="h-12 w-auto mr-3" />
              <div>
                <h1 className="text-lg font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-xs text-gray-500 hidden sm:block">Manage your platform</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Notification Bell */}
            <div className="relative notification-dropdown">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowDropdown(false);
                }}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <i className="ri-notification-line text-lg sm:text-xl text-gray-600"></i>
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-900">Notifications</h3>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{notificationCount} unread</span>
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
                          onClick={() => markAsRead(notification._id)}
                        >
                          <div className="flex justify-between items-start">
                            <h4 className="text-sm font-medium text-gray-900">{notification.title}</h4>
                            <div className="flex space-x-1">
                              {!notification.isRead && (
                                <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>
                              )}
                              {/* Remove notification button */}
                              <button
                                onClick={(e) => removeNotification(notification._id, e)}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                                aria-label="Remove notification"
                              >
                                <i className="ri-close-line text-sm"></i>
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{notification.message}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            {notification.type === 'help_request' 
                              ? 'Help Request' 
                              : new Date(notification.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* User Profile Dropdown */}
            <div className="relative user-dropdown">
              <button
                onClick={() => {
                  setShowDropdown(!showDropdown);
                  setShowNotifications(false);
                }}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                  <i className="ri-user-line text-white text-sm"></i>
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-sm font-medium text-gray-900">{adminData?.name || 'Admin'}</div>
                  <div className="text-xs text-gray-500">{adminData?.role || 'Administrator'}</div>
                </div>
                <i className={`ri-arrow-down-s-line text-sm transition-transform ${showDropdown ? 'rotate-180' : ''}`}></i>
              </button>
              
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                  {adminData && (
                    <div className="px-4 py-3 border-b border-gray-200">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                          <i className="ri-user-line text-white"></i>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{adminData.name}</div>
                          <div className="text-xs text-gray-500">{adminData.email}</div>
                        </div>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={onLogout}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center"
                  >
                    <i className="ri-logout-circle-line mr-3"></i>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}