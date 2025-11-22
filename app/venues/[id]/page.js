import { query } from '@/lib/db';
import { getEventsByVenue } from '@/lib/dbFunctions';
import { Card } from '@/components/ui/FormElements';
import { FiMapPin, FiUsers, FiCalendar, FiClock, FiTrendingUp, FiDollarSign } from 'react-icons/fi';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function VenuePage({ params }) {
  const { id: venueId } = await params;

  // Fetch venue details
  let venue;
  try {
    const venues = await query('SELECT * FROM venue WHERE venue_id = ?', [venueId]);
    venue = venues[0];
    
    if (!venue) {
      notFound();
    }
  } catch (error) {
    console.error('Error fetching venue:', error);
    notFound();
  }

  // Fetch events for this venue using the stored procedure
  let events = [];
  try {
    events = await getEventsByVenue(venueId);
  } catch (error) {
    console.error('Error fetching events:', error);
  }

  // Calculate venue statistics
  const upcomingEvents = events.filter(e => e.event_status === 'Upcoming');
  const totalRevenue = events.reduce((sum, e) => sum + parseFloat(e.total_revenue || 0), 0);
  const totalBookings = events.reduce((sum, e) => sum + parseInt(e.total_bookings || 0), 0);

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/venues" className="text-blue-400 hover:text-blue-300">
            ← Back to Venues
          </Link>
        </div>

        {/* Venue Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 mb-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-3">{venue.name}</h1>
              <div className="flex flex-wrap gap-4 text-blue-100">
                <div className="flex items-center gap-2">
                  <FiMapPin className="w-5 h-5" />
                  <span>{venue.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>•</span>
                  <span>{venue.city}, {venue.state}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiUsers className="w-5 h-5" />
                  <span>Capacity: {venue.capacity.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Venue Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiCalendar className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Events</p>
            <p className="text-3xl font-bold text-white">{events.length}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiTrendingUp className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Upcoming Events</p>
            <p className="text-3xl font-bold text-white">{upcomingEvents.length}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiUsers className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Bookings</p>
            <p className="text-3xl font-bold text-white">{totalBookings}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FiDollarSign className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-white">₹{totalRevenue.toLocaleString('en-IN')}</p>
          </Card>
        </div>

        {/* Events List */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Events at this Venue</h2>
            <span className="text-gray-400">{events.length} {events.length === 1 ? 'event' : 'events'}</span>
          </div>

          {events.length === 0 ? (
            <Card className="p-12 text-center">
              <FiCalendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Events Scheduled</h3>
              <p className="text-gray-400">There are currently no events scheduled at this venue.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <Link key={event.event_id} href={`/events/${event.event_id}`}>
                  <Card className="p-6 hover:border-blue-500 transition cursor-pointer">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-white mb-2">{event.event_name}</h3>
                            {event.description && (
                              <p className="text-gray-400 text-sm line-clamp-2 mb-3">{event.description}</p>
                            )}
                            <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                              <div className="flex items-center gap-2">
                                <FiCalendar className="w-4 h-4" />
                                <span>
                                  {new Date(event.event_date).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FiClock className="w-4 h-4" />
                                <span>
                                  {new Date(`2000-01-01T${event.event_time}`).toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FiUsers className="w-4 h-4" />
                                <span>{event.available_seats} / {venue.capacity} seats available</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3 shrink-0">
                        {/* Status Badge */}
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          event.event_status === 'Upcoming' ? 'bg-green-500/20 text-green-400' :
                          event.event_status === 'Ongoing' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {event.event_status}
                        </span>

                        {/* Event Stats */}
                        <div className="text-right">
                          <p className="text-xs text-gray-400">Bookings</p>
                          <p className="text-lg font-bold text-white">{event.total_bookings}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-gray-400">Revenue</p>
                          <p className="text-lg font-bold text-green-400">₹{parseFloat(event.total_revenue || 0).toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Info Card */}
        <Card className="p-4 bg-blue-500/10 border-blue-500">
          <div className="flex items-start gap-3">
            <FiCalendar className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-semibold text-blue-400 mb-1">Real-Time Event Data</p>
              <p>
                Event information is updated in real-time, showing current availability, bookings, and revenue statistics for all events scheduled at this venue.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
