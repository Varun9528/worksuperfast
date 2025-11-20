'use client';

import { useState, useEffect, useRef } from 'react';
import { ObjectId } from 'mongodb';
import io from 'socket.io-client';

interface Message {
  _id?: string;
  transactionId: string;
  sender: 'admin' | 'user';
  senderId: string;
  message: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  createdAt: string;
  isRead: boolean;
}

interface PaymentConversationProps {
  transactionId: string;
  userId: string;
  userType: 'admin' | 'user';
  onNewMessage?: (message: Message) => void;
}

export default function PaymentConversation({ transactionId, userId, userType, onNewMessage }: PaymentConversationProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [socket, setSocket] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io();
    setSocket(newSocket);

    // Join room for this transaction
    newSocket.emit('join_room', userId);

    // Listen for new messages
    newSocket.on('new_payment_message', (message: Message) => {
      if (message.transactionId === transactionId) {
        setMessages(prev => [...prev, message]);
        if (onNewMessage) {
          onNewMessage(message);
        }
      }
    });

    // Clean up on unmount
    return () => {
      newSocket.close();
    };
  }, [transactionId, userId, onNewMessage]);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/transactions/${transactionId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (transactionId) {
      fetchMessages();
    }
  }, [transactionId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() && !selectedFile) return;

    setSending(true);

    try {
      let fileUrl = '';
      let fileName = '';
      let fileType = '';

      // Upload file if selected
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('transactionId', transactionId);
        formData.append('sender', userType);
        formData.append('senderId', userId);

        const uploadRes = await fetch('/api/transactions/upload', {
          method: 'POST',
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          fileUrl = uploadData.fileUrl;
          fileName = selectedFile.name;
          fileType = selectedFile.type;
        } else {
          throw new Error('File upload failed');
        }
      }

      // Send message
      const messageData = {
        transactionId,
        sender: userType,
        senderId: userId,
        message: newMessage.trim(),
        fileUrl: fileUrl || undefined,
        fileName: fileName || undefined,
        fileType: fileType || undefined,
        createdAt: new Date().toISOString(),
        isRead: false
      };

      const res = await fetch('/api/transactions/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, data.message]);
        setNewMessage('');
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        
        // Notify parent component if provided
        if (onNewMessage) {
          onNewMessage(data.message);
        }
        
        // Emit to WebSocket for real-time update
        if (socket) {
          // Determine recipient based on sender type
          const recipientId = userType === 'admin' ? data.message.receiverId : 'admin';
          socket.emit('payment_message', {
            ...data.message,
            recipientId
          });
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType && fileType.includes('image')) {
      return 'ri-image-line';
    } else if (fileType && fileType.includes('pdf')) {
      return 'ri-file-pdf-line';
    } else {
      return 'ri-file-line';
    }
  };

  if (loading) {
    return <div className="p-4 text-center text-gray-500">Loading conversation...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 rounded-lg mb-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <i className="ri-chat-1-line text-3xl mb-2 block"></i>
            <p>No messages yet. Start a conversation about this payment.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex ${msg.sender === userType ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs md:max-w-md lg:max-w-lg rounded-lg px-4 py-2 ${
                  msg.sender === userType
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-200'
                }`}
              >
                {/* Display file attachment if present */}
                {msg.fileUrl && (
                  <div className="mb-2">
                    <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded">
                      <i className={`${
                        msg.fileType?.includes('image') 
                          ? 'ri-image-line text-blue-500' 
                          : msg.fileType?.includes('pdf') 
                            ? 'ri-file-pdf-line text-red-500' 
                            : 'ri-file-line text-gray-500'
                      } text-xl`}></i>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{msg.fileName}</p>
                        <p className="text-xs text-gray-500">{msg.fileType}</p>
                      </div>
                      <a 
                        href={msg.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <i className="ri-download-line"></i>
                      </a>
                    </div>
                  </div>
                )}
                
                {/* Display message text if present */}
                {msg.message && (
                  <p className="whitespace-pre-wrap">{msg.message}</p>
                )}
                
                <p className={`text-xs mt-1 ${msg.sender === userType ? 'text-blue-100' : 'text-gray-500'}`}>
                  {new Date(msg.createdAt).toLocaleString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* File preview for selected file */}
      {selectedFile && (
        <div className="mb-2 p-2 bg-gray-100 rounded flex items-center justify-between">
          <div className="flex items-center">
            <i className="ri-file-line mr-2"></i>
            <span className="text-sm truncate max-w-xs">{selectedFile.name}</span>
          </div>
          <button 
            onClick={() => {
              setSelectedFile(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = '';
              }
            }}
            className="text-red-500 hover:text-red-700"
          >
            <i className="ri-close-line"></i>
          </button>
        </div>
      )}
      
      <div className="flex space-x-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*,application/pdf,application/xml,.xml"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 bg-gray-200 rounded-full hover:bg-gray-300"
          title="Attach file"
        >
          <i className="ri-attachment-line"></i>
        </button>
        <textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={2}
        />
        <button
          onClick={handleSendMessage}
          disabled={sending || (!newMessage.trim() && !selectedFile)}
          className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50"
          title="Send message"
        >
          <i className="ri-send-plane-line"></i>
        </button>
      </div>
    </div>
  );
}
