'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function ReferralClaimPage() {
  const searchParams = useSearchParams();
  const [user, setUser] = useState<any>(null);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimReason, setClaimReason] = useState('');
  const [uploadProof, setUploadProof] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selectedReferral, setSelectedReferral] = useState<any>(null);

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
            
            // Fetch user referrals that are eligible for claiming
            if (data.user._id) {
              const referralsRes = await fetch(`/api/referrals?referrerId=${data.user._id}&status=eligible`);
              if (referralsRes.ok) {
                const referralsData = await referralsRes.json();
                setReferrals(referralsData.referrals || []);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setUploadProof(file);
      setError('');
    }
  };

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedReferral) {
      setError('Please select a referral to claim');
      return;
    }
    
    if (!claimReason.trim()) {
      setError('Please provide a reason for your claim');
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      // Prepare form data for file upload
      const formData = new FormData();
      formData.append('userId', user._id);
      formData.append('referralId', selectedReferral._id);
      formData.append('claimReason', claimReason.trim());
      
      if (uploadProof) {
        formData.append('proof', uploadProof);
      }
      
      const res = await fetch('/api/referrals/claims', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setSuccess(true);
        setClaimReason('');
        setUploadProof(null);
        setSelectedReferral(null);
        // Refresh referrals
        const referralsRes = await fetch(`/api/referrals?referrerId=${user._id}&status=eligible`);
        if (referralsRes.ok) {
          const referralsData = await referralsRes.json();
          setReferrals(referralsData.referrals || []);
        }
      } else {
        setError(data.message || 'Failed to submit claim');
      }
    } catch (error) {
      console.error('Error submitting claim:', error);
      setError('Failed to submit claim. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-600 text-lg">Loading...</p>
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Claim Referral Reward
            </h1>
            <p className="text-xl text-gray-600">
              Submit a claim for your referral rewards
            </p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-8">
            {success ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-check-line text-2xl text-green-600"></i>
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">Claim Submitted Successfully!</h3>
                <p className="text-gray-600 mb-6">
                  Your referral claim has been submitted. Admin will review it and approve the reward.
                </p>
                <button
                  onClick={() => {
                    setSuccess(false);
                    setClaimReason('');
                    setUploadProof(null);
                    setSelectedReferral(null);
                  }}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Submit Another Claim
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-800 mb-2">How It Works</h3>
                  <p className="text-blue-700 text-sm">
                    Claim your ₹100 reward for referring a user who has completed registration and has either posted a work or added contractors.
                    Admin will verify and approve your claim before rewarding you.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Eligible Referrals</h3>
                  {referrals.length === 0 ? (
                    <div className="text-center py-8">
                      <i className="ri-user-add-line text-4xl text-gray-400 mb-4"></i>
                      <p className="text-gray-600">You don't have any eligible referrals to claim rewards for yet.</p>
                      <p className="text-gray-500 text-sm mt-2">
                        A referral becomes eligible after they complete registration and either post work or add a contractor.
                      </p>
                      <a 
                        href="/refer-earn" 
                        className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Refer Friends Now
                      </a>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Select</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referred User</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Registered</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {referrals.map((referral) => (
                            <tr key={referral._id} className={selectedReferral?._id === referral._id ? 'bg-blue-50' : ''}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="radio"
                                  name="referralSelect"
                                  checked={selectedReferral?._id === referral._id}
                                  onChange={() => setSelectedReferral(referral)}
                                  className="h-4 w-4 text-blue-600"
                                />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {referral.referred?.name || 'Unknown User'}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {referral.referred?.email || 'No email'}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(referral.createdAt).toLocaleDateString('en-IN')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                  Eligible
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                
                {referrals.length > 0 && (
                  <form onSubmit={handleSubmitClaim} className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Submit Claim</h3>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Referral Code Used
                      </label>
                      <input
                        type="text"
                        value={selectedReferral?.referralCodeUsed || ''}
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
                          value={selectedReferral?.referred?.name || ''}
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
                          value={selectedReferral?.referred?.email || ''}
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
                        value={selectedReferral?.referredUserId || ''}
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
                        Upload Proof (Optional)
                      </label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                        <div className="space-y-1 text-center">
                          {uploadProof ? (
                            <div className="flex items-center justify-center">
                              <div className="flex flex-col items-center">
                                <i className="ri-file-line text-3xl text-blue-500"></i>
                                <p className="mt-2 text-sm text-gray-900">{uploadProof.name}</p>
                                <button
                                  type="button"
                                  className="mt-2 text-sm text-red-600 hover:text-red-800"
                                  onClick={() => setUploadProof(null)}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <i className="ri-upload-cloud-2-line text-3xl text-gray-400 mx-auto"></i>
                              <div className="flex text-sm text-gray-600">
                                <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                                  <span>Upload a file</span>
                                  <input 
                                    type="file" 
                                    className="sr-only" 
                                    onChange={handleFileChange}
                                    accept="image/*,application/pdf"
                                  />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                              </div>
                              <p className="text-xs text-gray-500">
                                PNG, JPG, GIF, PDF up to 10MB
                              </p>
                            </>
                          )}
                        </div>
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
                        rows={4}
                        required
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        Explain why you are claiming this referral reward.
                      </p>
                    </div>
                    
                    {error && (
                      <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
                        {error}
                      </div>
                    )}
                    
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submitting || !selectedReferral}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        {submitting ? 'Submitting...' : 'Submit Claim'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}