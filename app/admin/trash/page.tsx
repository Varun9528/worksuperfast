'use client';

import { useState, useEffect } from 'react';

interface TrashItem {
  id: string;
  type: string;
  data: any;
  deletedAt: Date;
}

export default function TrashPage() {
  const [trashItems, setTrashItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrashItems();
  }, []);

  const fetchTrashItems = async () => {
    try {
      const response = await fetch('/api/admin/trash');
      const data = await response.json();
      
      if (data.success) {
        setTrashItems(data.trashItems);
      } else {
        console.error('Failed to fetch trash items:', data.message);
        setTrashItems([]);
      }
    } catch (error) {
      console.error('Failed to fetch trash items:', error);
      setTrashItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (item: TrashItem) => {
    try {
      // In a real implementation, this would restore the item to its original collection
      // and remove it from the trash collection
      const response = await fetch(`/api/admin/trash/${item.id}/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        // Remove from trash list
        setTrashItems(trashItems.filter(trashItem => trashItem.id !== item.id));
        alert('Item restored successfully');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to restore item');
      }
    } catch (error) {
      console.error('Failed to restore item:', error);
      alert('Failed to restore item');
    }
  };

  const handlePermanentDelete = async (itemId: string) => {
    const confirmed = window.confirm('Are you sure you want to permanently delete this item? This action cannot be undone.');
    if (!confirmed) return;

    try {
      // In a real implementation, this would permanently delete the item from the database
      const response = await fetch(`/api/admin/trash/${itemId}/permanent-delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        // Remove from trash list
        setTrashItems(trashItems.filter(item => item.id !== itemId));
        alert('Item permanently deleted');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to permanently delete item');
      }
    } catch (error) {
      console.error('Failed to permanently delete item:', error);
      alert('Failed to permanently delete item');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Trash</h1>
        
        {trashItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <i className="ri-delete-bin-2-line text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No items in trash</h3>
            <p className="text-gray-500">Items you delete will appear here</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Deleted At
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {trashItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {item.data.title || item.data.name || item.data.email || 'Unnamed Item'}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {item.id}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.deletedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleRestore(item)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        <i className="ri-refresh-line mr-1"></i> Restore
                      </button>
                      <button
                        onClick={() => handlePermanentDelete(item.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <i className="ri-delete-bin-line mr-1"></i> Delete Permanently
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}