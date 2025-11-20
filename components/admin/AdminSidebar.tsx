'use client';

import { useEffect } from 'react';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
}

export default function AdminSidebar({ 
  activeTab, 
  onTabChange, 
  onLogout,
  isSidebarOpen,
  setIsSidebarOpen
}: AdminSidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'ri-dashboard-line' },
    { id: 'jobs', label: 'Jobs Management', icon: 'ri-briefcase-line' },
    { id: 'contractors', label: 'Contractors', icon: 'ri-group-line' },
    { id: 'complaints', label: 'Complaints', icon: 'ri-feedback-line' },
    { id: 'contact', label: 'Contact Requests', icon: 'ri-mail-line' }, // Added Contact Requests
    { id: 'payments', label: 'Payments', icon: 'ri-money-dollar-circle-line' },
    { id: 'referrals', label: 'Referrals', icon: 'ri-links-line' },
    { id: 'help', label: 'Help Requests', icon: 'ri-questionnaire-line' },
    { id: 'trash', label: 'Trash', icon: 'ri-delete-bin-line' },
    { id: 'settings', label: 'Settings', icon: 'ri-settings-line' }
  ];

  return (
    <>
      {/* Mobile slide-out drawer */}
      <div className={`md:hidden fixed inset-0 z-50 transition-opacity duration-300 ease-in-out ${
        isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}>
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black bg-opacity-50"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
        
        {/* Sidebar drawer */}
        <div className={`relative h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Admin Panel</h2>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>
          
          <div className="p-4 h-[calc(100%-4rem)] overflow-y-auto">
            <nav className="space-y-2">
              {menuItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setIsSidebarOpen(false); // Close drawer on selection
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.id
                      ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <i className={`${item.icon} text-xl`}></i>
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
            
            <div className="mt-8 pt-4 border-t border-gray-200">
              <button
                onClick={onLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
              >
                <i className="ri-logout-circle-line text-xl"></i>
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Desktop sidebar - part of normal document flow */}
      <div className={`hidden md:block bg-white shadow-lg border-r border-gray-200 transition-all duration-300 ease-in-out ${
        isSidebarOpen ? 'w-64' : 'w-20'
      }`}>
        <div className="p-4 h-full flex flex-col">
          <div className={`flex items-center justify-between mb-6 ${isSidebarOpen ? '' : 'justify-center'}`}>
            {isSidebarOpen && (
              <h2 className="text-xl font-bold text-gray-900">Admin Panel</h2>
            )}
          </div>
          
          <nav className="space-y-2 flex-1">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <i className={`${item.icon} text-xl`}></i>
                <span className={`font-medium ${!isSidebarOpen && 'hidden'}`}>{item.label}</span>
              </button>
            ))}
          </nav>
          
          <div className={`pt-4 border-t border-gray-200 ${!isSidebarOpen && 'border-none'}`}>
            <button
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
            >
              <i className="ri-logout-circle-line text-xl"></i>
              <span className={`font-medium ${!isSidebarOpen && 'hidden'}`}>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}