'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function ComplaintPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [complaintType, setComplaintType] = useState('General');
  const [priority, setPriority] = useState('Medium');
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('new'); // 'new' or 'list'

  // Fetch user's complaints
  const fetchUserComplaints = async () => {
    try {
      setLoading(true);
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        setMessage('Please login to view your complaints');
        setComplaints([]);
        return;
      }

      // Get user ID from email
      const profileRes = await fetch(`/api/users/profile?email=${userEmail}`);
      if (!profileRes.ok) {
        setMessage('Error loading user profile');
        setComplaints([]);
        return;
      }
      
      const profileData = await profileRes.json();
      if (!profileData.user || !profileData.user._id) {
        setMessage('User profile not found');
        setComplaints([]);
        return;
      }

      // Fetch complaints using userId
      const res = await fetch(`/api/complaints?userId=${profileData.user._id}`);
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        setMessage('Error loading complaints');
        setComplaints([]);
        return;
      }
      
      // Ensure complaints is always an array
      const complaintsArray = Array.isArray(data.complaints) ? data.complaints : [];
      setComplaints(complaintsArray);
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setMessage('Error loading complaints');
      // Ensure complaints is always an array even on error
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserComplaints();
  }, []);

  const submitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) {
        setMessage('Please login to submit a complaint');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          description, 
          complaintType,
          priority,
          userEmail
        })
      });

      if (res.ok) {
        setTitle('');
        setDescription('');
        setComplaintType('General');
        setPriority('Medium');
        setMessage('Complaint submitted successfully!');
        fetchUserComplaints(); // Refresh the list
      } else {
        setMessage('Error submitting complaint');
      }
    } catch (err) {
      console.error('Error submitting complaint:', err);
      setMessage('Error submitting complaint');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Complaint Management
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Submit your complaints and track their status. Our team will review and respond to your concerns.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('new')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'new'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Submit New Complaint
              </button>
              <button
                onClick={() => setActiveTab('list')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'list'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Complaints ({Array.isArray(complaints) ? complaints.length : 0})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'new' ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit a New Complaint</h2>
                
                {message && (
                  <div className={`mb-6 p-4 rounded-lg ${
                    message.includes('successfully') 
                      ? 'bg-green-50 text-green-700' 
                      : 'bg-red-50 text-red-700'
                  }`}>
                    {message}
                  </div>
                )}

                <form onSubmit={submitComplaint} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Complaint Title *
                    </label>
                    <input
                      type="text"
                      placeholder="Brief title of your complaint"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Complaint Type
                    </label>
                    <select
                      value={complaintType}
                      onChange={(e) => setComplaintType(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="General">General</option>
                      <option value="Payment">Payment Issue</option>
                      <option value="Job">Job Related</option>
                      <option value="Contractor">Contractor Issue</option>
                      <option value="Technical">Technical Problem</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Detailed Description *
                    </label>
                    <textarea
                      placeholder="Please provide detailed information about your complaint..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div className="flex items-center">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Submitting...
                        </>
                      ) : (
                        'Submit Complaint'
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Complaints</h2>
                
                {loading ? (
                  <div className="flex justify-center items-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : complaints.length === 0 ? (
                  <div className="text-center py-12">
                    <i className="ri-file-list-line text-5xl text-gray-300 mb-4"></i>
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No complaints found</h3>
                    <p className="text-gray-500">You haven't submitted any complaints yet.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Safety check to ensure complaints is an array */}
                    {Array.isArray(complaints) && complaints.map((complaint) => (
                      <div key={complaint._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                            <div className="flex items-center mt-1 space-x-4">
                              <span className="text-sm text-gray-500">
                                {complaint.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : 'N/A'}
                              </span>
                              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(complaint.status || 'Pending')}`}>
                                {complaint.status || 'Pending'}
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
                                {complaint.complaintType || 'General'}
                              </span>
                            </div>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            complaint.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                            complaint.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                            complaint.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {complaint.priority || 'Medium'}
                          </span>
                        </div>

                        <p className="text-gray-600 mb-4">{complaint.description || 'No description provided'}</p>

                        {complaint.response && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-medium text-blue-900 mb-2">Admin Response:</h4>
                            <p className="text-blue-800">{complaint.response}</p>
                            {complaint.resolvedAt && (
                              <p className="text-sm text-blue-600 mt-2">
                                Resolved on {complaint.resolvedAt ? new Date(complaint.resolvedAt).toLocaleDateString() : 'N/A'}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}