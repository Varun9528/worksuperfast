'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminJobs from '@/components/admin/AdminJobs';
import AdminContractors from '@/components/admin/AdminContractors';
import AdminComplaints from '@/components/admin/AdminComplaints';
import AdminContact from '@/components/admin/AdminContact';
import AdminPayments from '@/components/admin/AdminPayments';
import AdminReferrals from '@/components/admin/AdminReferrals';
import HelpRequests from '@/components/admin/HelpRequests';
import TrashPage from '@/app/admin/trash/page';
import AdminSettings from '@/app/admin/settings/page';

interface AdminData {
  name: string;
  email: string;
  role: string;
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const router = useRouter();

  // Load sidebar state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('adminSidebarOpen');
    if (savedState !== null) {
      setIsSidebarOpen(JSON.parse(savedState));
    }
    
    // Check for test navigation
    const testNavigation = localStorage.getItem('adminTestNavigation');
    if (testNavigation) {
      setActiveTab(testNavigation);
      localStorage.removeItem('adminTestNavigation');
    }
  }, []);

  // Save sidebar state to localStorage
  useEffect(() => {
    localStorage.setItem('adminSidebarOpen', JSON.stringify(isSidebarOpen));
  }, [isSidebarOpen]);

  useEffect(() => {
    const checkAdminAuth = async () => {
      const adminToken = localStorage.getItem('adminToken');
      
      if (adminToken) {
        try {
          // Verify the token is still valid by calling our custom protected API
          const protectedResponse = await fetch("/api/protected", {
            headers: {
              "Authorization": `Bearer ${adminToken}`
            }
          });
          
          const protectedData = await protectedResponse.json();
          
          if (protectedData.success && protectedData.user.role === 'admin') {
            // Fetch user details to get complete information
            const userResponse = await fetch(`/api/users/profile?email=${protectedData.user.email}`);
            const userData = await userResponse.json();
            
            if (userData.success) {
              setIsAuthenticated(true);
              setAdminData({
                name: userData.user.name,
                email: userData.user.email,
                role: 'Super Admin'
              } as AdminData);
            } else {
              // User not found, clear storage
              localStorage.removeItem('adminToken');
              localStorage.removeItem('userEmail');
            }
          } else {
            // Token is invalid or user is not admin, clear storage
            localStorage.removeItem('adminToken');
            localStorage.removeItem('userEmail');
          }
        } catch (error) {
          console.error('[TOKEN_VALIDATION_ERROR]', error);
          // Clear invalid token
          localStorage.removeItem('adminToken');
          localStorage.removeItem('userEmail');
        }
      }
    };
    
    checkAdminAuth();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');
    
    try {
      // Call the login API
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setLoginError(`Invalid credentials. Please try again.\n\n${result.message || ''}`);
      } else {
        // Check if user is admin
        if (result.user.role === 'admin') {
          localStorage.setItem('adminToken', result.token);
          localStorage.setItem('userEmail', result.user.email);
          setIsAuthenticated(true);
          setAdminData({
            name: result.user.name,
            email: result.user.email,
            role: 'Super Admin'
          } as AdminData);
        } else {
          setLoginError('Access denied. Admin privileges required.');
        }
      }
    } catch (error) {
      console.error('[ADMIN_LOGIN_ERROR]', error);
      setLoginError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAuthenticated(false);
    setAdminData(null);
    router.push('/');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm(prev => ({ ...prev, [name]: value }));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard onTabChange={setActiveTab} />;
      case 'jobs':
        return <AdminJobs />;
      case 'contractors':
        return <AdminContractors />;
      case 'complaints':
        return <AdminComplaints />;
      case 'contact':
        return <AdminContact />;
      case 'payments':
        return <AdminPayments />;
      case 'referrals':
        return <AdminReferrals />;
      case 'help':
        return <HelpRequests />;
      case 'trash':
        return <TrashPage />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <AdminDashboard onTabChange={setActiveTab} />;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full mx-4"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-shield-user-line text-3xl text-blue-600"></i>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Login</h1>
            <p className="text-gray-600">Access the WorkSuperFast admin panel</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={loginForm.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Enter admin email"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Enter admin password"
                required
              />
            </div>
            
            {loginError && (
              <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm whitespace-pre-line">
                {loginError}
              </div>
            )}
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header - always full width */}
      <AdminHeader 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        adminData={adminData} 
        onLogout={handleLogout} 
      />
      
      {/* Main content area with sidebar */}
      <div className="flex flex-1 overflow-hidden mt-16">
        {adminData && (
          <AdminSidebar 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            onLogout={handleLogout} 
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
          />
        )}
        
        {/* Main content - adjusts based on sidebar state */}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 transition-all duration-300 ease-in-out bg-gray-50 ${
          adminData ? (isSidebarOpen ? 'md:w-[calc(100%-16rem)]' : 'md:w-[calc(100%-5rem)]') : 'w-full'
        }`}>
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
