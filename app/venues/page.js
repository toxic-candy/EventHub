import { query } from '@/lib/db';
import { Card } from '@/components/ui/FormElements';
import { FiMapPin, FiUsers, FiCalendar } from 'react-icons/fi';
import Link from 'next/link';

export default async function VenuesPage() {
  let venues = [];
  
  try {
    // Fetch all venues with event counts
    venues = await query(`
      SELECT 
        v.*,
        COUNT(DISTINCT e.event_id) as event_count,
        SUM(CASE WHEN e.event_date >= CURDATE() THEN 1 ELSE 0 END) as upcoming_events
      FROM venue v
      LEFT JOIN event e ON v.venue_id = e.venue_id
      GROUP BY v.venue_id
      ORDER BY v.name ASC
    `);
  } catch (error) {
    console.error('Error fetching venues:', error);
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Event Venues</h1>
          <p className="text-gray-400 text-lg">
            Explore our venues and discover upcoming events at each location
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <FiMapPin className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-gray-400 text-sm">Total Venues</p>
                <p className="text-2xl font-bold text-white">{venues.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <FiCalendar className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-gray-400 text-sm">Total Events</p>
                <p className="text-2xl font-bold text-white">
                  {venues.reduce((sum, v) => sum + parseInt(v.event_count || 0), 0)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <FiUsers className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-gray-400 text-sm">Total Capacity</p>
                <p className="text-2xl font-bold text-white">
                  {venues.reduce((sum, v) => sum + parseInt(v.capacity || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Venues Grid */}
        {venues.length === 0 ? (
          <Card className="p-12 text-center">
            <FiMapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Venues Available</h3>
            <p className="text-gray-400">There are currently no venues in the system.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((venue) => (
              <Link key={venue.venue_id} href={`/venues/${venue.venue_id}`}>
                <Card className="p-6 h-full hover:border-blue-500 transition cursor-pointer">
                  <div className="flex flex-col h-full">
                    {/* Venue Name */}
                    <h3 className="text-xl font-semibold text-white mb-3">{venue.name}</h3>

                    {/* Location */}
                    <div className="flex items-start gap-2 mb-4">
                      <FiMapPin className="w-4 h-4 text-gray-400 shrink-0 mt-1" />
                      <div className="text-sm text-gray-400">
                        <p>{venue.address}</p>
                        <p>{venue.city}, {venue.state}</p>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-700 my-4"></div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mt-auto">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Capacity</p>
                        <div className="flex items-center gap-2">
                          <FiUsers className="w-4 h-4 text-purple-400" />
                          <p className="text-lg font-bold text-white">
                            {parseInt(venue.capacity).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400 mb-1">Events</p>
                        <div className="flex items-center gap-2">
                          <FiCalendar className="w-4 h-4 text-blue-400" />
                          <p className="text-lg font-bold text-white">{venue.event_count}</p>
                        </div>
                      </div>
                    </div>

                    {/* Upcoming Events Badge */}
                    {parseInt(venue.upcoming_events) > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-700">
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">
                          <FiCalendar className="w-3 h-3" />
                          {venue.upcoming_events} upcoming {parseInt(venue.upcoming_events) === 1 ? 'event' : 'events'}
                        </span>
                      </div>
                    )}

                    {/* View Details Link */}
                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <span className="text-blue-400 text-sm font-semibold hover:text-blue-300 transition">
                        View Events →
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Info Card */}
        <Card className="mt-8 p-4 bg-blue-500/10 border-blue-500">
          <div className="flex items-start gap-3">
            <FiMapPin className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-semibold text-blue-400 mb-1">Venue Information</p>
              <p>
                Click on any venue to see all scheduled events, booking statistics, and revenue details.
                            <p className="text-gray-400 text-sm mt-1">
              Click on any venue to see detailed event listings and real-time statistics.
            </p>
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
