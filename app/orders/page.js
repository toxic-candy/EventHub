import { auth } from '@/auth';
import { query } from '@/lib/db';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { FiCalendar, FiMapPin, FiCreditCard, FiChevronRight } from 'react-icons/fi';
import { Card } from '@/components/ui/FormElements';

async function getUserOrders(userId) {
  const orders = await query(
    `SELECT o.order_id, o.order_date, o.total_price,
            p.transaction_id, p.payment_method,
            e.name as event_name, e.event_date, e.event_time,
            v.name as venue_name, v.city,
            COUNT(ot.ticket_id) as ticket_count
     FROM orders o
     LEFT JOIN payment p ON o.order_id = p.order_id
     LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
     LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
     LEFT JOIN event e ON t.event_id = e.event_id
     LEFT JOIN venue v ON e.venue_id = v.venue_id
     WHERE o.user_id = ?
     GROUP BY o.order_id
     ORDER BY o.order_date DESC`,
    [userId]
  );

  return orders;
}

export default async function OrdersPage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const orders = await getUserOrders(session.user.id);

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Orders</h1>
          <p className="text-gray-400">View and manage your ticket bookings</p>
        </div>

        {orders.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="max-w-md mx-auto">
              <FiCalendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">No Orders Yet</h2>
              <p className="text-gray-400 mb-6">
                You haven't booked any tickets yet. Browse our events and book your first ticket!
              </p>
              <Link
                href="/events"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Browse Events
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.order_id}
                href={`/orders/${order.order_id}`}
                className="block"
              >
                <Card className="p-6 hover:border-blue-500 transition group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Order Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-semibold text-white group-hover:text-blue-500 transition">
                            {order.event_name}
                          </h3>
                          <p className="text-sm text-gray-400">Order #{order.order_id}</p>
                        </div>
                        <FiChevronRight className="text-gray-500 group-hover:text-blue-500 transition hidden md:block" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                        {/* Date */}
                        <div className="flex items-center gap-2 text-gray-300">
                          <FiCalendar className="text-blue-500 shrink-0" />
                          <div>
                            <p className="text-xs text-gray-500">Event Date</p>
                            <p className="text-sm">
                              {new Date(order.event_date).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>

                        {/* Venue */}
                        <div className="flex items-center gap-2 text-gray-300">
                          <FiMapPin className="text-blue-500 shrink-0" />
                          <div>
                            <p className="text-xs text-gray-500">Venue</p>
                            <p className="text-sm">{order.venue_name}</p>
                          </div>
                        </div>

                        {/* Payment */}
                        <div className="flex items-center gap-2 text-gray-300">
                          <FiCreditCard className="text-blue-500 shrink-0" />
                          <div>
                            <p className="text-xs text-gray-500">Payment</p>
                            <p className="text-sm">{order.payment_method}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div className="md:text-right border-t md:border-t-0 md:border-l border-gray-700 pt-4 md:pt-0 md:pl-6">
                      <div className="mb-2">
                        <p className="text-sm text-gray-400">Total Amount</p>
                        <p className="text-2xl font-bold text-blue-500">
                          ₹{parseFloat(order.total_price).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">
                          {order.ticket_count} {order.ticket_count === 1 ? 'Ticket' : 'Tickets'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Booked on {new Date(order.order_date).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
