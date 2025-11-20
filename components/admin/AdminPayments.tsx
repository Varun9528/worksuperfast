'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import PaymentChat from '@/components/PaymentChat';
import PaymentApprovalModal from '@/components/admin/PaymentApprovalModal';
import DeleteButton from '@/components/admin/DeleteButton';

interface Payment {
  _id: string
  transactionId: string
  date: string
  paymentMethod: string
  jobTitle: string
  jobId?: string
  employer: string
  contractor: string
  amount: number
  platformFee?: number
  netAmount?: number
  status: 'pending' | 'completed' | 'failed' | string
  // Enriched fields
  jobOwnerName?: string
  jobOwnerEmail?: string
  jobOwnerPhone?: string
  contractorName?: string
  contractorEmail?: string
  contractorPhone?: string
  jobOwnerId?: string
  createdAt?: string
  // Commission fields
  commission?: number
  contractorPayout?: number
}

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all')
  const [loading, setLoading] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedPaymentForApproval, setSelectedPaymentForApproval] = useState<Payment | null>(null);

  useEffect(() => {
    async function fetchPayments() {
      setLoading(true)
      try {
        const res = await fetch('/api/transactions')
        if (!res.ok) {
          console.error('Response not OK:', res.status)
          return
        }
        const data = await res.json()
        console.log('Fetched payments data:', data) // Debug log
        setPayments(data)
      } catch (error) {
        console.error('Failed to fetch payments:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchPayments()
  }, [])

  const handleStatusChange = async (_id: string, newStatus: 'pending' | 'completed' | 'failed') => {
    console.log('Handling status change for transaction:', _id, 'to status:', newStatus); // Debug log
    try {
      let res;
      let paymentMethod: string | null = null;
      
      // If completing payment, show payment method input
      if (newStatus === 'completed') {
        const promptResult = prompt('Enter payment method details (e.g., Bank details, UPI ID, QR code info):');
        if (promptResult === null) {
          // User cancelled
          return;
        }
        paymentMethod = promptResult;
        
        res = await fetch(`/api/transactions/${_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus, paymentMethod }),
        });
      } else {
        res = await fetch(`/api/transactions/${_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
      }

      if (res.ok) {
        console.log('Status updated successfully for transaction:', _id); // Debug log
        // Update frontend state accordingly
        setPayments(prev => prev.map(p => (p._id === _id ? { ...p, status: newStatus } : p)))
        alert('Status updated successfully')
        
        // Send notification to contractor and job owner for all status changes
        const payment = payments.find(p => p._id === _id)
        if (payment) {
          console.log('Sending notifications for payment:', payment); // Debug log
          let title: string | null = null;
          let message: string | null = null;
          let customMessage = null;
          
          if (newStatus === 'completed') {
            title = 'Payment Approved'
            message = `Your payment request of ₹${payment.amount} has been approved.`
            if (paymentMethod) {
              message += ` Payment details: ${paymentMethod}`;
            }
          } else if (newStatus === 'failed') {
            title = 'Payment Rejected'
            message = `Your payment request of ₹${payment.amount} has been rejected. Please contact support for more information.`
          } else if (newStatus === 'pending') {
            title = 'Payment Retried'
            message = `Your payment request of ₹${payment.amount} has been set back to pending status.`
          }
          
          if (title && message) {
            // Create notification for contractor
            await fetch('/api/notifications', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: payment.contractor,
                title,
                message,
                type: 'payment_status',
                isRead: false,
                createdAt: new Date().toISOString(),
              }),
            })
            
            // Create notification for job owner
            if (payment.jobOwnerId && payment.jobOwnerId !== 'N/A') {
              await fetch('/api/notifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  userId: payment.jobOwnerId,
                  title: `Payment for "${payment.jobTitle || 'Untitled Job'}" ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
                  message: `The payment request for your job "${payment.jobTitle || 'Untitled Job'}" has been ${newStatus}. Amount: ₹${payment.amount}`,
                  type: 'payment_status_owner',
                  isRead: false,
                  createdAt: new Date().toISOString(),
                }),
              })
            }
          }
        }
      } else {
        const errorData = await res.json()
        alert('Status update failed: ' + errorData.message)
      }
    } catch (error) {
      alert('Error updating status ❌')
      console.error(error)
    }
  }

  const handlePaymentApproval = async (paymentId: string, approvalData: { 
    status: string; 
    adminMessage?: string; 
    paymentMethod?: string;
    paymentProof?: {
      fileUrl: string;
      fileName: string;
      fileType: string;
    }
  }) => {
    try {
      // Update transaction with approval data
      const res = await fetch(`/api/transactions/${paymentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(approvalData),
      });

      if (res.ok) {
        // Update frontend state
        setPayments(prev => prev.map(p => 
          p._id === paymentId ? { ...p, status: approvalData.status } : p
        ));
        
        // Send notification to contractor
        const payment = payments.find(p => p._id === paymentId);
        if (payment) {
          let title = '';
          let message = '';
          
          if (approvalData.status === 'completed') {
            title = 'Payment Approved';
            message = `Your payment request of ₹${payment.amount} has been approved.`;
            if (approvalData.paymentMethod) {
              message += ` Payment details: ${approvalData.paymentMethod}`;
            }
            if (approvalData.adminMessage) {
              message += ` Message from admin: ${approvalData.adminMessage}`;
            }
          } else if (approvalData.status === 'failed') {
            title = 'Payment Rejected';
            message = `Your payment request of ₹${payment.amount} has been rejected.`;
            if (approvalData.adminMessage) {
              message += ` Reason: ${approvalData.adminMessage}`;
            }
          }
          
          // Create notification for contractor
          await fetch('/api/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: payment.contractor,
              title,
              message,
              type: 'payment_status',
              isRead: false,
              createdAt: new Date().toISOString(),
            }),
          });
          
          // Create notification for job owner
          if (payment.jobOwnerId && payment.jobOwnerId !== 'N/A') {
            await fetch('/api/notifications', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: payment.jobOwnerId,
                title: `Payment for "${payment.jobTitle || 'Untitled Job'}" ${approvalData.status.charAt(0).toUpperCase() + approvalData.status.slice(1)}`,
                message: `The payment request for your job "${payment.jobTitle || 'Untitled Job'}" has been ${approvalData.status}. Amount: ₹${payment.amount}`,
                type: 'payment_status_owner',
                isRead: false,
                createdAt: new Date().toISOString(),
              }),
            });
          }
          
          // If there's an admin message, save it as a payment message
          if (approvalData.adminMessage) {
            await fetch('/api/transactions/messages', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                transactionId: paymentId,
                sender: 'admin',
                senderId: 'admin',
                message: approvalData.adminMessage,
                createdAt: new Date().toISOString(),
                isRead: false
              }),
            });
          }
          
          // If there's a payment proof, save it as a payment message with file
          if (approvalData.paymentProof) {
            await fetch('/api/transactions/messages', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                transactionId: paymentId,
                sender: 'admin',
                senderId: 'admin',
                message: 'Payment proof attached',
                fileUrl: approvalData.paymentProof.fileUrl,
                fileName: approvalData.paymentProof.fileName,
                fileType: approvalData.paymentProof.fileType,
                createdAt: new Date().toISOString(),
                isRead: false
              }),
            });
          }
        }
        
        alert('Payment status updated successfully');
      } else {
        const errorData = await res.json();
        alert('Status update failed: ' + errorData.message);
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Error updating payment status');
    }
  };

  const filteredPayments = payments.filter(
    p => filter === 'all' || p.status === filter
  )

  const totalRevenue = payments.reduce((sum, p) => sum + (p.commission || 0), 0)
  const pendingPayments = payments.filter(p => p.status === 'pending').length
  const completedPayments = payments.filter(p => p.status === 'completed').length

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Payments Management</h1>
        <select
          value={filter}
          onChange={e => setFilter(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-lg"
        >
          <option value="all">All Payments</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <SummaryCard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          icon="ri-money-dollar-circle-line"
          color="green"
        />
        <SummaryCard
          title="Pending Payments"
          value={pendingPayments}
          icon="ri-time-line"
          color="yellow"
        />
        <SummaryCard
          title="Completed Payments"
          value={completedPayments}
          icon="ri-check-line"
          color="blue"
        />
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>
                <TH>Transaction</TH>
                <TH>Job Details</TH>
                <TH>Parties</TH>
                <TH>Amount</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && (
                <tr>
                  <TD colSpan={6} className="text-center text-gray-500 py-6">
                    Loading payments...
                  </TD>
                </tr>
              )}

              {!loading && filteredPayments.length === 0 && (
                <tr>
                  <TD colSpan={6} className="text-center text-gray-500 py-6">
                    No payments found.
                  </TD>
                </tr>
              )}

              {filteredPayments.map(p => (
                <motion.tr
                  key={p._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50"
                >
                  <TD>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{p.transactionId || p._id}</div>
                      <div className="text-sm text-gray-500">
                        {p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </div>
                      <div className="text-xs text-gray-400">{p.paymentMethod || '-'}</div>
                    </div>
                  </TD>
                  <TD>
                    <div className="text-sm font-medium text-gray-900">{p.jobTitle || '-'}</div>
                    <div className="text-xs text-gray-500">ID: {p.jobId || '-'}</div>
                  </TD>
                  <TD>
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">{p.jobOwnerName || p.employer || '-'}</div>
                      <div className="text-xs text-gray-500">{p.jobOwnerEmail || '-'}</div>
                      <div className="text-xs text-gray-500">{p.jobOwnerPhone || '-'}</div>
                    </div>
                  </TD>
                  <TD>
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">{p.contractorName || p.contractor || '-'}</div>
                      <div className="text-xs text-gray-500">{p.contractorEmail || '-'}</div>
                      <div className="text-xs text-gray-500">{p.contractorPhone || '-'}</div>
                    </div>
                  </TD>
                  <TD>
                    <div className="text-sm text-gray-900">
                      <div>Total: ₹{p.amount?.toLocaleString?.('en-IN') || '-'}</div>
                      <div className="text-xs text-gray-500">Commission (3%): ₹{p.commission ? p.commission.toLocaleString?.('en-IN') : '0'}</div>
                      <div className="text-xs text-gray-500">Net Payout: ₹{p.contractorPayout ? p.contractorPayout.toLocaleString?.('en-IN') : '0'}</div>
                    </div>
                  </TD>
                  <TD>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${p.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : p.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                    >
                      {p.status}
                    </span>
                  </TD>
                  <TD>
                    <div className="flex space-x-2">
                      {p.status === 'pending' && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedPaymentForApproval(p);
                              setShowApprovalModal(true);
                            }}
                            className="text-green-600 hover:text-green-900"
                            title="Approve Payment with Custom Message"
                          >
                            <i className="ri-check-double-line text-2xl"></i>
                          </button>
                          <button
                            onClick={() => handleStatusChange(p._id, 'failed')}
                            className="text-red-600 hover:text-red-900"
                            title="Reject Payment"
                          >
                            <i className="ri-close-line text-2xl"></i>
                          </button>
                        </>
                      )}

                      {p.status === 'failed' && (
                        <button
                          onClick={() => handleStatusChange(p._id, 'pending')}
                          className="text-blue-600 hover:text-blue-900"
                          title="Retry Payment"
                        >
                          <i className="ri-restart-line text-2xl"></i>
                        </button>
                      )}

                      <button
                        className="text-gray-600 hover:text-gray-900"
                        title="View Details"
                        onClick={() => {
                          setSelectedPayment(p);
                          setIsModalOpen(true);
                        }}
                      >
                        <i className="ri-eye-line text-2xl"></i>
                      </button>
                      <DeleteButton 
                        itemId={p._id}
                        itemType="payment"
                        onDeleteSuccess={() => setPayments(prev => prev.filter(payment => payment._id !== p._id))}
                      />
                    </div>
                  </TD>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Transaction Details Modal */}
      <TransactionDetailsModal 
        payment={selectedPayment} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
      
      {/* Payment Approval Modal */}
      <PaymentApprovalModal
        payment={selectedPaymentForApproval}
        isOpen={showApprovalModal}
        onClose={() => {
          setShowApprovalModal(false);
          setSelectedPaymentForApproval(null);
        }}
        onApprove={handlePaymentApproval}
      />
    </div>
  )
}

function SummaryCard({ title, value, icon, color }: { title: string; value: string | number; icon: string; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold text-${color}-600`}>{value}</p>
        </div>
        <div className={`w-12 h-12 bg-${color}-100 rounded-lg flex items-center justify-center`}>
          <i className={`${icon} text-xl text-${color}-600`}></i>
        </div>
      </div>
    </div>
  )
}

const TH = ({ children }: { children: React.ReactNode }) => (
  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{children}</th>
)

const TD = ({ children, colSpan, className }: { children: React.ReactNode; colSpan?: number; className?: string }) => (
  <td className={`px-6 py-4 whitespace-nowrap ${className || ''}`} colSpan={colSpan}>{children}</td>
)

// Transaction Details Modal Component
const TransactionDetailsModal = ({ payment, isOpen, onClose }: { 
  payment: Payment | null; 
  isOpen: boolean; 
  onClose: () => void 
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'chat'>('details');
  
  if (!isOpen || !payment) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Transaction Details</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>
          
          {/* Tabs */}
          <div className="flex border-b mb-6">
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'details' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('details')}
            >
              Details
            </button>
            <button
              className={`px-4 py-2 font-medium ${activeTab === 'chat' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
              onClick={() => setActiveTab('chat')}
            >
              Chat
            </button>
          </div>
          
          {activeTab === 'details' ? (
            <div className="space-y-6">
              {/* Transaction Information */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Transaction Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Transaction ID</p>
                    <p className="font-medium">{payment._id}</p>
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
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p>
                      {payment.createdAt 
                        ? new Date(payment.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) 
                        : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Payment Method</p>
                    <p>{payment.paymentMethod || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Job Information */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Job Title</p>
                    <p className="font-medium">{payment.jobTitle || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Job ID</p>
                    <p>{payment.jobId || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Total Amount</p>
                    <p className="text-xl font-bold text-green-600">
                      ₹{payment.amount?.toLocaleString?.('en-IN') || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Admin Commission (3%)</p>
                    <p className="font-medium">
                      ₹{payment.commission ? payment.commission.toLocaleString?.('en-IN') : '0'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Net Payout to Contractor</p>
                    <p className="font-medium">
                      ₹{payment.contractorPayout ? payment.contractorPayout.toLocaleString?.('en-IN') : '0'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Job Owner Details */}
              <div className="border-b pb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Owner Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{payment.jobOwnerName || payment.employer || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p>{payment.jobOwnerEmail || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p>{payment.jobOwnerPhone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">User ID</p>
                    <p className="font-mono text-sm">{payment.jobOwnerId || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Contractor Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Contractor Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{payment.contractorName || payment.contractor || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p>{payment.contractorEmail || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p>{payment.contractorPhone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">User ID</p>
                    <p className="font-mono text-sm">{payment.contractor || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-96">
              <PaymentChat 
                transactionId={payment._id} 
                userId="admin" 
                userType="admin" 
              />
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
