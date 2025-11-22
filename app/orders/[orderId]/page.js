import { auth } from '@/auth';
import { query } from '@/lib/db';
import { redirect } from 'next/navigation';
import { FiCheckCircle, FiCalendar, FiMapPin, FiCreditCard, FiDownload } from 'react-icons/fi';
import { Card } from '@/components/ui/FormElements';
import Link from 'next/link';

async function getOrderDetails(orderId, userId) {
  const orders = await query(
    `SELECT o.*, p.transaction_id, p.payment_method, p.payment_date,
            e.name as event_name, e.description, e.event_date, e.event_time,
            v.name as venue_name, v.address, v.city, v.state,
            COUNT(ot.ticket_id) as ticket_count
     FROM orders o
     LEFT JOIN payment p ON o.order_id = p.order_id
     LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
     LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
     LEFT JOIN event e ON t.event_id = e.event_id
     LEFT JOIN venue v ON e.venue_id = v.venue_id
     WHERE o.order_id = ? AND o.user_id = ?
     GROUP BY o.order_id`,
    [orderId, userId]
  );

  if (orders.length === 0) {
    return null;
  }

  // Get ticket details
  const tickets = await query(
    `SELECT t.type, t.price, t.seat_number
     FROM order_ticket ot
     JOIN ticket t ON ot.ticket_id = t.ticket_id
     WHERE ot.order_id = ?`,
    [orderId]
  );

  return { ...orders[0], tickets };
}

export default async function OrderConfirmationPage({ params, searchParams }) {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  const { orderId } = await params;
  const resolvedSearchParams = await searchParams;
  const order = await getOrderDetails(orderId, session.user.id);

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Order Not Found</h1>
          <p className="text-gray-300 mb-6">This order doesn't exist or you don't have access to it.</p>
          <Link href="/events" className="text-blue-500 hover:underline">
            Browse Events
          </Link>
        </Card>
      </div>
    );
  }

  const isNewOrder = resolvedSearchParams.success === 'true';

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Success Header */}
        {isNewOrder && (
          <div className="bg-green-500/10 border-2 border-green-500 rounded-lg p-8 mb-8 text-center">
            <FiCheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h1>
            <p className="text-gray-300">
              Your tickets have been successfully booked. A confirmation email has been sent to your inbox.
            </p>
          </div>
        )}

        {/* Order Details */}
        <Card className="p-8 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Order Details</h2>
              <p className="text-gray-400">Order ID: #{order.order_id}</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <FiDownload />
              Download Tickets
            </button>
          </div>

          {/* Event Information */}
          <div className="mb-6 pb-6 border-b border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">{order.event_name}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-300">
              <div className="flex items-start gap-3">
                <FiCalendar className="text-blue-500 mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Date & Time</p>
                  <p>
                    {new Date(order.event_date).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                  <p>{order.event_time}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FiMapPin className="text-blue-500 mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-white">Venue</p>
                  <p>{order.venue_name}</p>
                  <p className="text-sm">{order.address}</p>
                  <p className="text-sm">{order.city}, {order.state}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tickets */}
          <div className="mb-6 pb-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Tickets ({order.ticket_count})</h3>
            <div className="space-y-2">
              {order.tickets.map((ticket, index) => (
                <div key={index} className="flex justify-between items-center bg-gray-800 p-4 rounded-lg">
                  <div>
                    <p className="text-white font-semibold">{ticket.type}</p>
                    {ticket.seat_number && (
                      <p className="text-sm text-gray-400">Seat: {ticket.seat_number}</p>
                    )}
                  </div>
                  <p className="text-white font-semibold">₹{parseFloat(ticket.price).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Information */}
          <div className="mb-6 pb-6 border-b border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <FiCreditCard className="text-blue-500" />
              Payment Information
            </h3>
            <div className="space-y-2 text-gray-300">
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="text-white font-semibold">{order.payment_method}</span>
              </div>
              <div className="flex justify-between">
                <span>Transaction ID:</span>
                <span className="text-white font-mono text-sm">{order.transaction_id}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Date:</span>
                <span className="text-white">
                  {new Date(order.payment_date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="flex justify-between items-center text-xl">
            <span className="text-white font-semibold">Total Paid:</span>
            <span className="text-blue-500 font-bold">₹{parseFloat(order.total_price).toFixed(2)}</span>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/events"
            className="flex-1 text-center px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition"
          >
            Browse More Events
          </Link>
          <Link
            href="/orders"
            className="flex-1 text-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            View All Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
