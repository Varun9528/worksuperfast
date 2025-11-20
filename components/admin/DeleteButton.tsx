'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';

interface DeleteButtonProps {
  itemId: string;
  itemType: string;
  onDeleteSuccess: () => void;
}

export default function DeleteButton({ itemId, itemType, onDeleteSuccess }: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    // Show confirmation dialog
    const confirmed = window.confirm(`Are you sure you want to delete this ${itemType}? This action will move the item to trash.`);
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      // First, try to get the actual item data by calling the specific DELETE endpoint
      // This will move the item to trash and return the item data
      let itemData = null;
      let endpoint = '';
      
      // Determine the correct API endpoint based on item type
      switch (itemType) {
        case 'job':
          endpoint = `/api/admin/jobs/${itemId}`;
          break;
        case 'contractor':
          endpoint = `/api/admin/contractors/${itemId}`;
          break;
        case 'complaint':
          endpoint = `/api/admin/complaints/${itemId}`;
          break;
        case 'contact':
          endpoint = `/api/admin/contact/${itemId}`;
          break;
        case 'payment':
          endpoint = `/api/admin/payments/${itemId}`;
          break;
        case 'referral':
          endpoint = `/api/admin/referrals/${itemId}`;
          break;
        case 'help request':
          endpoint = `/api/admin/help-requests/${itemId}`;
          break;
        default:
          throw new Error('Invalid item type');
      }

      const response = await fetch(endpoint, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Item moved to trash successfully.');
        onDeleteSuccess();
      } else {
        let errorMessage = 'Failed to move item to trash';
        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch (parseError) {
          // If we can't parse the response, use the status text
          errorMessage = response.statusText || errorMessage;
        }
        toast.error(errorMessage);
      }
    } catch (error: any) {
      console.error('Delete error:', error);
      const errorMessage = error?.message || error?.toString() || 'Failed to move item to trash. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-red-600 hover:text-red-900 disabled:opacity-50"
      title={`Delete ${itemType}`}
    >
      <i className="ri-delete-bin-line"></i>
    </button>
  );
}