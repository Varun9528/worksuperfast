'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DeleteButton from '@/components/admin/DeleteButton';

export default function AdminContact() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const fetchContactMessages = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/contact/messages');
      const data = await res.json();
      
      if (data.success && Array.isArray(data.messages)) {
        setMessages(data.messages);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Error fetching contact messages:', err);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContactMessages();
  }, []);

  const filteredMessages = messages.filter(
    (message) => filter === 'all' || message.status === filter
  );

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/contact/messages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      const data = await res.json();
      
      if (data.success) {
        setMessages((prev) =>
          prev.map((msg) => (msg._id === id ? { ...msg, status } : msg))
        );
      }
    } catch (err) {
      console.error('Error updating message status:', err);
    }
  };

  const handleReply = async (id: string) => {
    try {
      if (!replyText.trim()) {
        alert('Please enter a reply message');
        return;
      }
      
      const res = await fetch(`/api/contact/messages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          reply: replyText,
          status: 'resolved',
          skipNotification: false // Allow notification to be sent
        })
      });
      
      const data = await res.json();
      
      if (data.success) {
        setMessages((prev) =>
          prev.map((msg) => (msg._id === id ? { 
            ...msg, 
            status: 'resolved',
            reply: replyText,
            repliedAt: new Date()
          } : msg))
        );
        setReplyingTo(null);
        setReplyText('');
        alert('Reply sent successfully!');
      } else {
        alert('Error sending reply. Please try again.');
      }
    } catch (err) {
      console.error('Error sending reply:', err);
      alert('Error sending reply. Please try again.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">📧 Contact Requests</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="all">All Messages</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Loader */}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}

      {/* Messages Grid */}
      {!loading && (
        <div className="grid gap-6">
          {filteredMessages.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-inbox-line text-5xl text-gray-300 mb-4"></i>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No contact messages</h3>
              <p className="text-gray-500">There are no contact messages to display.</p>
            </div>
          ) : (
            filteredMessages.map((message) => (
              <motion.div
                key={message._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{message.subject}</h3>
                      <p className="text-gray-600 mt-1">From: {message.name} ({message.email})</p>
                      {message.phone && (
                        <p className="text-gray-500 text-sm mt-1">Phone: {message.phone}</p>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 text-sm rounded-full ${
                        message.status === 'resolved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {message.status || 'pending'}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-gray-700 whitespace-pre-wrap">{message.message}</p>
                  </div>

                  {/* Display reply if exists */}
                  {message.reply && (
                    <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center mb-2">
                        <i className="ri-reply-line text-green-600 mr-2"></i>
                        <span className="font-medium text-green-800">Admin Reply:</span>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{message.reply}</p>
                      {message.repliedAt && (
                        <p className="text-sm text-gray-500 mt-2">
                          Replied on: {new Date(message.repliedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Reply Form */}
                  {replyingTo === message._id && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Reply:
                      </label>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your reply to the user..."
                      />
                      <div className="flex space-x-2 mt-2">
                        <button
                          onClick={() => handleReply(message._id)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Send Reply & Mark Resolved
                        </button>
                        <button
                          onClick={() => {
                            setReplyingTo(null);
                            setReplyText('');
                          }}
                          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-gray-500">
                      Received: {new Date(message.createdAt).toLocaleString()}
                    </p>
                    
                    <div className="flex space-x-2">
                      {message.status !== 'resolved' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(message._id, 'resolved')}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            Mark Resolved
                          </button>
                          <button
                            onClick={() => setReplyingTo(message._id)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Reply
                          </button>
                        </>
                      )}
                      <DeleteButton 
                        itemId={message._id}
                        itemType="contact"
                        onDeleteSuccess={() => setMessages(prev => prev.filter(msg => msg._id !== message._id))}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}