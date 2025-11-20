'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PaymentChat from '@/components/PaymentChat';
import PaymentConversation from '@/components/PaymentConversation';
import AIChat from '@/components/AIChat';
import HelpChat from '@/components/HelpChat';

export default function Profile() {
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');
  
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [contractors, setContractors] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [referralClaims, setReferralClaims] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'complaints' | 'posts' | 'payments' | 'contractors' | 'help' | 'referrals' | 'payment-history'>('profile');
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [helpRequests, setHelpRequests] = useState<any[]>([]);
  const [activeHelpRequest, setActiveHelpRequest] = useState<any>(null);
  const [showReferralClaimModal, setShowReferralClaimModal] = useState(false);
  const [claimReason, setClaimReason] = useState('');
  const [selectedReferral, setSelectedReferral] = useState<any>(null);
  const [claimingReferral, setClaimingReferral] = useState(false);
  
  // New states for editing
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingContractor, setIsEditingContractor] = useState(false);
  const [profileFormData, setProfileFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [contractorFormData, setContractorFormData] = useState({ bankName: '', bankAccountNumber: '', upiId: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingContractor, setSavingContractor] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [contractorMessage, setContractorMessage] = useState('');

  useEffect(() => {
    // Set active tab based on URL parameter
    if (urlTab && ['profile', 'complaints', 'posts', 'payments', 'contractors', 'help', 'referrals', 'payment-history'].includes(urlTab)) {
      setActiveTab(urlTab as any);
    }
  }, [urlTab]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const userEmail = localStorage.getItem('userEmail');
        if (!userEmail) {
          window.location.href = '/login';
          return;
        }

        // Fetch user profile
        const res = await fetch(`/api/users/profile?email=${userEmail}`);
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setUser(data.user);
            
            // Fetch user stats
            if (data.user._id) {
              const statsRes = await fetch(`/api/users/${data.user._id}/stats`);
              if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats(statsData.stats);
              }
              
              // Fetch user complaints
              const complaintsRes = await fetch(`/api/complaints?userId=${data.user._id}`);
              if (complaintsRes.ok) {
                const complaintsData = await complaintsRes.json();
                // Ensure complaints is always an array
                const complaintsArray = Array.isArray(complaintsData.complaints) ? complaintsData.complaints : [];
                setComplaints(complaintsArray);
              }
              
              // Fetch user jobs
              const jobsRes = await fetch(`/api/jobs?userId=${data.user._id}`);
              if (jobsRes.ok) {
                const jobsData = await jobsRes.json();
                setJobs(jobsData.jobs || []);
              }
              
              // Fetch user transactions
              const transactionsRes = await fetch(`/api/transactions/user/${data.user._id}`);
              if (transactionsRes.ok) {
                const transactionsData = await transactionsRes.json();
                setTransactions(transactionsData);
              }
              
              // Fetch user contractors
              const contractorsRes = await fetch(`/api/contractors?userId=${data.user._id}`);
              if (contractorsRes.ok) {
                const contractorsData = await contractorsRes.json();
                setContractors(contractorsData.contractors || []);
              }
              
              // Fetch user referrals
              const referralsRes = await fetch(`/api/referrals?referrerId=${data.user._id}`);
              if (referralsRes.ok) {
                const referralsData = await referralsRes.json();
                setReferrals(referralsData.referrals || []);
              }
              
              // Fetch user referral claims
              const claimsRes = await fetch(`/api/referrals/claims?userId=${data.user._id}`);
              if (claimsRes.ok) {
                const claimsData = await claimsRes.json();
                setReferralClaims(claimsData.claims || []);
              }
              
              // Fetch help requests
              const helpRes = await fetch(`/api/help-requests?userId=${data.user._id}`);
              if (helpRes.ok) {
                const helpData = await helpRes.json();
                setHelpRequests(helpData.requests || []);
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Function to handle payment approval notification
  const handlePaymentApproval = async (transactionId: string, status: string, message: string) => {
    try {
      // Update transaction status
      const res = await fetch(`/api/transactions/${transactionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      
      if (res.ok) {
        // Refresh transactions
        const userEmail = localStorage.getItem('userEmail');
        if (userEmail) {
          const profileRes = await fetch(`/api/users/profile?email=${userEmail}`);
          if (profileRes.ok) {
            const data = await profileRes.json();
            if (data.user?._id) {
              const transactionsRes = await fetch(`/api/transactions/user/${data.user._id}`);
              if (transactionsRes.ok) {
                const transactionsData = await transactionsRes.json();
                setTransactions(transactionsData);
              }
            }
          }
        }
        
        // Create notification for user
        if (user?._id) {
          await fetch('/api/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user._id,
              title: `Payment ${status}`,
              message: message,
              type: 'payment_status',
              isRead: false,
              createdAt: new Date().toISOString(),
            }),
          });
        }
      }
    } catch (error) {
      console.error('Error handling payment approval:', error);
    }
  };

  // Function to create help request
  const createHelpRequest = async (query: string) => {
    try {
      const res = await fetch('/api/help-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          userEmail: user.email,
          userName: user.name,
          query,
          status: 'pending',
          createdAt: new Date().toISOString(),
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        // Set the newly created help request as active
        setActiveHelpRequest({
          _id: data.requestId,
          userId: user._id,
          userEmail: user.email,
          userName: user.name,
          query,
          status: 'pending',
          createdAt: new Date().toISOString(),
          messages: []
        });
        
        // Refresh help requests list
        const helpRes = await fetch(`/api/help-requests?userId=${user._id}`);
        if (helpRes.ok) {
          const helpData = await helpRes.json();
          setHelpRequests(helpData.requests || []);
        }
      }
    } catch (error) {
      console.error('Error creating help request:', error);
    }
  };

  // Function to handle referral claim
  const handleReferralClaim = async () => {
    if (!claimReason.trim() || !user?._id || !selectedReferral?._id) {
      alert('Missing required information');
      return;
    }
    
    // Debug logging
    console.log('Submitting referral claim:');
    console.log('- User ID:', user._id);
    console.log('- Referral ID:', selectedReferral._id);
    console.log('- Claim Reason:', claimReason.trim());
    
    setClaimingReferral(true);
    
    try {
      // Create form data
      const formData = new FormData();
      formData.append('userId', user._id);
      formData.append('referralId', selectedReferral._id);
      formData.append('claimReason', claimReason.trim());
      
      console.log('Sending form data...');
      
      const res = await fetch('/api/referrals/claims', {
        method: 'POST',
        body: formData,
      });
      
      console.log('Response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('Success:', data);
        alert('Referral claim submitted successfully!');
        setShowReferralClaimModal(false);
        setClaimReason('');
        setSelectedReferral(null);
        
        // Refresh referral claims
        const claimsRes = await fetch(`/api/referrals/claims?userId=${user._id}`);
        if (claimsRes.ok) {
          const claimsData = await claimsRes.json();
          setReferralClaims(claimsData.claims || []);
        }
        
        // Refresh referrals
        const referralsRes = await fetch(`/api/referrals?referrerId=${user._id}`);
        if (referralsRes.ok) {
          const referralsData = await referralsRes.json();
          setReferrals(referralsData.referrals || []);
        }
      } else {
        // Handle error response more safely
        let errorMessage = 'Failed to submit claim';
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = res.statusText || errorMessage;
        }
        console.error('Error response:', errorMessage);
        
        // Provide more specific guidance for common referral errors
        if (errorMessage.includes('already been claimed') || errorMessage.includes('not eligible')) {
          alert(`${errorMessage}\n\nPlease check your eligible referrals and try claiming a different one.`);
        } else {
          alert(`Error: ${errorMessage}`);
        }
      }
    } catch (error) {
      console.error('Error submitting referral claim:', error);
      alert('Failed to submit referral claim. Please try again.');
    } finally {
      setClaimingReferral(false);
    }
  };

  // Function to handle saving profile information
  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setProfileMessage('');
    
    try {
      const email = localStorage.getItem('userEmail');
      if (!email) {
        setProfileMessage('Error: User not logged in');
        setSavingProfile(false);
        return;
      }
      
      const res = await fetch('/api/users/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          name: profileFormData.name,
          phone: profileFormData.phone,
          address: profileFormData.address
        }),
      });
      
      const result = await res.json();
      
      if (result.success) {
        setProfileMessage('✅ Profile updated successfully!');
        
        // Update user state with new data
        setUser({
          ...user,
          name: profileFormData.name,
          phone: profileFormData.phone,
          address: profileFormData.address
        });
        
        // Exit edit mode after a short delay
        setTimeout(() => {
          setIsEditingProfile(false);
        }, 1500);
      } else {
        setProfileMessage(`❌ ${result.message || 'Failed to update profile'}`);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setProfileMessage('❌ Failed to update profile. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Function to handle saving contractor information
  const handleSaveContractor = async () => {
    setSavingContractor(true);
    setContractorMessage('');
    
    try {
      if (!user.contractor || !user.contractor._id) {
        setContractorMessage('❌ Contractor information not found');
        setSavingContractor(false);
        return;
      }
      
      const res = await fetch(`/api/contractors?id=${user.contractor._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bankName: contractorFormData.bankName,
          bankAccountNumber: contractorFormData.bankAccountNumber,
          upiId: contractorFormData.upiId
        }),
      });
      
      const result = await res.json();
      
      if (result.success) {
        setContractorMessage('✅ Contractor details updated successfully!');
        
        // Update user state with new contractor data
        setUser({
          ...user,
          contractor: {
            ...user.contractor,
            bankName: contractorFormData.bankName,
            bankAccountNumber: contractorFormData.bankAccountNumber,
            upiId: contractorFormData.upiId
          }
        });
        
        // Exit edit mode after a short delay
        setTimeout(() => {
          setIsEditingContractor(false);
        }, 1500);
      } else {
        setContractorMessage(`❌ ${result.message || 'Failed to update contractor details'}`);
      }
    } catch (error) {
      console.error('Error updating contractor:', error);
      setContractorMessage('❌ Failed to update contractor details. Please try again.');
    } finally {
      setSavingContractor(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-600 text-lg">Loading profile...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-600 text-lg">User not found. Please log in again.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              User Profile
            </h1>
            <p className="text-xl text-gray-600">
              Manage your account and track your activities
            </p>
          </div>
          
          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.complaints || 0}</div>
                <div className="text-gray-600 mt-2">Complaints</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-green-600">{stats.workPosts || 0}</div>
                <div className="text-gray-600 mt-2">Work Posts</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-yellow-600">{stats.appliedWorks || 0}</div>
                <div className="text-gray-600 mt-2">Applied Works</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-purple-600">₹{stats.totalPayments?.toLocaleString?.('en-IN') || 0}</div>
                <div className="text-gray-600 mt-2">Total Payments</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="text-3xl font-bold text-red-600">{stats.contractorsAdded || 0}</div>
                <div className="text-gray-600 mt-2">Contractors</div>
              </div>
            </div>
          )}
          
          {/* Tabs */}
          <div className="flex flex-wrap border-b mb-8">
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'profile' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'complaints' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('complaints')}
            >
              My Complaints ({complaints.length})
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'posts' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('posts')}
            >
              My Posts ({jobs.length})
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'payments' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('payments')}
            >
              My Payments ({transactions.length})
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'contractors' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('contractors')}
            >
              My Contractors ({contractors.length})
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'referrals' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('referrals')}
            >
              My Referrals
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'payment-history' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('payment-history')}
            >
              Payment History
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'help' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('help')}
            >
              Help Chat
            </button>
          </div>
          
          {activeTab === 'profile' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Personal Information</h2>
                {!isEditingProfile ? (
                  <button
                    onClick={() => {
                      setIsEditingProfile(true);
                      setProfileFormData({
                        name: user.name || '',
                        email: user.email || '',
                        phone: user.phone || '',
                        address: user.address || ''
                      });
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                  >
                    <i className="ri-edit-line mr-1"></i>Edit Profile
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm disabled:opacity-50"
                    >
                      {savingProfile ? <i className="ri-loader-line animate-spin mr-1"></i> : <i className="ri-save-line mr-1"></i>}
                      {savingProfile ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              
              {profileMessage && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                  profileMessage.includes('success') || profileMessage.includes('Success') 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {profileMessage}
                </div>
              )}
              
              {isEditingProfile ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={profileFormData.name}
                      onChange={(e) => setProfileFormData({...profileFormData, name: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={profileFormData.email}
                      onChange={(e) => setProfileFormData({...profileFormData, email: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={profileFormData.phone}
                      onChange={(e) => setProfileFormData({...profileFormData, phone: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea
                      name="address"
                      value={profileFormData.address}
                      onChange={(e) => setProfileFormData({...profileFormData, address: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <p className="text-lg">{user.name || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-lg">{user.email || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <p className="text-lg">{user.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <p className="text-lg">{user.address || 'Not provided'}</p>
                  </div>
                </div>
              )}
              
              <div className="mt-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Contractor Information</h3>
                  {user.contractor && !isEditingContractor ? (
                    <button
                      onClick={() => {
                        setIsEditingContractor(true);
                        setContractorFormData({
                          bankName: user.contractor.bankName || '',
                          bankAccountNumber: user.contractor.bankAccountNumber || '',
                          upiId: user.contractor.upiId || ''
                        });
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      <i className="ri-edit-line mr-1"></i>Edit Bank/UPI Details
                    </button>
                  ) : user.contractor && isEditingContractor ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSaveContractor}
                        disabled={savingContractor}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm disabled:opacity-50"
                      >
                        {savingContractor ? <i className="ri-loader-line animate-spin mr-1"></i> : <i className="ri-save-line mr-1"></i>}
                        {savingContractor ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setIsEditingContractor(false)}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : !user.contractor ? (
                    <a href="/add-contractor" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                      <i className="ri-add-line mr-1"></i>Add Contractor Details
                    </a>
                  ) : null}
                </div>
                
                {contractorMessage && (
                  <div className={`mb-4 p-3 rounded-lg text-sm ${
                    contractorMessage.includes('success') || contractorMessage.includes('Success') 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {contractorMessage}
                  </div>
                )}
                
                {user.contractor ? (
                  isEditingContractor ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                        <input
                          type="text"
                          name="bankName"
                          value={contractorFormData.bankName}
                          onChange={(e) => setContractorFormData({...contractorFormData, bankName: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                        <input
                          type="text"
                          name="bankAccountNumber"
                          value={contractorFormData.bankAccountNumber}
                          onChange={(e) => setContractorFormData({...contractorFormData, bankAccountNumber: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                        <input
                          type="text"
                          name="upiId"
                          value={contractorFormData.upiId}
                          onChange={(e) => setContractorFormData({...contractorFormData, upiId: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.contractor.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : user.contractor.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                        }`}>
                          {user.contractor.status}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.contractor.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : user.contractor.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                        }`}>
                          {user.contractor.status}
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                        <p className="text-lg">{user.contractor.bankName || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                        <p className="text-lg">{user.contractor.bankAccountNumber ? '****' + user.contractor.bankAccountNumber.slice(-4) : 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                        <p className="text-lg">{user.contractor.upiId || 'Not provided'}</p>
                      </div>
                    </div>
                  )
                ) : (
                  <p className="text-gray-600">No contractor information found. <a href="/add-contractor" className="text-blue-600 hover:underline">Add contractor details</a></p>
                )}
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-200">
                <a 
                  href="/change-password" 
                  className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                >
                  <i className="ri-lock-line mr-2"></i>Change Password
                </a>
              </div>
            </div>
          )}
          
          {activeTab === 'complaints' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Complaints</h2>
              {complaints.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-flag-line text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">No complaints yet</h3>
                  <p className="text-gray-600">You haven't filed any complaints.</p>
                  <a href="/complaints" className="mt-4 inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    File a Complaint
                  </a>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {complaints.map((complaint) => (
                        <tr key={complaint._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{complaint.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{complaint.complaintType}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              complaint.status === 'resolved'
                                ? 'bg-green-100 text-green-800'
                                : complaint.status === 'in progress'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {complaint.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {complaint.createdAt 
                              ? new Date(complaint.createdAt).toLocaleDateString('en-IN')
                              : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'posts' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Work Posts</h2>
              {jobs.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-add-circle-line text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">No work posts yet</h3>
                  <p className="text-gray-600">You haven't posted any work yet.</p>
                  <a href="/post-work" className="mt-4 inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Post Work
                  </a>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {jobs.map((job) => (
                        <tr key={job._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{job.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{job.category}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">₹{job.payment?.toLocaleString?.('en-IN') || '0'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              job.status === 'approved'
                                ? 'bg-green-100 text-green-800'
                                : job.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {job.createdAt 
                              ? new Date(job.createdAt).toLocaleDateString('en-IN')
                              : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'payments' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Payments</h2>
              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-money-dollar-circle-line text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">No payments yet</h3>
                  <p className="text-gray-600">You haven't requested any payments.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.map((transaction) => (
                        <tr key={transaction._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{transaction.jobTitle || 'Untitled Job'}</div>
                            <div className="text-sm text-gray-500">{transaction.jobId}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">₹{transaction.amount?.toLocaleString?.('en-IN') || '0'}</div>
                            <div className="text-xs text-gray-500">Net: ₹{transaction.contractorPayout?.toLocaleString?.('en-IN') || '0'}</div>
                            <div className="text-xs text-gray-500">Commission: ₹{transaction.commission?.toLocaleString?.('en-IN') || '0'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              transaction.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : transaction.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {transaction.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.createdAt 
                              ? new Date(transaction.createdAt).toLocaleDateString('en-IN')
                              : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => {
                                setSelectedTransaction(transaction);
                              }}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                            >
                              Chat
                            </button>
                            {transaction.status === 'completed' && (
                              <span className="text-green-600 text-xs">Approved</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              {/* Payment Conversation Modal */}
              {selectedTransaction && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    <div className="p-6 border-b">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-900">
                          Payment Chat for: {selectedTransaction.jobTitle || 'Untitled Job'}
                        </h3>
                        <button 
                          onClick={() => setSelectedTransaction(null)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <i className="ri-close-line text-2xl"></i>
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 p-6">
                      <PaymentConversation 
                        transactionId={selectedTransaction._id} 
                        userId={user._id} 
                        userType="user" 
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'contractors' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Contractors</h2>
              {contractors.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-user-add-line text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">No contractors yet</h3>
                  <p className="text-gray-600">You haven't added any contractors yet.</p>
                  <a href="/add-contractor" className="mt-4 inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Add Contractor
                  </a>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {contractors.map((contractor) => (
                    <div key={contractor._id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                      <h3 className="text-lg font-semibold text-gray-900">{contractor.name}</h3>
                      <p className="text-gray-600 mt-2">{contractor.email}</p>
                      <p className="text-gray-600">{contractor.phone}</p>
                      <div className="mt-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          contractor.status === 'approved'
                            ? 'bg-green-100 text-green-800'
                            : contractor.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                        }`}>
                          {contractor.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'referrals' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Referrals</h2>
              
              {/* Referral Claim Section */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Referral Reward Summary</h3>
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <p className="text-gray-700">
                    You earn ₹100 when someone registers using your referral code and either posts work or adds contractors.
                    Submit a claim for admin verification and approval.
                  </p>
                </div>
                
                <button
                  onClick={() => window.location.href = '/profile/referral-claim'}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  Submit Claim Notification
                </button>
              </div>
              
              {/* Referral List */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">My Referrals</h3>
                {referrals.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="ri-user-add-line text-4xl text-gray-400 mb-4"></i>
                    <p className="text-gray-600">You haven't referred anyone yet.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referred User</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reward</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {referrals.map((referral) => (
                          <tr key={referral._id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {referral.referred?.name || 'Unknown User'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {referral.referred?.email || 'No email'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(referral.createdAt).toLocaleDateString('en-IN')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                referral.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : referral.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                              }`}>
                                {referral.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ₹{referral.rewardAmount || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {referral.status === 'eligible' ? (
                                <button
                                  onClick={() => {
                                    setSelectedReferral(referral);
                                    setShowReferralClaimModal(true);
                                  }}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  Submit Claim
                                </button>
                              ) : referral.status === 'completed' ? (
                                <span className="text-gray-400">Reward Claimed</span>
                              ) : (
                                <span className="text-gray-400">Not eligible</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              
              {/* Referral Claims List */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">My Referral Claims</h3>
                  {referralClaims.length > 0 && (
                    <p className="text-gray-600">You have submitted {referralClaims.length} claim notification{referralClaims.length !== 1 ? 's' : ''}.</p>
                  )}
                </div>
                
                {referralClaims.length === 0 ? (
                  <div className="text-center py-8">
                    <i className="ri-file-list-line text-4xl text-gray-400 mb-4"></i>
                    <p className="text-gray-600">You haven't submitted any referral claims yet.<br/>
                    <span className="text-sm text-gray-500">Submit a claim after your referred user completes registration and either posts work or adds contractors.</span></p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Claim ID</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referred User</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admin Note</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {referralClaims.map((claim) => {
                          // Find the related referral to get user info
                          const relatedReferral = referrals.find(r => r._id === claim.referralId);
                          return (
                            <tr key={claim._id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                {claim._id?.substring(0, 8) || 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {relatedReferral?.referred?.name || 'Unknown User'}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-500">
                                  {relatedReferral?.referred?.email || 'No email'}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(claim.createdAt).toLocaleDateString('en-IN')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {claim.status === 'approved' ? (
                                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                    Approved
                                  </span>
                                ) : claim.status === 'rejected' ? (
                                  <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                                    Rejected
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                                    Pending
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                {claim.status === 'rejected' && claim.adminNotes ? (
                                  <div className="group relative">
                                    <span className="truncate max-w-xs block">{claim.adminNotes}</span>
                                    <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10">
                                      This claim was rejected by admin. Reason: {claim.adminNotes}
                                      <div className="absolute top-full left-4 border-4 border-transparent border-t-gray-800"></div>
                                    </div>
                                  </div>
                                ) : claim.adminNotes ? (
                                  <span className="truncate max-w-xs block">{claim.adminNotes}</span>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              
              {/* Referral Claim Modal */}
              {showReferralClaimModal && selectedReferral && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
                    <div className="p-6 border-b">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-900">Claim Referral Reward</h3>
                        <button 
                          onClick={() => {
                            setShowReferralClaimModal(false);
                            setSelectedReferral(null);
                          }}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <i className="ri-close-line text-2xl"></i>
                        </button>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                        <p className="text-gray-700">
                          Claim your ₹100 reward for referring a user who has completed registration and has either posted a work or added contractors. Admin will verify and approve your claim before rewarding you.
                        </p>
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Referral Code Used
                        </label>
                        <input
                          type="text"
                          value={selectedReferral.referralCodeUsed || ''}
                          readOnly
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Referred User Name
                          </label>
                          <input
                            type="text"
                            value={selectedReferral.referred?.name || ''}
                            readOnly
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Referred User Email
                          </label>
                          <input
                            type="text"
                            value={selectedReferral.referred?.email || ''}
                            readOnly
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100"
                          />
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Referred User ID
                        </label>
                        <input
                          type="text"
                          value={selectedReferral.referredUserId || ''}
                          readOnly
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 font-mono"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="registrationCompleted"
                            checked
                            readOnly
                            className="h-4 w-4 text-blue-600 rounded"
                          />
                          <label htmlFor="registrationCompleted" className="ml-2 text-sm text-gray-700">
                            Registration Completed
                          </label>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="workPosted"
                            checked={selectedReferral ? true : false}
                            readOnly
                            className="h-4 w-4 text-blue-600 rounded"
                          />
                          <label htmlFor="workPosted" className="ml-2 text-sm text-gray-700">
                            Work Posted
                          </label>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="contractorAdded"
                            checked={selectedReferral ? true : false}
                            readOnly
                            className="h-4 w-4 text-blue-600 rounded"
                          />
                          <label htmlFor="contractorAdded" className="ml-2 text-sm text-gray-700">
                            Contractor Added
                          </label>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Reason for Claim *
                        </label>
                        <textarea
                          value={claimReason}
                          onChange={(e) => setClaimReason(e.target.value)}
                          placeholder="My referred user completed registration and posted their first work. Please verify my reward claim."
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={3}
                          required
                        />
                        <p className="mt-1 text-sm text-gray-500">
                          Explain why you are claiming this referral reward.
                        </p>
                      </div>
                      
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => {
                            setShowReferralClaimModal(false);
                            setSelectedReferral(null);
                          }}
                          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleReferralClaim}
                          disabled={claimingReferral || !claimReason.trim()}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                          {claimingReferral ? 'Submitting...' : 'Submit Claim'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'payment-history' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment History</h2>
              
              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <i className="ri-money-dollar-circle-line text-6xl text-gray-400 mb-4"></i>
                  <h3 className="text-2xl font-semibold text-gray-900 mb-2">No payment history yet</h3>
                  <p className="text-gray-600">You haven't received any payments.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.map((transaction) => (
                        <tr key={transaction._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">
                            {transaction._id?.substring(0, 8) || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                              Work Payment
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{transaction.jobTitle || 'Untitled Job'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ₹{transaction.amount?.toLocaleString?.('en-IN') || '0'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              transaction.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : transaction.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {transaction.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.createdAt 
                              ? new Date(transaction.createdAt).toLocaleString('en-IN')
                              : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => {
                                setSelectedTransaction(transaction);
                              }}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              {/* Payment Details Modal */}
              {selectedTransaction && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    <div className="p-6 border-b">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-900">
                          Payment Details: {selectedTransaction.jobTitle || 'Untitled Job'}
                        </h3>
                        <button 
                          onClick={() => setSelectedTransaction(null)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <i className="ri-close-line text-2xl"></i>
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">Payment Information</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Payment ID:</span>
                              <span className="font-mono">{selectedTransaction._id}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Amount:</span>
                              <span className="font-semibold">₹{selectedTransaction.amount?.toLocaleString?.('en-IN') || '0'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Net Amount:</span>
                              <span>₹{selectedTransaction.contractorPayout?.toLocaleString?.('en-IN') || '0'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Commission:</span>
                              <span>₹{selectedTransaction.commission?.toLocaleString?.('en-IN') || '0'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Status:</span>
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                selectedTransaction.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : selectedTransaction.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                              }`}>
                                {selectedTransaction.status}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Date:</span>
                              <span>{selectedTransaction.createdAt 
                                ? new Date(selectedTransaction.createdAt).toLocaleString('en-IN')
                                : 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">Job Information</h4>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Job Title:</span>
                              <span>{selectedTransaction.jobTitle || 'Untitled Job'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Job ID:</span>
                              <span className="font-mono">{selectedTransaction.jobId}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="border-t pt-6">
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">Payment Conversation</h4>
                        <div className="h-80">
                          <PaymentConversation 
                            transactionId={selectedTransaction._id} 
                            userId={user._id} 
                            userType="user" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'help' && (
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Help Chat</h2>
              {selectedTransaction ? (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      Chat for: {selectedTransaction.jobTitle || 'Untitled Job'}
                    </h3>
                    <button
                      onClick={() => setSelectedTransaction(null)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Back to payments
                    </button>
                  </div>
                  <div className="h-96">
                    <PaymentChat 
                      transactionId={selectedTransaction._id} 
                      userId={user._id} 
                      userType="user" 
                    />
                  </div>
                </div>
              ) : activeHelpRequest ? (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      Support Chat: {activeHelpRequest.query}
                    </h3>
                    <button
                      onClick={() => setActiveHelpRequest(null)}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Back to AI Assistant
                    </button>
                  </div>
                  <div className="h-96">
                    <HelpChat 
                      requestId={activeHelpRequest._id} 
                      userId={user._id} 
                      initialQuery={activeHelpRequest.query} 
                    />
                  </div>
                </div>
              ) : (
                <div className="h-96">
                  <AIChat 
                    user={{ id: user._id, name: user.name }}
                    onAgentRequest={(query) => {
                      createHelpRequest(query);
                    }} 
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </section>
      
      <Footer />
    </div>
  );
}