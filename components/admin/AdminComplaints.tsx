// components/admin/AdminComplaints.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import DeleteButton from '@/components/admin/DeleteButton';

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [responseText, setResponseText] = useState<{[key: string]: string}>({});
  const [showResponseForm, setShowResponseForm] = useState<{[key: string]: boolean}>({});
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // ✅ Complaints DB se fetch
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/complaints");
      const data = await res.json();
      // Fix: Extract complaints array from the response object
      if (data.success && Array.isArray(data.complaints)) {
        setComplaints(data.complaints);
      } else {
        setComplaints([]);
      }
    } catch (err) {
      console.error("Error fetching complaints:", err);
      setComplaints([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // ✅ Status update karne ka function
  const handleStatusChange = async (id: string, status: string, response?: string) => {
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, response }),
      });

      if (res.ok) {
        const updatedComplaint = await res.json();
        setComplaints((prev) =>
          prev.map((c) => (c._id === id ? updatedComplaint : c))
        );
        
        // Hide response form after successful update
        setShowResponseForm({ ...showResponseForm, [id]: false });
        setResponseText({ ...responseText, [id]: '' });
      }
    } catch (err) {
      console.error("Error updating complaint:", err);
    }
  };

  // ✅ Handle response text change
  const handleResponseChange = (id: string, text: string) => {
    setResponseText({ ...responseText, [id]: text });
  };

  // ✅ Toggle response form visibility
  const toggleResponseForm = (id: string) => {
    setShowResponseForm({ ...showResponseForm, [id]: !showResponseForm[id] });
  };

  // ✅ Show complaint details in modal
  const showComplaintDetails = (complaint: any) => {
    setSelectedComplaint(complaint);
    setShowDetailsModal(true);
  };

  // ✅ Filter logic
  const filtered = complaints.filter(
    (c) => filter === "all" || c.status.toLowerCase() === filter
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">📋 Complaints Management</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="in progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Loader */}
      {loading && (
        <div className="flex justify-center py-10">
          <Loader2 className="animate-spin w-8 h-8 text-gray-600" />
        </div>
      )}

      {/* Complaints Grid */}
      <div className="grid gap-6">
        {filtered.map((c) => (
          <motion.div
            key={c._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="shadow-lg hover:shadow-2xl transition rounded-2xl border border-gray-200">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">{c.title}</h3>
                  <span
                    className={`px-3 py-1 text-sm rounded-full ${
                      c.status === "Resolved"
                        ? "bg-green-100 text-green-700"
                        : c.status === "In Progress"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                <p className="text-gray-600">{c.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <p>
                    <span className="font-medium">Complaint Type:</span>{" "}
                    {c.complaintType || 'General'}
                  </p>
                  <p>
                    <span className="font-medium">Priority:</span>{" "}
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      c.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                      c.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                      c.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {c.priority || 'Medium'}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium">Date:</span>{" "}
                    {new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {c.response && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">Admin Response:</span>
                    <p className="text-gray-600 mt-1">{c.response}</p>
                    {c.resolvedAt && (
                      <p className="text-sm text-gray-500 mt-2">
                        Resolved on {new Date(c.resolvedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}

                {/* Response Form */}
                {showResponseForm[c._id] && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Response to User:
                    </label>
                    <textarea
                      value={responseText[c._id] || ''}
                      onChange={(e) => handleResponseChange(c._id, e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter your response to the user..."
                    />
                    <div className="flex space-x-2 mt-2">
                      <Button
                        onClick={() => handleStatusChange(c._id, 'Resolved', responseText[c._id])}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Resolve with Response
                      </Button>
                      <Button
                        onClick={() => {
                          setShowResponseForm({ ...showResponseForm, [c._id]: false });
                          setResponseText({ ...responseText, [c._id]: '' });
                        }}
                        variant="secondary"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-3">
                  {c.status === "Pending" && (
                    <>
                      <Button
                        onClick={() => handleStatusChange(c._id, "In Progress")}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Start Review
                      </Button>
                      <Button
                        onClick={() => toggleResponseForm(c._id)}
                        variant="secondary"
                      >
                        Add Response
                      </Button>
                    </>
                  )}
                  {c.status === "In Progress" && (
                    <>
                      <Button
                        onClick={() => handleStatusChange(c._id, "Resolved")}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Mark Resolved
                      </Button>
                      <Button
                        onClick={() => toggleResponseForm(c._id)}
                        variant="secondary"
                      >
                        Add Response
                      </Button>
                    </>
                  )}
                  <Button 
                    variant="outline"
                    onClick={() => showComplaintDetails(c)}
                  >
                    View Details
                  </Button>
                  <DeleteButton 
                    itemId={c._id}
                    itemType="complaint"
                    onDeleteSuccess={() => setComplaints(prev => prev.filter(comp => comp._id !== c._id))}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Complaint Details Modal */}
      {showDetailsModal && selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Complaint Details</h2>
                <button 
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedComplaint.title}</h3>
                  <div className="flex items-center mt-2 space-x-4">
                    <span className={`px-3 py-1 text-sm rounded-full ${
                      selectedComplaint.status === "Resolved"
                        ? "bg-green-100 text-green-700"
                        : selectedComplaint.status === "In Progress"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {selectedComplaint.status}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      selectedComplaint.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                      selectedComplaint.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                      selectedComplaint.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {selectedComplaint.priority || 'Medium'}
                    </span>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                  <p className="text-gray-600">{selectedComplaint.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Complaint Type</h4>
                    <p className="text-gray-600">{selectedComplaint.complaintType || 'General'}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Submitted On</h4>
                    <p className="text-gray-600">{new Date(selectedComplaint.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                
                {selectedComplaint.response && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Admin Response</h4>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-600">{selectedComplaint.response}</p>
                      {selectedComplaint.resolvedAt && (
                        <p className="text-sm text-gray-500 mt-2">
                          Resolved on {new Date(selectedComplaint.resolvedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex justify-end">
                <Button 
                  onClick={() => setShowDetailsModal(false)}
                  variant="secondary"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}