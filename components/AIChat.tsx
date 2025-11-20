'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai' | 'agent';
  timestamp: Date;
}

interface User {
  id?: string;
  name?: string;
}

export default function AIChat({ 
  user = {},
  onAgentRequest 
}: { 
  user?: User;
  onAgentRequest: (query: string) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your WorkSuperFast AI Assistant. I can help you with:\n- Account management\n- Payment processes\n- Job posting and browsing\n- Contractor registration\n- Complaint filing\n- Referral system\n- Website navigation\n\nHow can I assist you today?',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [agentTyping, setAgentTyping] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Check if user wants to talk to customer care
    const lowerInput = inputText.toLowerCase();
    if (lowerInput.includes('customer care') || 
        lowerInput.includes('talk to') || 
        lowerInput.includes('agent') || 
        lowerInput.includes('human') ||
        lowerInput.includes('team') ||
        lowerInput.includes('refund') ||
        lowerInput.includes('contact number') ||
        lowerInput.includes('mail id') ||
        lowerInput.includes('phone') ||
        lowerInput.includes('representative') ||
        lowerInput.includes('support') ||
        lowerInput.includes('live chat')) {
      
      // AI acknowledgment
      setTimeout(() => {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Certainly. Please wait a moment...\\nI\'m connecting you to a support agent.',
          sender: 'ai',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      }, 500);
      
      // Show connecting animation
      setTimeout(() => {
        setConnecting(true);
      }, 1000);
      
      // Create help request after delay
      setTimeout(() => {
        setConnecting(false);
        onAgentRequest(inputText);
      }, 3000);
    } else {
      // Regular AI response
      setIsTyping(true);
      
      // Simulate AI response after a delay
      setTimeout(() => {
        generateAIResponse(inputText);
        setIsTyping(false);
      }, 1500);
    }
    
    setInputText('');
  };

  const generateAIResponse = (userInput: string) => {
    let response = '';
    const lowerInput = userInput.toLowerCase();

    // Comprehensive keyword-based responses with detailed information
    if (lowerInput.includes('money') || lowerInput.includes('payment') || lowerInput.includes('withdraw') || lowerInput.includes('balance')) {
      response = '💰 Payment Process:\\n\\n1. Complete your work as a contractor\\n2. Submit payment request through your Profile > My Payments\\n3. Admin reviews and approves payments\\n4. Funds are transferred to your registered bank account/UPI\\n\\nPayment Timeline: 2-3 business days after approval\\n\\nIf you haven\'t received your payment, please check:\\n- Payment status in Profile > My Payments\\n- Ensure your bank details are correct in Profile > Contractor Info\\n- Contact support if payment is approved but not received';
    } else if (lowerInput.includes('job') || lowerInput.includes('work') || lowerInput.includes('post') || lowerInput.includes('browse')) {
      response = '📋 Job System:\\n\\nFor Job Posters:\\n1. Go to "Post Work" from menu\\n2. Fill job details (title, description, payment)\\n3. Submit for admin approval\\n4. Once approved, contractors can apply\\n\\nFor Contractors:\\n1. Browse jobs in "Search Work" section\\n2. Apply to suitable jobs\\n3. Communicate with job posters\\n4. Complete work and request payment\\n\\nNeed help with a specific job? Let me know the job ID or title.';
    } else if (lowerInput.includes('contractor') || lowerInput.includes('register') || lowerInput.includes('approval')) {
      response = '👷 Contractor System:\\n\\n1. Go to "Add Contractor" from menu\\n2. Fill registration form with:\\n   - Personal details\\n   - Bank account/UPI information\\n   - Identity verification documents\\n3. Submit for admin approval\\n4. Once approved, you can:\\n   - Apply for jobs\\n   - Receive payments directly\\n   - Access contractor dashboard\\n\\nApproval typically takes 1-2 business days. Check status in Profile > My Contractors.';
    } else if (lowerInput.includes('complaint') || lowerInput.includes('issue') || lowerInput.includes('problem') || lowerInput.includes('help')) {
      response = '❓ Complaint System:\\n\\n1. Go to "Complaints" section\\n2. Click "Submit New Complaint"\\n3. Fill form with:\\n   - Complaint title\\n   - Detailed description\\n   - Priority level\\n   - Related job (if applicable)\\n4. Submit complaint\\n\\nOur team responds within 24 hours. Track status in "My Complaints" tab.\\n\\nWhat issue are you facing? I can help you file a specific complaint.';
    } else if (lowerInput.includes('account') || lowerInput.includes('profile') || lowerInput.includes('update') || lowerInput.includes('information')) {
      response = '👤 Account Management:\\n\\n1. Access Profile from menu or dashboard\\n2. View all sections:\\n   - Personal Information\\n   - Stats & Activity\\n   - My Complaints\\n   - My Work Posts\\n   - My Payments\\n   - My Contractors\\n\\nTo update information:\\n- Edit directly in respective sections\\n- Changes save automatically\\n- Some updates require admin approval\\n\\nNeed help updating specific information?';
    } else if (lowerInput.includes('contact') || lowerInput.includes('support') || lowerInput.includes('phone') || lowerInput.includes('email') || lowerInput.includes('address') || lowerInput.includes('hours') || lowerInput.includes('number') || lowerInput.includes('owner')) {
      // Contact Information Response
      response = '📞 Contact Information:\\n\\n🏢 Company: Mega Construction\\n\\n👨‍💼 Owners:\\n- Manish Tomar\\n- Parikshit Tomar\\n\\n📍 Address:\\n104 Krishna Bag Colony\\nIndore, Madhya Pradesh\\n\\n📱 Contact Numbers:\\n- +91 9340471489\\n- +91 7000807487\\n\\n✉️ Email:\\nmegaconstruction142@gmail.com\\n\\n🕒 Business Hours:\\nMonday - Saturday: 9:00 AM - 8:00 PM\\nSunday: 10:00 AM - 6:00 PM\\n\\n💬 For immediate assistance, you can:\\n- Use this Help Chat to connect with an agent\\n- File a complaint in the Complaints section\\n- WhatsApp Support: +91 9340471489\\n\\nWould you like me to connect you with a live agent for specific assistance?';
    } else if (lowerInput.includes('how to') || lowerInput.includes('use') || lowerInput.includes('navigate') || lowerInput.includes('guide')) {
      response = '🧭 Website Navigation Guide:\\n\\nMain Sections:\\n1. Dashboard - Overview of your activities\\n2. Search Work - Browse available jobs\\n3. Post Work - Create new job listings\\n4. Add Contractor - Register as contractor\\n5. Profile - Manage account and view history\\n6. Complaints - Report issues\\n7. About - Company information\\n8. Contact - Get help\\n\\nEach section has detailed instructions. What specific feature would you like to learn about?';
    } else if (lowerInput.includes('refund') || lowerInput.includes('dispute') || lowerInput.includes('cancel')) {
      response = '💸 Refund & Dispute Policy:\\n\\nRefund Eligibility:\\n- Work not completed as agreed\\n- Payment made in error\\n- Service not delivered\\n\\nTo Request Refund:\\n1. File a complaint with detailed reason\\n2. Include relevant job/payment details\\n3. Attach supporting documents\\n4. Our team reviews within 48 hours\\n\\nDispute Resolution:\\n- Mediation between parties\\n- Admin decision if needed\\n- Refunds processed within 5 business days\\n\\nWould you like to file a refund request?';
    } else if (lowerInput.includes('commission') || lowerInput.includes('fee') || lowerInput.includes('charge')) {
      response = '💳 Commission Structure:\\n\\nPlatform Fees:\\n- 10% commission on job payments\\n- No hidden charges\\n- Fees deducted before contractor payout\\n\\nPayment Processing:\\n- Contractors receive 90% of job value\\n- Payments processed within 2-3 business days\\n- Minimum payout: ₹500\\n\\nFor jobs under ₹555, consider combining with other work to meet minimum payout.';
    } else if (lowerInput.includes('verification') || lowerInput.includes('kyc') || lowerInput.includes('document')) {
      response = '✅ Identity Verification:\\n\\nRequired Documents:\\n- Government ID (Aadhar, PAN, Passport)\\n- Bank account details\\n- Photo holding ID\\n\\nVerification Process:\\n1. Upload documents during registration\\n2. Admin review within 1-2 business days\\n3. Status update in Profile > My Contractors\\n\\nBenefits of Verification:\\n- Higher trust rating\\n- Priority for job assignments\\n- Faster payment processing\\n\\nHaving trouble with verification? I can connect you with support.';
    } else if (lowerInput.includes('referral') || lowerInput.includes('refer') || lowerInput.includes('earn') || lowerInput.includes('reward')) {
      // Referral System Response
      response = '🎁 Referral System:\\n\\nEarn ₹100 for each successful referral!\\n\\nHow It Works:\\n1. Share your unique referral code with friends\\n2. When they register using your code:\\n   - They complete registration\\n   - They either post work OR add a contractor\\n3. You become eligible for a reward\\n4. Submit a claim through your Profile > Referral Claim\\n5. Admin reviews and approves your claim\\n6. ₹100 is credited to your account\\n\\nTo check your referrals:\\n- Go to Profile > My Referrals\\n- View registered and eligible referrals\\n\\nTo claim your reward:\\n- Go to Profile > Referral Claim\\n- Select eligible referrals\\n- Submit claim with reason\\n- Wait for admin approval\\n\\nQuestions about your referral rewards?';
    } else if (lowerInput.includes('didn\'t receive') && (lowerInput.includes('referral') || lowerInput.includes('reward'))) {
      response = 'If you haven\'t received your referral reward:\n\n1. Check your referral status:\n   - Go to Profile > My Referrals\n   - Verify the referred user completed registration\n   - Confirm they posted work or added a contractor\n\n2. Submit a claim if eligible:\n   - Go to Profile > Referral Claim\n   - Select the eligible referral\n   - Provide a reason for your claim\n   - Submit for admin approval\n\n3. If already claimed:\n   - Check claim status in Profile > Referral Claim\n   - Approval typically takes 1-2 business days\n\n4. If still having issues:\n   - I can connect you with a support agent\n   - File a complaint with details\n\nWould you like me to connect you with support for this issue?';
    } else {
      response = 'I\'m your WorkSuperFast AI Assistant with comprehensive knowledge of our platform.\n\nI can help you with:\n- 🔐 Account management\n- 💰 Payment processes & timelines\n- 📋 Job posting & browsing\n- 👷 Contractor registration & verification\n- ❓ Complaint filing & dispute resolution\n- 🎁 Referral system & rewards\n- 📞 Contact & support\n- 🧭 Website navigation\n- 💳 Commission structure\n\nPlease be more specific about what you need help with, and I\'ll provide detailed guidance.\n\nWould you like me to connect you with a human agent for personalized assistance?';
    }

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: response,
      sender: 'ai',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMessage]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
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
                  : message.sender === 'agent'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.text}</p>
              <p className="text-xs mt-1 opacity-70">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        {connecting && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">
              <p>Connecting you to a support agent...</p>
              <div className="flex space-x-1 mt-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="flex space-x-2">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={2}
          disabled={isTyping || connecting}
        />
        <button
          onClick={handleSend}
          disabled={!inputText.trim() || isTyping || connecting}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 self-end mb-2"
        >
          Send
        </button>
      </div>
    </div>
  );
}