'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSession } from "next-auth/react";
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import dynamic from 'next/dynamic';
const MapSelector = dynamic(() => import('@/components/MapSelectorWrapper'), {
  ssr: false,
});

// Define types for our user data
interface Location {
  lat: number;
  lng: number;
  address?: string;
}

// Extend the NextAuth session user type to include id
interface CustomSessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface CustomSession {
  user?: CustomSessionUser;
  expires: string;
}

export default function PostWork() {
  const { data: session, status } = useSession() as { data: CustomSession | null; status: string };
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    payment: '',
    paymentType: 'fixed',
    state: '',
    city: '',
    pincode: '',
    location: null as Location | null,
    name: '',
    phone: '',
    email: '',
    photo: null as File | null,
    postedBy: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [locationMsg, setLocationMsg] = useState('');
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    // Check authentication status
    const checkAuth = () => {
      // First check NextAuth session
      if (status === "authenticated" && session?.user) {
        setFormData(prev => ({
          ...prev,
          postedBy: session.user?.id || '',
          name: session.user?.name || '',
          email: session.user?.email || '',
        }));
        setAuthChecked(true);
        return;
      }
      
      // Fallback to localStorage
      const userId = localStorage.getItem('userId');
      const authToken = localStorage.getItem('authToken');
      
      if (userId && authToken) {
        setFormData(prev => ({
          ...prev,
          postedBy: userId,
        }));
        
        // Also get user data to prefill name, email, phone if available
        const userJSON = localStorage.getItem('user');
        const userEmail = localStorage.getItem('userEmail');
        
        if (userJSON) {
          try {
            const user = JSON.parse(userJSON);
            setFormData(prev => ({
              ...prev,
              name: user.name || '',
              email: user.email || userEmail || '',
            }));
          } catch (e) {
            console.error('Error parsing user data:', e);
            // Fallback to email from localStorage
            setFormData(prev => ({
              ...prev,
              email: userEmail || '',
            }));
          }
        } else if (userEmail) {
          setFormData(prev => ({
            ...prev,
            email: userEmail,
          }));
        }
        setAuthChecked(true);
        return;
      }
      
      // If no auth found, set authChecked to true to show the login message
      setAuthChecked(true);
    };

    // Run auth check
    checkAuth();
  }, [session, status]);

  const categories = [
    'Information Technology', 'Construction', 'Electrical', 'Plumbing',
    'Carpentry', 'Painting', 'Cleaning', 'Gardening'
  ];

  const states = [
    'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, photo: file }));
    }
  };

  const handleLocationSelect = (location: Location) => {
    setFormData((prev) => ({ ...prev, location }));
    const locText = location.address
      ? `📍 ${location.address}`
      : `📍 Location set: lat ${location.lat.toFixed(4)}, lng ${location.lng.toFixed(4)}`;
    setLocationMsg(locText);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    // Validate required fields
    if (!formData.location) {
      setSubmitMessage('❌ Please select a location for your work.');
      setIsSubmitting(false);
      return;
    }

    // Check for user ID
    let userId = formData.postedBy;
    if (!userId && status === "authenticated" && session?.user) {
      userId = session.user.id || '';
    }
    if (!userId) {
      userId = localStorage.getItem('userId') || '';
    }
    
    if (!userId) {
      setSubmitMessage('❌ User ID not found. Please login again.');
      setIsSubmitting(false);
      return;
    }

    // Update postedBy in formData
    const updatedFormData = { ...formData, postedBy: userId };

    const data = new FormData();
    
    // Handle string fields
    Object.entries(updatedFormData).forEach(([key, value]) => {
      if (typeof value === 'string') {
        data.append(key, value);
      }
    });
    
    // Handle location separately
    if (updatedFormData.location) {
      data.append('location', JSON.stringify(updatedFormData.location));
    }
    
    // Handle photo separately
    if (updatedFormData.photo) {
      data.append('photo', updatedFormData.photo);
    }

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        body: data
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || 'Something went wrong');
      }

      setSubmitMessage('✅ Work posted successfully!');
      setFormData({
        title: '', description: '', category: '', payment: '', paymentType: 'fixed',
        state: '', city: '', pincode: '', location: null, name: '', phone: '',
        email: '', photo: null, postedBy: userId
      });
      setLocationMsg('');
    } catch (error: any) {
      setSubmitMessage('❌ ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // If still checking authentication, show loading
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show a message
  const isAuthenticated = (status === "authenticated" && session?.user) || 
                          (localStorage.getItem('userId') && localStorage.getItem('authToken'));
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h1>
          <p className="text-gray-600 mb-8">Please login to post work.</p>
          <a 
            href="/login" 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-block"
          >
            Go to Login
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Post Work</h1>
            <p className="text-xl text-gray-600">
              Share your work requirements and connect with skilled professionals
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-xl shadow-lg p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Work Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    placeholder="Enter work title"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    placeholder="Describe your work..."
                    maxLength={500}
                    required
                  />
                  <p className="text-sm text-gray-500 mt-1">{formData.description.length}/500 characters</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment</label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-4">
                      <label>
                        <input
                          type="radio"
                          name="paymentType"
                          value="fixed"
                          checked={formData.paymentType === 'fixed'}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        Fixed
                      </label>
                      <label>
                        <input
                          type="radio"
                          name="paymentType"
                          value="visit"
                          checked={formData.paymentType === 'visit'}
                          onChange={handleInputChange}
                          className="mr-2"
                        />
                        Visit to Decide
                      </label>
                    </div>
                    {formData.paymentType === 'fixed' && (
                      <input
                        type="number"
                        name="payment"
                        value={formData.payment}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                        placeholder="Enter amount in ₹"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    required
                  >
                    <option value="">Select State</option>
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pincode *</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    pattern="[0-9]{6}"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Work Location *</label>
                  <div className="border border-gray-300 rounded-lg p-4">
                    <MapSelector 
                      onLocationSelect={handleLocationSelect} 
                      state={formData.state}
                      city={formData.city}
                      pincode={formData.pincode}
                    />
                    {locationMsg && <p className="text-sm text-green-600 mt-2">{locationMsg}</p>}
                    {!locationMsg && (
                      <p className="text-sm text-gray-500 mt-2">
                        Please use the map above to select the exact location where the work needs to be done.
                      </p>
                    )}
                  </div>
                </div>

                {/* Hidden input for postedBy */}
                <input type="hidden" name="postedBy" value={formData.postedBy} />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    pattern="[0-9]{10}"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Upload Photo (Optional)</label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {submitMessage && (
                <div className={`p-4 rounded-lg text-center font-medium ${submitMessage.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}>
                  {submitMessage}
                </div>
              )}

              <div className="flex justify-center mt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Post Work'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>
      <Footer />
    </div>
  );
}