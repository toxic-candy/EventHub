import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import Link from 'next/link';
import { FiCalendar, FiUsers, FiMapPin, FiDollarSign, FiTrendingUp } from 'react-icons/fi';
import { Card } from '@/components/ui/FormElements';

async function getDashboardStats() {
  const stats = await query(
    `SELECT 
      (SELECT COUNT(*) FROM event) as total_events,
      (SELECT COUNT(*) FROM users WHERE user_type = 'Customer') as total_customers,
      (SELECT COUNT(*) FROM venue) as total_venues,
      (SELECT COALESCE(SUM(total_price), 0) FROM orders) as total_revenue,
      (SELECT COUNT(*) FROM orders) as total_orders
    `
  );
  
  return stats[0];
}

async function getRecentOrders() {
  const orders = await query(
    `SELECT o.order_id, o.order_date, o.total_price,
            u.name as customer_name, u.email,
            e.name as event_name
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
     LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
     LEFT JOIN event e ON t.event_id = e.event_id
     GROUP BY o.order_id
     ORDER BY o.order_date DESC
     LIMIT 10`
  );
  
  return orders;
}

async function getUpcomingEvents() {
  const events = await query(
    `SELECT e.event_id, e.name, e.event_date, e.event_time,
            v.name as venue_name,
            COUNT(t.ticket_id) as ticket_count
     FROM event e
     LEFT JOIN venue v ON e.venue_id = v.venue_id
     LEFT JOIN ticket t ON e.event_id = t.event_id
     WHERE e.event_date >= CURDATE()
     GROUP BY e.event_id
     ORDER BY e.event_date ASC
     LIMIT 5`
  );
  
  return events;
}

export default async function AdminDashboard() {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  if (session.user.role !== 'Admin') {
    redirect('/');
  }

  const stats = await getDashboardStats();
  const recentOrders = await getRecentOrders();
  const upcomingEvents = await getUpcomingEvents();

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage your events, venues, and orders</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Events</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.total_events}</p>
              </div>
              <FiCalendar className="w-12 h-12 text-blue-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Customers</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.total_customers}</p>
              </div>
              <FiUsers className="w-12 h-12 text-green-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Venues</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.total_venues}</p>
              </div>
              <FiMapPin className="w-12 h-12 text-purple-500" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Revenue</p>
                <p className="text-3xl font-bold text-white mt-2">
                  ₹{parseFloat(stats.total_revenue).toLocaleString('en-IN')}
                </p>
              </div>
              <FiDollarSign className="w-12 h-12 text-yellow-500" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Link
              href="/admin/events/create"
              className="p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-center font-semibold transition"
            >
              Create New Event
            </Link>
            <Link
              href="/admin/events"
              className="p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-center font-semibold transition"
            >
              Manage Events
            </Link>
            <Link
              href="/admin/venues"
              className="p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-center font-semibold transition"
            >
              Manage Venues
            </Link>
            <Link
              href="/admin/speakers"
              className="p-4 bg-green-600 hover:bg-green-700 text-white rounded-lg text-center font-semibold transition"
            >
              Manage Speakers
            </Link>
            <Link
              href="/admin/analytics"
              className="p-4 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-center font-semibold transition"
            >
              View Analytics
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
            <Link
              href="/admin/transactions"
              className="p-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-center font-semibold transition"
            >
              Manage Transactions (Delete Orders)
            </Link>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Recent Orders</h2>
            {recentOrders.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No orders yet</p>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.order_id} className="p-4 bg-gray-800 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-white font-semibold">{order.customer_name}</p>
                        <p className="text-sm text-gray-400">{order.email}</p>
                      </div>
                      <p className="text-blue-500 font-bold">₹{parseFloat(order.total_price).toFixed(2)}</p>
                    </div>
                    <p className="text-sm text-gray-400">{order.event_name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(order.order_date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming Events */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Upcoming Events</h2>
            {upcomingEvents.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No upcoming events</p>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.map((event) => (
                  <div key={event.event_id} className="p-4 bg-gray-800 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white font-semibold">{event.name}</p>
                        <p className="text-sm text-gray-400">{event.venue_name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(event.event_date).toLocaleDateString('en-IN')} at {event.event_time}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-400">{event.ticket_count} tickets</p>
                        <Link
                          href={`/events/${event.event_id}`}
                          className="text-xs text-blue-500 hover:underline"
                        >
                          View →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
