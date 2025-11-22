'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/FormElements';
import { FiTrendingUp, FiUsers, FiDollarSign, FiCalendar, FiMapPin } from 'react-icons/fi';

export default function AnalyticsPage() {
  const [popularEvents, setPopularEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/analytics/popular-events');
      if (res.ok) {
        const data = await res.json();
        setPopularEvents(data);
      } else {
        setError('Failed to load analytics');
      }
    } catch (err) {
      setError('Error loading analytics: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Analytics Dashboard</h1>
          <p className="text-gray-400">Event performance and insights with real-time data</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {/* Popular Events */}
        <Card className="p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <FiTrendingUp className="w-8 h-8 text-blue-500" />
            <h2 className="text-2xl font-bold text-white">Top 10 Popular Events</h2>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              <p className="text-gray-400 mt-4">Loading analytics...</p>
            </div>
          ) : popularEvents.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No event data available</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Event
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Venue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FiUsers className="w-4 h-4" />
                        Bookings
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <FiDollarSign className="w-4 h-4" />
                        Revenue
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Available Seats
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {popularEvents.map((event, index) => (
                    <tr key={event.event_id} className="hover:bg-gray-800 transition">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-2xl font-bold ${
                          index === 0 ? 'text-yellow-500' :
                          index === 1 ? 'text-gray-400' :
                          index === 2 ? 'text-orange-600' : 'text-gray-500'
                        }`}>
                          #{index + 1}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-white">{event.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <FiMapPin className="w-4 h-4 text-purple-500" />
                          {event.venue_name || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <FiCalendar className="w-4 h-4 text-blue-500" />
                          {new Date(event.event_date).toLocaleDateString('en-IN')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-green-500">
                          {event.booking_count || 0}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-blue-500">
                          ₹{parseFloat(event.revenue || 0).toLocaleString('en-IN')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-semibold ${
                          event.available_seats > 50 ? 'text-green-500' :
                          event.available_seats > 0 ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                          {event.available_seats || 0}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          event.status === 'Upcoming' ? 'bg-green-500/10 text-green-500' :
                          event.status === 'Ongoing' ? 'bg-yellow-500/10 text-yellow-500' :
                          'bg-gray-500/10 text-gray-500'
                        }`}>
                          {event.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Info Card */}
        <Card className="p-6 bg-blue-500/10 border-blue-500">
          <h3 className="text-lg font-semibold text-blue-500 mb-2">
            Real-Time Analytics
          </h3>
          <p className="text-gray-300 text-sm">
            This dashboard provides live insights with automatically calculated metrics:
          </p>
          <ul className="mt-3 space-y-2 text-gray-400 text-sm">
            <li>• Top events ranked by booking volume and customer engagement</li>
            <li>• Total revenue generated from ticket sales per event</li>
            <li>• Real-time seat availability and capacity tracking</li>
            <li>• Dynamic event status based on current date and time</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
