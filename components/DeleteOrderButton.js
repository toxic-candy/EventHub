'use client';

import { useState } from 'react';
import { FiTrash2, FiAlertTriangle } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

export default function DeleteOrderButton({ orderId, orderDetails }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${orderDetails}? This action cannot be undone and will remove all associated tickets.`)) {
      setShowConfirm(false);
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete order');
      }

      // Refresh the page to show updated list
      router.refresh();
      alert('Order deleted successfully!');
    } catch (error) {
      console.error('Error deleting order:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
      title="Delete order"
    >
      {isDeleting ? (
        <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      ) : (
        <FiTrash2 className="w-5 h-5" />
      )}
    </button>
  );
}
