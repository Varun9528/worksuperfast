'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import DeleteButton from '@/components/admin/DeleteButton';

interface HelpRequest {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  query: string;
  response: string;
  status: 'pending' | 'in progress' | 'resolved';
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'agent';
  timestamp: string;
}

export default function HelpRequests() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [response, setResponse] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'in progress' | 'resolved'>('all');
  const [isTyping, setIsTyping] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchHelpRequests();
    
    // Poll for updates every 5 seconds for better real-time experience
    const interval = setInterval(fetchHelpRequests, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    scrollToBottom();
    
    // When a request is selected, start polling for message updates
    if (selectedRequest) {
      const interval = setInterval(() => {
        // Fetch updated request data to get new messages
        fetch(`/api/help-requests/${selectedRequest._id}`)
          .then(res => res.json())
          .then(data => {
            if (data.success && data.request) {
              setSelectedRequest(prev => {
                if (!prev) return data.request;
                
                // Check if there are new messages
                const prevMessageIds = new Set((prev.messages || []).map(m => m.id));
                const newMessages = (data.request.messages || []).filter(m => !prevMessageIds.has(m.id));
                
                // Only update if there are new messages
                if (newMessages.length > 0) {
                  return data.request;
                }
                
                // Otherwise, keep current state but update other fields
                return {
                  ...prev,
                  ...data.request,
                  messages: prev.messages
                };
              });
              
              // Update in requests list as well
              setRequests(prevRequests => 
                prevRequests.map(req => 
                  req._id === data.request._id ? data.request : req
                )
              );
            }
          })
          .catch(error => console.error('Error fetching request updates:', error));
      }, 2000); // Poll every 2 seconds for messages
      
      return () => clearInterval(interval);
    }
  }, [selectedRequest]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchHelpRequests = async () => {
    try {
      const res = await fetch('/api/help-requests');
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching help requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (id: string, status: 'pending' | 'in progress' | 'resolved', responseText?: string) => {
    try {
      const updateData: any = { status };
      if (responseText !== undefined) {
        updateData.response = responseText;
      }

      const res = await fetch(`/api/help-requests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        // Update local state
        setRequests(prev => prev.map(req => 
          req._id === id ? { ...req, status, response: responseText || req.response, updatedAt: new Date().toISOString() } : req
        ));
        
        if (selectedRequest && selectedRequest._id === id) {
          setSelectedRequest({ 
            ...selectedRequest, 
            status, 
            response: responseText || selectedRequest.response,
            updatedAt: new Date().toISOString()
          });
        }
        
        setResponse('');
      }
    } catch (error) {
      console.error('Error updating help request:', error);
    }
  };

  const sendMessage = async () => {
    if (!response.trim() || !selectedRequest) return;

    try {
      const messageData = {
        requestId: selectedRequest._id,
        text: response,
        sender: 'agent'
      };

      const res = await fetch('/api/help-requests/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData),
      });

      if (res.ok) {
        const newMessage = {
          id: Date.now().toString(),
          text: response,
          sender: 'agent' as const,
          timestamp: new Date().toISOString()
        };

        // Update local state
        if (selectedRequest) {
          const updatedRequest = {
            ...selectedRequest,
            messages: [...(selectedRequest.messages || []), newMessage]
          };
          setSelectedRequest(updatedRequest);
          
          // Update in requests list
          setRequests(prev => prev.map(req => 
            req._id === selectedRequest._id ? updatedRequest : req
          ));
        }
        
        setResponse('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    
    // Send typing indicator
    if (selectedRequest) {
      sendTypingIndicator(true);
      
      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Set new timeout to stop typing indicator
      typingTimeoutRef.current = setTimeout(() => {
        sendTypingIndicator(false);
      }, 1000);
    }
  };

  const sendTypingIndicator = async (isTyping: boolean) => {
    // In a real implementation, this would send a WebSocket event
    // For now, we'll just simulate the behavior
    console.log('Agent is typing:', isTyping);
  };

  const filteredRequests = requests.filter(
    req => filter === 'all' || req.status === filter
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading help requests...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Help Requests</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-lg"
        >
          <option value="all">All Requests</option>
          <option value="pending">Pending</option>
          <option value="in progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {selectedRequest ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Help Request Details</h2>
              <p className="text-gray-600">User: {selectedRequest.userName || selectedRequest.userEmail}</p>
              <p className="text-gray-600">User ID: {selectedRequest.userId}</p>
            </div>
            <button
              onClick={() => setSelectedRequest(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">User Query</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700">{selectedRequest.query}</p>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Submitted on {new Date(selectedRequest.createdAt).toLocaleString('en-IN')}
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Status</h3>
            <span className={`px-3 py-1 rounded-full text-sm ${
              selectedRequest.status === 'resolved'
                ? 'bg-green-100 text-green-800'
                : selectedRequest.status === 'in progress'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-yellow-100 text-yellow-800'
            }`}>
              {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
            </span>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Chat Conversation</h3>
            <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto mb-4">
              <div className="space-y-4">
                {/* Initial user query as first message */}
                <div className="flex justify-start">
                  <div className="bg-blue-500 text-white px-4 py-2 rounded-lg max-w-xs">
                    <p>{selectedRequest.query}</p>
                    <p className="text-xs mt-1 opacity-70">
                      {new Date(selectedRequest.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                
                {/* Additional messages */}
                {(selectedRequest.messages || []).map((message) => (
                  <div 
                    key={message.id} 
                    className={`flex ${message.sender === 'agent' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`px-4 py-2 rounded-lg max-w-xs ${
                      message.sender === 'agent' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-blue-500 text-white'
                    }`}>
                      <p className="whitespace-pre-wrap">{message.text}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                
                {userTyping && (
                  <div className="flex justify-start">
                    <div className="bg-blue-500 text-white px-4 py-2 rounded-lg">
                      <p>User is typing...</p>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>
            
            <div className="flex space-x-2">
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your response..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={2}
              />
              <button
                onClick={sendMessage}
                disabled={!response.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="ri-send-plane-line"></i>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => updateRequestStatus(selectedRequest._id, 'in progress')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Mark as In Progress
            </button>
            <button
              onClick={() => updateRequestStatus(selectedRequest._id, 'resolved', response)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              disabled={!response.trim()}
            >
              Resolve & Send Response
            </button>
            <button
              onClick={() => updateRequestStatus(selectedRequest._id, 'pending')}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
            >
              Mark as Pending
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-questionnaire-line text-6xl text-gray-300 mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No help requests</h3>
              <p className="text-gray-600">There are no help requests matching your filter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Query</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRequests.map((request) => (
                    <tr key={request._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {request.userName || 'Unknown User'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {request.userEmail}
                        </div>
                        <div className="text-xs text-gray-400">
                          ID: {request.userId}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {request.query}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          request.status === 'resolved'
                            ? 'bg-green-100 text-green-800'
                            : request.status === 'in progress'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {request.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(request.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSelectedRequest(request)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Open Chat
                        </button>
                        <DeleteButton 
                          itemId={request._id}
                          itemType="help request"
                          onDeleteSuccess={() => setRequests(prev => prev.filter(req => req._id !== request._id))}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}