'use client';

import { useState } from 'react';

interface PaymentApprovalModalProps {
  payment: any;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (paymentId: string, approvalData: { 
    status: string; 
    adminMessage?: string; 
    paymentMethod?: string;
    paymentProof?: {
      fileUrl: string;
      fileName: string;
      fileType: string;
    }
  }) => void;
}

export default function PaymentApprovalModal({ 
  payment, 
  isOpen, 
  onClose, 
  onApprove 
}: PaymentApprovalModalProps) {
  const [approvalMessage, setApprovalMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedProof, setUploadedProof] = useState<{
    fileUrl: string;
    fileName: string;
    fileType: string;
  } | null>(null);

  if (!isOpen || !payment) return null;

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    try {
      // In a real implementation, you would upload the file to your server
      // For now, we'll simulate the upload and create a URL
      const fileUrl = URL.createObjectURL(file);
      setUploadedProof({
        fileUrl,
        fileName: file.name,
        fileType: file.type
      });
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleApprove = () => {
    if (!paymentMethod.trim()) {
      alert('Please enter payment method details');
      return;
    }

    onApprove(payment._id, {
      status: 'completed',
      adminMessage: approvalMessage.trim() || undefined,
      paymentMethod: paymentMethod.trim(),
      paymentProof: uploadedProof || undefined
    });

    // Reset form
    setApprovalMessage('');
    setPaymentMethod('');
    setPaymentProof(null);
    setUploadedProof(null);
    onClose();
  };

  const handleReject = () => {
    const reason = prompt('Enter rejection reason:');
    if (reason !== null) {
      onApprove(payment._id, {
        status: 'failed',
        adminMessage: reason.trim() || 'Payment request rejected'
      });
      
      // Reset form
      setApprovalMessage('');
      setPaymentMethod('');
      setPaymentProof(null);
      setUploadedProof(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Approve Payment</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>
          
          <div className="space-y-6">
            {/* Payment Details */}
            <div className="border-b pb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Amount</p>
                  <p className="text-xl font-bold text-green-600">
                    ₹{payment.amount?.toLocaleString?.('en-IN') || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Job</p>
                  <p className="font-medium">{payment.jobTitle || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Contractor</p>
                  <p>{payment.contractorName || payment.contractor || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    payment.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : payment.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                  }`}>
                    {payment.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Approval Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Approval Message
              </label>
              <textarea
                value={approvalMessage}
                onChange={(e) => setApprovalMessage(e.target.value)}
                placeholder="Enter a custom message to send to the contractor (optional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
              <p className="mt-1 text-sm text-gray-500">
                This message will be sent to the contractor and appear in the payment conversation.
              </p>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method Details *
              </label>
              <textarea
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                placeholder="Enter payment method details (e.g., Bank details, UPI ID, QR code info)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                required
              />
            </div>

            {/* Payment Proof Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Proof (Optional)
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  {uploadedProof ? (
                    <div className="flex items-center justify-center">
                      <div className="flex flex-col items-center">
                        <i className={`text-3xl ${
                          uploadedProof.fileType.includes('image') 
                            ? 'ri-image-line text-blue-500' 
                            : uploadedProof.fileType.includes('pdf') 
                              ? 'ri-file-pdf-line text-red-500' 
                              : 'ri-file-line text-gray-500'
                        }`}></i>
                        <p className="mt-2 text-sm text-gray-900">{uploadedProof.fileName}</p>
                        <button
                          type="button"
                          className="mt-2 text-sm text-red-600 hover:text-red-800"
                          onClick={() => setUploadedProof(null)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <i className="ri-upload-cloud-2-line text-3xl text-gray-400 mx-auto"></i>
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                          <span>Upload a file</span>
                          <input 
                            type="file" 
                            className="sr-only" 
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setPaymentProof(e.target.files[0]);
                                handleFileUpload(e.target.files[0]);
                              }
                            }}
                            accept="image/*,application/pdf,application/xml,.xml"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, GIF, PDF, XML up to 10MB
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Reject Payment
              </button>
              <button
                onClick={handleApprove}
                disabled={!paymentMethod.trim() || isUploading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isUploading ? 'Uploading...' : 'Approve Payment'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}