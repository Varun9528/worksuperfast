'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';

export default function ReferEarnPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [referralData, setReferralData] = useState<any>(null);
  const [referralHistory, setReferralHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Check if user is authenticated with NextAuth
    if (status === 'authenticated' && session?.user?.email) {
      fetchUserData(session.user.email);
    } 
    // Check if user is authenticated with custom auth
    else if (status === 'unauthenticated') {
      const token = localStorage.getItem('authToken');
      const email = localStorage.getItem('userEmail');
      
      if (token && email) {
        fetchUserData(email);
      } else {
        // Redirect to login if not authenticated
        router.push('/login');
      }
    }
  }, [session, status]);

  const fetchUserData = async (email: string) => {
    try {
      console.log('Fetching user data for email:', email);
      // Fetch user profile
      const res = await fetch(`/api/users/profile?email=${email}`);
      const data = await res.json();
      console.log('User profile data:', data);
      
      if (data.success) {
        setUser(data.user);
        fetchReferralData(email);
        fetchReferralHistory(email);
      } else {
        // If user not found, redirect to login
        console.log('User not found, redirecting to login');
        router.push('/login');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      router.push('/login');
    }
  };

  const fetchReferralData = async (email: string) => {
    try {
      console.log('Fetching referral data for email:', email);
      const res = await fetch(`/api/referrals/user?email=${email}`);
      const data = await res.json();
      console.log('Referral data:', data);
      if (data.success) {
        setReferralData(data);
      } else {
        console.error('Failed to fetch referral data:', data.message);
      }
    } catch (error) {
      console.error('Error fetching referral data:', error);
    }
  };

  const fetchReferralHistory = async (email: string) => {
    try {
      console.log('Fetching referral history for email:', email);
      const res = await fetch(`/api/referrals/history?email=${email}`);
      const data = await res.json();
      console.log('Referral history:', data);
      if (data.success) {
        setReferralHistory(data.referrals);
      } else {
        console.error('Failed to fetch referral history:', data.message);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching referral history:', error);
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnWhatsApp = () => {
    const message = `Join WorkSuperFast and earn ₹100! Use my referral code: ${referralData?.referralCode}\n\nSign up here: https://worksuperfast.com/signup?ref=${referralData?.referralCode}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const shareViaSMS = () => {
    const message = `Join WorkSuperFast and earn ₹100! Use my referral code: ${referralData?.referralCode} Sign up here: https://worksuperfast.com/signup?ref=${referralData?.referralCode}`;
    const url = `sms:?body=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const shareViaEmail = () => {
    const subject = 'Join WorkSuperFast and Earn ₹100!';
    const body = `Hi,

I'm inviting you to join WorkSuperFast, a platform for job posting and contractor management.

Use my referral code: ${referralData?.referralCode} to sign up and earn ₹100 when you post your first job.

Sign up here: https://worksuperfast.com/signup?ref=${referralData?.referralCode}

Best regards`;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank');
  };

  // Show loading state while checking authentication
  if (status === 'loading' || (status === 'unauthenticated' && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated, redirect to login (this will happen in the effect)
  if (!session && !user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Refer & Earn</h1>
          
          {/* Referral Code Card */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Referral Code</h2>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="bg-blue-50 rounded-lg px-6 py-4 flex-1 text-center">
                <span className="text-2xl font-bold text-blue-700">{referralData?.referralCode || 'Loading...'}</span>
              </div>
              <button
                onClick={() => referralData?.referralCode && copyToClipboard(referralData.referralCode)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition duration-300 flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                      <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                    </svg>
                    Copy Code
                  </>
                )}
              </button>
            </div>
            <p className="mt-4 text-gray-600 text-center">
              Give this code to friends. You'll earn ₹100 after they register and either post work or add a contractor, then you submit a claim for admin approval.
            </p>
          </div>
          
          {/* Share Buttons */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Share with Friends</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <button
                onClick={shareOnWhatsApp}
                className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition duration-300"
              >
                <svg className="w-8 h-8 text-green-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span>WhatsApp</span>
              </button>
              
              <button
                onClick={shareViaSMS}
                className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition duration-300"
              >
                <svg className="w-8 h-8 text-blue-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                <span>SMS</span>
              </button>
              
              <button
                onClick={() => referralData?.referralCode && copyToClipboard(`https://worksuperfast.com/signup?ref=${referralData?.referralCode}`)}
                className="flex flex-col items-center justify-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition duration-300"
              >
                <svg className="w-8 h-8 text-purple-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
                <span>Copy Link</span>
              </button>
              
              <button
                onClick={shareViaEmail}
                className="flex flex-col items-center justify-center p-4 bg-red-50 hover:bg-red-100 rounded-lg transition duration-300"
              >
                <svg className="w-8 h-8 text-red-600 mb-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                <span>Email</span>
              </button>
            </div>
          </div>
          
          {/* Referral Statistics */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Referral Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-700">{referralData?.stats?.totalReferrals || 0}</div>
                <div className="text-gray-600">Total Referrals</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-yellow-700">{referralData?.stats?.pendingReferrals || 0}</div>
                <div className="text-gray-600">Pending</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-700">{referralData?.stats?.completedReferrals || 0}</div>
                <div className="text-gray-600">Completed</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-700">₹{referralData?.stats?.totalEarned || 0}</div>
                <div className="text-gray-600">Total Earned</div>
              </div>
            </div>
          </div>
          
          {/* Referral History */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Referral History</h2>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : referralHistory.length === 0 ? (
              <p className="text-gray-600 text-center py-4">No referral history yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referred User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reward</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {referralHistory.map((referral) => (
                      <tr key={referral._id.toString()}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(referral.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {referral.referredUser ? (
                            <>
                              <div>{referral.referredUser.name}</div>
                              <div className="text-gray-500 text-xs">
                                {referral.referredUser.email || referral.referredUser.phone}
                              </div>
                            </>
                          ) : (
                            'Pending'
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            referral.status === 'completed' 
                              ? 'bg-green-100 text-green-800' 
                              : referral.status === 'pending' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-red-100 text-red-800'
                          }`}>
                            {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          ₹{referral.rewardAmount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {referral.transactionId ? (
                            <span className="font-mono text-xs">{referral.transactionId.substring(0, 8)}...</span>
                          ) : (
                            '-'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          
          {/* Help/FAQ Section */}
          <div className="bg-white rounded-xl shadow-md p-6 mt-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-medium text-gray-900 mb-2">1. User registers using your referral code</h3>
                <p className="text-gray-600 text-sm">Share your unique referral code with friends.</p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-medium text-gray-900 mb-2">2. Referred user posts work or adds contractor</h3>
                <p className="text-gray-600 text-sm">They must complete either action to make you eligible for reward.</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-medium text-gray-900 mb-2">3. Submit claim for ₹100 reward</h3>
                <p className="text-gray-600 text-sm">Admin reviews and approves your claim for the reward.</p>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-3">Frequently Asked Questions</h3>
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-gray-800">Do I need to claim my referral reward?</p>
                  <p className="text-gray-600 text-sm">Yes. After the referred user registers and either posts work or adds a contractor, you become eligible to submit a claim. Admin will review and approve your claim for the ₹100 reward.</p>
                </div>
                <div>
                  <p className="font-medium text-gray-800">When will I receive my reward?</p>
                  <p className="text-gray-600 text-sm">The ₹100 reward is credited to your wallet after admin approves your claim, which typically takes 1-2 business days.</p>
                </div>
                <div>
                  <p className="font-medium text-gray-800">What actions make a referral eligible?</p>
                  <p className="text-gray-600 text-sm">A referral becomes eligible after the referred user completes registration and either posts their first work or adds their first contractor to the platform.</p>
                </div>
                <div>
                  <p className="font-medium text-gray-800">Can I submit multiple claims for the same referral?</p>
                  <p className="text-gray-600 text-sm">No. Each referral is eligible for only one ₹100 reward. Submit your claim only once per referral.</p>
                </div>
                <div>
                  <p className="font-medium text-gray-800">Is there a limit to how many referrals I can make?</p>
                  <p className="text-gray-600 text-sm">No, there's no limit. You can refer as many friends as you'd like.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
      
      <Footer />
    </div>
  );
}