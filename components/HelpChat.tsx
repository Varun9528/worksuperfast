'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'agent';
  timestamp: string;
}

export default function HelpChat({ 
  requestId,
  userId,
  initialQuery
}: { 
  requestId: string;
  userId: string;
  initialQuery: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load messages when component mounts
    loadMessages();
    
    // Poll for new messages every 2 seconds for better real-time experience
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [requestId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    try {
      const res = await fetch(`/api/help-requests/message?requestId=${requestId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.messages)) {
          // Sort messages by timestamp to ensure proper order
          const sortedMessages = [...data.messages].sort((a, b) => 
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          );
          
          // Update messages state only if there are new messages
          setMessages(prevMessages => {
            // If we don't have any messages yet, set all messages
            if (prevMessages.length === 0) {
              return sortedMessages;
            }
            
            // Check if there are new messages
            const prevMessageIds = new Set(prevMessages.map(m => m.id));
            const newMessages = sortedMessages.filter(m => !prevMessageIds.has(m.id));
            
            // If there are new messages, update the state
            if (newMessages.length > 0) {
              return sortedMessages;
            }
            
            // Otherwise, keep current messages but ensure order
            return prevMessages;
          });
        }
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    try {
      setLoading(true);
      
      // Add user message to UI immediately
      const userMessage: Message = {
        id: 'temp_' + Date.now().toString(),
        text: inputText,
        sender: 'user',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, userMessage]);
      setInputText('');
      
      // Send to server
      const messageData = {
        requestId,
        text: inputText,
        sender: 'user'
      };

      const res = await fetch('/api/help-requests/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData),
      });

      if (res.ok) {
        const data = await res.json();
        // Refresh all messages to ensure consistency
        loadMessages();
      } else {
        // Remove the temporary message if sending failed
        setMessages(prev => prev.filter(m => m.id !== userMessage.id));
        console.error('Failed to send message:', await res.text());
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove the temporary message if sending failed
      setMessages(prev => prev.filter(m => m.id.indexOf('temp_') !== 0));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Add clear chat function
  const clearChat = async () => {
    if (confirm('Are you sure you want to clear this chat? This will delete the conversation permanently.')) {
      try {
        const res = await fetch(`/api/help-requests/${requestId}`, {
          method: 'DELETE',
        });
        
        if (res.ok) {
          setMessages([]);
          // Reload the page to reset the chat interface
          window.location.reload();
        } else {
          alert('Failed to clear chat. Please try again.');
        }
      } catch (error) {
        console.error('Error clearing chat:', error);
        alert('Error clearing chat. Please try again.');
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 rounded-lg mb-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs md:max-w-md px-4 py-2 rounded-lg ${
                message.sender === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-green-500 text-white'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.text}</p>
              <p className="text-xs mt-1 opacity-70">
                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="flex space-x-2">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={2}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={!inputText.trim() || loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <i className="ri-loader-4-line animate-spin"></i>
          ) : (
            <i className="ri-send-plane-line"></i>
          )}
        </button>
        <button
          onClick={clearChat}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          title="Clear Chat"
        >
          <i className="ri-delete-bin-line"></i>
        </button>
      </div>
      
      <div className="mt-3 text-xs text-gray-500 text-center">
        <p>Support Chat • Connected to agent</p>
      </div>
    </div>
  );
}