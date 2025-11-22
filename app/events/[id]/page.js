import { query } from '@/lib/db';
import { formatDate, formatTime, formatCurrency } from '@/lib/utils';
import { getEventStats, getAvailableSeats, isEventSoldOut, getEventStatus } from '@/lib/dbFunctions';
import { FiCalendar, FiClock, FiMapPin, FiUser, FiUsers, FiDollarSign, FiAlertCircle } from 'react-icons/fi';
import { notFound } from 'next/navigation';
import Link from 'next/link';

async function getEvent(id) {
  try {
    const events = await query(
      `SELECT 
        e.*,
        v.name as venue_name,
        v.address,
        v.city,
        v.state,
        v.capacity
      FROM event e
      LEFT JOIN venue v ON e.venue_id = v.venue_id
      WHERE e.event_id = ?`,
      [id]
    );
    
    if (events.length === 0) return null;
    
    const event = events[0];
    
    const speakers = await query(
      `SELECT s.*
      FROM speaker s
      JOIN event_speaker es ON s.speaker_id = es.speaker_id
      WHERE es.event_id = ?`,
      [id]
    );
    
    const tickets = await query(
      `SELECT *
      FROM ticket
      WHERE event_id = ?
      ORDER BY price ASC`,
      [id]
    );
    
    // Get event statistics using stored procedures and functions
    let stats = null;
    let availableSeats = 0;
    let soldOut = false;
    let eventStatus = 'Unknown';
    
    try {
      stats = await getEventStats(id);
      availableSeats = await getAvailableSeats(id);
      soldOut = await isEventSoldOut(id);
      eventStatus = await getEventStatus(id);
    } catch (err) {
      console.log('Database functions not available yet:', err.message);
      // Fallback to basic calculations
      const bookedTickets = await query(
        `SELECT COUNT(*) as count FROM order_ticket ot 
         JOIN ticket t ON ot.ticket_id = t.ticket_id 
         WHERE t.event_id = ?`,
        [id]
      );
      availableSeats = (event.capacity || 0) - (bookedTickets[0]?.count || 0);
      soldOut = availableSeats <= 0;
      eventStatus = new Date(event.event_date) > new Date() ? 'Upcoming' : 'Completed';
    }
    
    event.speakers = speakers;
    event.tickets = tickets;
    event.stats = stats;
    event.available_seats = availableSeats;
    event.is_sold_out = soldOut;
    event.event_status = eventStatus;
    
    return event;
  } catch (error) {
    console.error('Error fetching event:', error);
    return null;
  }
}

export default async function EventDetailPage({ params }) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-black py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Event Status Banner */}
        {event.is_sold_out && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-lg p-4 mb-6 flex items-center gap-3">
            <FiAlertCircle className="w-6 h-6" />
            <span className="font-semibold">This event is SOLD OUT!</span>
          </div>
        )}

        {/* Event Statistics Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Status</p>
                <p className={`text-lg font-bold ${
                  event.event_status === 'Upcoming' ? 'text-green-500' :
                  event.event_status === 'Ongoing' ? 'text-yellow-500' : 'text-gray-500'
                }`}>
                  {event.event_status}
                </p>
              </div>
              <FiCalendar className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Available Seats</p>
                <p className="text-lg font-bold text-white">{event.available_seats}</p>
              </div>
              <FiUsers className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Capacity</p>
                <p className="text-lg font-bold text-white">{event.capacity || 'N/A'}</p>
              </div>
              <FiMapPin className="w-8 h-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Revenue</p>
                <p className="text-lg font-bold text-white">
                  {event.stats?.total_revenue ? formatCurrency(event.stats.total_revenue) : '₹0'}
                </p>
              </div>
              <FiDollarSign className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
        </div>

        {/* Event Header */}
        <div className="bg-gray-800 rounded-lg overflow-hidden mb-8">
          <div className="h-64 bg-linear-to-br from-blue-600 to-purple-700 flex items-center justify-center">
            <FiCalendar className="h-32 w-32 text-white opacity-50" />
          </div>
          
          <div className="p-8">
            <h1 className="text-4xl font-bold text-white mb-4">{event.name}</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center text-gray-300">
                <FiCalendar className="mr-3 text-blue-500" />
                <span>{formatDate(event.event_date)}</span>
              </div>
              
              <div className="flex items-center text-gray-300">
                <FiClock className="mr-3 text-blue-500" />
                <span>{formatTime(event.event_time)}</span>
              </div>
              
              {event.venue_name && (
                <>
                  <div className="flex items-center text-gray-300">
                    <FiMapPin className="mr-3 text-blue-500" />
                    <span>{event.venue_name}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-300">
                    <FiMapPin className="mr-3 text-blue-500" />
                    <span>{event.city}, {event.state}</span>
                  </div>
                </>
              )}
            </div>
            
            <div className="prose prose-invert max-w-none">
              <h2 className="text-2xl font-semibold text-white mb-3">About this event</h2>
              <p className="text-gray-300 whitespace-pre-wrap">
                {event.description || 'No description available'}
              </p>
            </div>
          </div>
        </div>

        {/* Speakers Section */}
        {event.speakers && event.speakers.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold text-white mb-6">Featured Speakers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {event.speakers.map((speaker) => (
                <div key={speaker.speaker_id} className="flex items-start space-x-4">
                  <div className="shrink-0">
                    <div className="h-16 w-16 rounded-full bg-blue-600 flex items-center justify-center">
                      <FiUser className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{speaker.name}</h3>
                    <p className="text-gray-400 text-sm">{speaker.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tickets Section */}
        {event.tickets && event.tickets.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-semibold text-white mb-6">Available Tickets</h2>
            <div className="space-y-4">
              {event.tickets.map((ticket) => (
                <div
                  key={ticket.ticket_id}
                  className="flex items-center justify-between p-4 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-white">{ticket.type}</h3>
                    {ticket.seat_number && (
                      <p className="text-sm text-gray-400">Seat: {ticket.seat_number}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-500">
                      {formatCurrency(ticket.price)}
                    </p>
                    <Link
                      href={`/booking/${ticket.ticket_id}`}
                      className="mt-2 inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
