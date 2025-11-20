'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DeleteButton from '@/components/admin/DeleteButton';

interface Referral {
  _id: string;
  referrerUserId: string;
  referredUserId?: string;
  referralCodeUsed: string;
  status: 'pending' | 'completed' | 'rejected';
  createdAt: string;
  completedAt?: string;
  transactionId?: string;
  signupIp?: string;
  signupUserAgent?: string;
  referrer?: {
    name: string;
    email: string;
    phone: string;
  };
  referred?: {
    name: string;
    email: string;
    phone: string;
  };
  rewardAmount: number;
}

interface ReferralClaim {
  _id: string;
  referralId: string;
  userId: string;
  claimReason: string;
  adminNotes?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export default function AdminReferrals() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [referralClaims, setReferralClaims] = useState<ReferralClaim[]>([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalReferrals: 0,
    pendingReferrals: 0,
    completedReferrals: 0,
    totalPayoutLiability: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'rejected' | 'claims'>('all');
  const [claimsFilter, setClaimsFilter] = useState<'all' | 'pending' | 'reviewed' | 'rejected'>('pending');
  const [selectedClaim, setSelectedClaim] = useState<ReferralClaim | null>(null);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    fetchDashboardStats();
    fetchReferrals();
    fetchReferralClaims();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch('/api/admin/referrals/dashboard');
      const data = await res.json();
      if (data.success) {
        setDashboardStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  const fetchReferrals = async () => {
    try {
      const res = await fetch('/api/admin/referrals');
      const data = await res.json();
      if (data.success) {
        setReferrals(data.referrals);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching referrals:', error);
      setLoading(false);
    }
  };

  const fetchReferralClaims = async () => {
    try {
      const res = await fetch('/api/admin/referrals/claims');
      const data = await res.json();
      if (data.success) {
        setReferralClaims(data.claims);
      }
    } catch (error) {
      console.error('Error fetching referral claims:', error);
    }
  };

  const updateReferralStatus = async (referralId: string, status: 'completed' | 'rejected') => {
    try {
      const res = await fetch(`/api/admin/referrals/${referralId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      
      const data = await res.json();
      if (data.success) {
        // Refresh the data
        fetchDashboardStats();
        fetchReferrals();
      } else {
        alert('Error updating referral status: ' + data.message);
      }
    } catch (error) {
      console.error('Error updating referral status:', error);
      alert('Error updating referral status');
    }
  };

  const updateClaimStatus = async (claimId: string, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/admin/referrals/claims/${claimId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, adminNotes }),
      });
      
      const data = await res.json();
      if (data.success) {
        // Refresh the data
        fetchReferralClaims();
        setShowClaimModal(false);
        setAdminNotes('');
        alert(`Claim ${status === 'approved' ? 'reviewed' : status} successfully`);
      } else {
        alert('Error updating claim status: ' + data.message);
      }
    } catch (error) {
      console.error('Error updating claim status:', error);
      alert('Error updating claim status');
    }
  };

  const handleClaimAction = (claim: ReferralClaim) => {
    setSelectedClaim(claim);
    setAdminNotes(claim.adminNotes || '');
    setShowClaimModal(true);
  };

  const filteredReferrals = filter === 'all' 
    ? referrals 
    : referrals.filter(referral => referral.status === filter);

  const filteredClaims = claimsFilter === 'all' 
    ? referralClaims 
    : referralClaims.filter(claim => {
        if (claimsFilter === 'reviewed') {
          return claim.status === 'approved'; // Map approved to reviewed in UI
        }
        return claim.status === claimsFilter;
      });

  return (
    <div className="space-y-6">
      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <div className="flex items-center">
            <div className="rounded-full bg-blue-100 p-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Referrals</h3>
              <p className="text-2xl font-semibold text-gray-900">{dashboardStats.totalReferrals}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <div className="flex items-center">
            <div className="rounded-full bg-yellow-100 p-3">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Pending</h3>
              <p className="text-2xl font-semibold text-gray-900">{dashboardStats.pendingReferrals}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <div className="flex items-center">
            <div className="rounded-full bg-green-100 p-3">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Completed</h3>
              <p className="text-2xl font-semibold text-gray-900">{dashboardStats.completedReferrals}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <div className="flex items-center">
            <div className="rounded-full bg-purple-100 p-3">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Payout Liability</h3>
              <p className="text-2xl font-semibold text-gray-900">₹{dashboardStats.totalPayoutLiability}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Referrals and Claims Tabs */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                filter !== 'claims'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setFilter('all')}
            >
              Referrals
            </button>
            <button
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                filter === 'claims'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setFilter('claims')}
            >
              Referral Claims
            </button>
          </nav>
        </div>

        <div className="p-6">
          {filter !== 'claims' ? (
            <>
              {/* Referrals Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    filter === 'all' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    filter === 'pending' 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Pending
                </button>
                <button
                  onClick={() => setFilter('completed')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    filter === 'completed' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Completed
                </button>
                <button
                  onClick={() => setFilter('rejected')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    filter === 'rejected' 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Rejected
                </button>
              </div>

              {/* Referrals Table */}
              {loading ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Loading referrals...</p>
                </div>
              ) : filteredReferrals.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No referrals found.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referrer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referred User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredReferrals.map((referral) => (
                        <tr key={referral._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{referral.referrer?.name || 'N/A'}</div>
                            <div className="text-sm text-gray-500">{referral.referrer?.email || 'N/A'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{referral.referred?.name || 'N/A'}</div>
                            <div className="text-sm text-gray-500">{referral.referred?.email || 'N/A'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(referral.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              referral.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : referral.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {referral.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {referral.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => updateReferralStatus(referral._id, 'completed')}
                                  className="text-green-600 hover:text-green-900"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => updateReferralStatus(referral._id, 'rejected')}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                            {referral.status === 'completed' && (
                              <span className="text-green-600">Reviewed</span>
                            )}
                            <DeleteButton 
                              itemId={referral._id}
                              itemType="referral"
                              onDeleteSuccess={() => setReferrals(prev => prev.filter(r => r._id !== referral._id))}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Claims Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => setClaimsFilter('pending')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    claimsFilter === 'pending' 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Pending Reviews
                </button>
                <button
                  onClick={() => setClaimsFilter('reviewed')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    claimsFilter === 'reviewed' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Reviewed Claims
                </button>
                <button
                  onClick={() => setClaimsFilter('rejected')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    claimsFilter === 'rejected' 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  Rejected Claims
                </button>
                <button
                  onClick={() => setClaimsFilter('all')}
                  className={`px-3 py-1 text-sm rounded-full ${
                    claimsFilter === 'all' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  All Claims
                </button>
              </div>

              {/* Claims Table */}
              {filteredClaims.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No referral claims found.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredClaims.map((claim) => (
                        <tr key={claim._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">User ID: {claim.userId}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate" title={claim.claimReason}>
                              {claim.claimReason}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(claim.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              claim.status === 'approved'
                                ? 'bg-green-100 text-green-800'
                                : claim.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {claim.status === 'approved' ? 'Approved' : claim.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {claim.status === 'pending' && (
                              <button
                                onClick={() => handleClaimAction(claim)}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                Review
                              </button>
                            )}
                            {claim.status === 'approved' && (
                              <span className="text-green-600">Approved</span>
                            )}
                            {claim.status === 'rejected' && (
                              <div>
                                <span className="text-red-600">Rejected</span>
                                {claim.adminNotes && (
                                  <div className="text-xs text-gray-500 mt-1" title={claim.adminNotes}>
                                    Rejected by admin — Reason: {claim.adminNotes.length > 30 ? claim.adminNotes.substring(0, 30) + '...' : claim.adminNotes}
                                  </div>
                                )}
                              </div>
                            )}
                            <DeleteButton 
                              itemId={claim._id}
                              itemType="referral claim"
                              onDeleteSuccess={() => setReferralClaims(prev => prev.filter(c => c._id !== claim._id))}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Claim Review Modal */}
      {showClaimModal && selectedClaim && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">Review Referral Claim</h3>
                <button 
                  onClick={() => setShowClaimModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Claim Reason</label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedClaim.claimReason}</p>
                </div>
                
                {/* Check if reward is already credited */}
                {selectedClaim.status === 'pending' && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <i className="ri-information-line mr-1"></i>
                      Review this referral claim. If valid, approve to credit ₹100 to the referrer's account.
                      If invalid, reject with a reason.
                    </p>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Admin Notes
                  </label>
                  <textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes for the user"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                  />
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  {selectedClaim.status === 'pending' ? (
                    <>
                      <button
                        onClick={() => {
                          updateClaimStatus(selectedClaim._id, 'rejected');
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Reject Claim
                      </button>
                      <button
                        onClick={() => updateClaimStatus(selectedClaim._id, 'approved')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Approve Claim
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setShowClaimModal(false)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}