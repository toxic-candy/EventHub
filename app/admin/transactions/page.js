import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import Link from 'next/link';
import { Card } from '@/components/ui/FormElements';
import { FiTrash2, FiUser, FiCalendar, FiDollarSign, FiPackage } from 'react-icons/fi';
import DeleteOrderButton from '@/components/DeleteOrderButton';

export default async function AdminTransactionsPage() {
  const session = await auth();

  if (!session || session.user?.role !== 'Admin') {
    redirect('/');
  }

  // Fetch all orders with user and event details
  let orders = [];
  try {
    orders = await query(`
      SELECT 
        o.order_id,
        o.order_date,
        o.total_price,
        u.user_id,
        u.name as user_name,
        u.email as user_email,
        COUNT(DISTINCT ot.ticket_id) as ticket_count,
        GROUP_CONCAT(DISTINCT e.name SEPARATOR ', ') as event_names
      FROM orders o
      JOIN users u ON o.user_id = u.user_id
      LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
      LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
      LEFT JOIN event e ON t.event_id = e.event_id
      GROUP BY o.order_id
      ORDER BY o.order_date DESC
    `);
  } catch (error) {
    console.error('Error fetching orders:', error);
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Manage Transactions</h1>
              <p className="text-gray-400">View and delete user orders</p>
            </div>
            <Link
              href="/admin"
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              ← Back to Admin
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiPackage className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Orders</p>
            <p className="text-3xl font-bold text-white">{orders.length}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiDollarSign className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-white">
              ₹{orders.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0).toLocaleString('en-IN')}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiUser className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Unique Customers</p>
            <p className="text-3xl font-bold text-white">
              {new Set(orders.map(o => o.user_id)).size}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiCalendar className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Avg Order Value</p>
            <p className="text-3xl font-bold text-white">
              ₹{orders.length > 0 
                ? (orders.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0) / orders.length).toLocaleString('en-IN', { maximumFractionDigits: 0 })
                : 0
              }
            </p>
          </Card>
        </div>

        {/* Orders Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Events
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Tickets
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-400">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.order_id} className="hover:bg-gray-800/50 transition">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-white font-semibold">#{order.order_id}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-medium">{order.user_name}</p>
                          <p className="text-gray-400 text-sm">{order.user_email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-300 text-sm line-clamp-2" title={order.event_names}>
                          {order.event_names || 'N/A'}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-white">{order.ticket_count}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-green-400 font-semibold">
                          ₹{parseFloat(order.total_price).toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-gray-400 text-sm">
                          {new Date(order.order_date).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DeleteOrderButton 
                          orderId={order.order_id}
                          orderDetails={`Order #${order.order_id} - ${order.user_name}`}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Warning Notice */}
        <Card className="p-4 mt-6 bg-red-500/10 border-red-500">
          <div className="flex items-start gap-3">
            <FiTrash2 className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-semibold text-red-400 mb-1">⚠️ Warning: Permanent Deletion</p>
              <p>
                Deleting a transaction will permanently remove the order and all associated ticket bookings. 
                This action cannot be undone. The customer will lose access to their tickets.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
