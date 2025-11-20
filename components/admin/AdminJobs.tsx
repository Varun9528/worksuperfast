'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DeleteButton from '@/components/admin/DeleteButton';

interface Job {
  _id: string;
  title: string;
  category: string;
  payment: number;
  location?: {
    lat?: number;
    lng?: number;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  city?: string;
  state?: string;
  pincode?: string;
  status: string;
  name: string;
  phone: string;
  email: string;
  description: string;
  createdAt: string;
  postedBy: string;
  photo?: string;
}

export default function AdminJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filter, setFilter] = useState('all');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showJobModal, setShowJobModal] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/admin/jobs');
      const text = await res.text();

      if (!res.ok) {
        throw new Error(`Fetch failed (${res.status}): ${text}`);
      }

      const data = JSON.parse(text);
      if (!data.jobs || !Array.isArray(data.jobs)) {
        throw new Error('Invalid jobs data format');
      }

      const validJobs = data.jobs.filter((job: Job) => job.title || job.category);
      setJobs(validJobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleStatusChange = async (jobId: string, newStatus: string) => {
    try {
      // Use the correct API endpoint
      const res = await fetch(`/api/admin/jobs/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus,
          adminId: 'admin' // For now, we'll use 'admin' as a placeholder
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to update status: ${res.status} ${text}`);
      }

      // Update job status in UI
      setJobs((prev) =>
        prev.map((job) =>
          job._id === jobId ? { ...job, status: newStatus } : job
        )
      );
      
      // Refresh the selected job if it's the one being updated
      if (selectedJob && selectedJob._id === jobId) {
        setSelectedJob({ ...selectedJob, status: newStatus });
      }
    } catch (error) {
      console.error('Status update failed:', error);
      alert('Failed to update job status. Please try again.');
    }
  };

  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
    setShowJobModal(true);
  };

  const filteredJobs = jobs.filter(
    (job) => filter === 'all' || job.status === filter
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Jobs Management</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Jobs</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Job Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredJobs.map((job) => (
                <motion.tr
                  key={job._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {job.title || '—'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {job.category || '—'}
                      </div>
                      <div className="text-xs text-gray-400">
                        Posted by: {job.name || job.postedBy || '—'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {(job.location?.city || job.city || '—') + ', ' + (job.location?.state || job.state || '—')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{job.payment?.toLocaleString() || '0'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        job.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : job.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      {job.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(job._id, 'approved')}
                            className="text-green-600 hover:text-green-900"
                            title="Approve"
                          >
                            <i className="ri-check-line"></i>
                          </button>
                          <button
                            onClick={() => handleStatusChange(job._id, 'rejected')}
                            className="text-red-600 hover:text-red-900"
                            title="Reject"
                          >
                            <i className="ri-close-line"></i>
                          </button>
                        </>
                      )}
                      <button 
                        className="text-blue-600 hover:text-blue-900"
                        onClick={() => handleViewJob(job)}
                        title="View Details"
                      >
                        <i className="ri-eye-line"></i>
                      </button>
                      <DeleteButton 
                        itemId={job._id}
                        itemType="job"
                        onDeleteSuccess={() => setJobs(prev => prev.filter(j => j._id !== job._id))}
                      />
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Details Modal */}
      {showJobModal && selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedJob.title}</h2>
                <button 
                  onClick={() => setShowJobModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-700">Category</h3>
                    <p className="text-gray-900">{selectedJob.category || '—'}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700">Payment</h3>
                    <p className="text-gray-900">₹{selectedJob.payment?.toLocaleString() || '0'}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700">Status</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      selectedJob.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : selectedJob.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedJob.status}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700">Posted By</h3>
                    <p className="text-gray-900">{selectedJob.name || selectedJob.postedBy || '—'}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-700">Description</h3>
                  <p className="text-gray-900 whitespace-pre-wrap">{selectedJob.description || '—'}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-700">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="text-gray-900">{selectedJob.name || '—'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="text-gray-900">
                        {selectedJob.phone ? (
                          <a href={`tel:${selectedJob.phone}`} className="text-blue-600 hover:underline">
                            {selectedJob.phone}
                          </a>
                        ) : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="text-gray-900">
                        {selectedJob.email ? (
                          <a href={`mailto:${selectedJob.email}`} className="text-blue-600 hover:underline">
                            {selectedJob.email}
                          </a>
                        ) : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-700">Location</h3>
                  <div className="mt-2">
                    <p className="text-gray-900">
                      {selectedJob.location?.address || 
                       [selectedJob.location?.city || selectedJob.city, 
                        selectedJob.location?.state || selectedJob.state, 
                        selectedJob.location?.pincode || selectedJob.pincode]
                        .filter(Boolean).join(', ') || '—'}
                    </p>
                    {selectedJob.location?.lat && selectedJob.location?.lng && (
                      <div className="mt-2">
                        <a 
                          href={`https://www.google.com/maps?q=${selectedJob.location.lat},${selectedJob.location.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center"
                        >
                          <i className="ri-map-pin-line mr-1"></i>
                          View on Map
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Photo Section */}
                {selectedJob.photo && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Identity Verification Photo</h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-2">Uploaded photo for identity verification:</p>
                      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex flex-col items-center">
                        <img 
                          src={selectedJob.photo} 
                          alt="Identity Verification" 
                          className="max-w-full max-h-64 object-contain mb-2"
                        />
                        <a 
                          href={selectedJob.photo} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm"
                        >
                          View Full Size
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-700">Posted Date</h3>
                  <p className="text-gray-900">
                    {selectedJob.createdAt ? new Date(selectedJob.createdAt).toLocaleString() : '—'}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowJobModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}