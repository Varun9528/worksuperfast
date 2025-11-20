// 'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import TermsModal from '@/components/TermsModal';

interface JobCardProps {
  job: {
    _id?: string;
    id: number;
    title: string;
    category: string;
    payment: string;
    originalPayment: string;
    location?: { address?: string };
    city?: string;
    state?: string;
    pincode?: string;
    description: string;
    postedBy: string;
    phone: string;
    status: string;
  };
  onViewLocation: (job: any) => void;
}

export default function JobCard({ job, onViewLocation }: JobCardProps) {
  const [actionStatus, setActionStatus] = useState<'available' | 'pending' | 'completed'>('available');
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Fetch latest status on mount
  useEffect(() => {
    const fetchStatus = async () => {
      if (!job._id) return;
      try {
        const res = await fetch(`/api/transactions/status?jobId=${job._id}`);
        const data = await res.json();
        if (data.success) {
          setActionStatus(data.status); // available/pending/approved
          if (data.transactionId) setTransactionId(data.transactionId);
          if (data.status === 'approved') setActionStatus('completed');
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchStatus();
  }, [job._id]);

  const handleTakeMoney = async () => {
    if (actionStatus !== 'available') return;

    // Check if user is logged in
    const currentUserEmail = localStorage.getItem('userEmail');
    if (!currentUserEmail) {
      // Show login popup and redirect to login page
      alert('Please login to request payment.');
      window.location.href = '/login';
      return;
    }

    let currentUserId = null;
    let userProfile: any = null;
    
    try {
      // Get user profile
      const profileRes = await fetch(`/api/users/profile?email=${currentUserEmail}`);
      const profileData = await profileRes.json();
      if (profileData?.user?._id) {
        currentUserId = profileData.user._id;
        userProfile = profileData.user;
      }
    } catch (err) {
      console.error('Failed to fetch user profile', err);
    }
    
    // If we couldn't get user ID, show error and return
    if (!currentUserId) {
      alert('Unable to identify current user. Please log in again.');
      setActionStatus('available');
      return;
    }
    
    // Check if user has contractor details (bank details, UPI ID, etc.)
    // Validate that user has required contractor information
    const missingFields: string[] = [];
    
    if (!userProfile || !userProfile.name) {
      missingFields.push('Full Name');
    }
    
    if (!userProfile || !userProfile.phone) {
      missingFields.push('Phone Number');
    }
    
    // Check if contractor is approved
    // First check if user has a contractor record
    try {
      const contractorRes = await fetch(`/api/contractors/user/${currentUserId}`);
      const contractorData = await contractorRes.json();
      console.log('Contractor validation response:', contractorData); // Debug log
      
      if (!contractorRes.ok || !contractorData.success) {
        missingFields.push('Contractor Profile (Not Registered)');
      } else if (contractorData.contractor.status !== 'approved') {
        missingFields.push('Contractor Profile (Not Approved)');
      }
    } catch (err) {
      console.error('Failed to fetch contractor status', err);
      missingFields.push('Contractor Profile (Check Failed)');
    }
    
    if (missingFields.length > 0) {
      alert(`Please complete your contractor profile before requesting payment. Missing: ${missingFields.join(', ')}`);
      window.location.href = '/add-contractor';
      return;
    }
    
    // Show terms and conditions modal instead of redirecting
    setShowTermsModal(true);
  };
  
  const handleAgreeToTerms = async () => {
    setShowTermsModal(false);
    processPaymentRequest();
  };
  
  const processPaymentRequest = async () => {
    console.log('Processing payment request for job:', job); // Debug log
    // Get current user ID
    const currentUserEmail = localStorage.getItem('userEmail');
    if (!currentUserEmail) {
      alert('Please login to request payment.');
      window.location.href = '/login';
      return;
    }
    
    let currentUserId = null;
    
    try {
      // Get user profile
      const profileRes = await fetch(`/api/users/profile?email=${currentUserEmail}`);
      const profileData = await profileRes.json();
      if (!profileRes.ok || !profileData?.user?._id) {
        throw new Error('Unable to fetch user profile');
      }
      currentUserId = profileData.user._id;
    } catch (err) {
      console.error('Failed to fetch user profile', err);
      alert('Unable to identify current user. Please log in again.');
      setActionStatus('available');
      return;
    }
    
    const contractorId = currentUserId;
    setActionStatus('pending');
    
    // Store the job ID in localStorage so we can process the payment
    localStorage.setItem('pendingPaymentJobId', job._id || '');
    
    // Handle payment amount properly - ensure it's a number
    let paymentNumber = 0;
    if (typeof job.payment === 'string') {
      paymentNumber = Number(job.payment.replace(/[^0-9]/g, '') || '0');
    } else if (typeof job.payment === 'number') {
      paymentNumber = job.payment;
    } else {
      alert('Invalid payment amount format');
      setActionStatus('available');
      return;
    }
    
    if (paymentNumber <= 0) {
      alert('Invalid payment amount');
      setActionStatus('available');
      return;
    }

    try {
      console.log('Sending payment request with data:', { jobId: job._id, amount: paymentNumber, contractor: contractorId }); // Debug log
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          jobId: job._id, 
          amount: paymentNumber, 
          contractor: contractorId 
        }),
      });

      const data = await res.json();
      console.log('Payment request response:', data); // Debug log
      if (!res.ok) {
        throw new Error(data.message || 'Payment request failed');
      }
      
      setTransactionId(data.insertedId);
      alert('Payment request sent to admin for approval.');
      
      // Clear the pending payment job ID from localStorage
      localStorage.removeItem('pendingPaymentJobId');
    } catch (err: any) {
      console.error('Payment request error:', err);
      alert(err.message || 'Failed to send payment request. Please try again.');
      setActionStatus('available');
    }
  };

  return (
    <>
      <motion.div className="bg-white rounded-xl shadow-lg p-6">
        {/* job title + payment info */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold">{job.title}</h3>
          <div>
            <div className="text-2xl font-bold text-green-600">
              ₹{typeof job.payment === 'number' ? job.payment.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0'}
            </div>
            {/* Only show original payment for admin/contractor views, not for public search */}
            {job.originalPayment && (
              <div className="line-through text-sm">₹{typeof job.originalPayment === 'number' ? job.originalPayment.toLocaleString('en-IN') : '0'}</div>
            )}
          </div>
        </div>

        <p className="text-gray-600 mb-4 line-clamp-3">{job.description}</p>

        <div className="flex space-x-3">
          <button
            onClick={() => {
              // Check if user is logged in for View Location
              const currentUserEmail = localStorage.getItem('userEmail');
              if (!currentUserEmail) {
                alert('Please login to view location.');
                window.location.href = '/login';
                return;
              }
              onViewLocation(job);
            }}
            className="flex-1 bg-blue-100 text-blue-600 py-2 px-4 rounded-lg hover:bg-blue-200"
          >
            View Location
          </button>
          <button
            onClick={handleTakeMoney}
            disabled={actionStatus === 'pending' || actionStatus === 'completed'}
            className={`flex-1 py-2 px-4 rounded-lg font-medium 
              ${actionStatus === 'available' ? 'bg-red-600 text-white hover:bg-red-700' :
                actionStatus === 'pending' ? 'bg-yellow-600 text-white cursor-not-allowed' :
                'bg-green-600 text-white cursor-not-allowed'}`}
          >
            {actionStatus === 'available' && <>Take Money</>}
            {actionStatus === 'pending' && <>Pending Approval</>}
            {actionStatus === 'completed' && <>Completed</>}
          </button>
        </div>
      </motion.div>
      
      <TermsModal 
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAgree={handleAgreeToTerms}
      />
    </>
  );
}
