import { FiTrendingUp, FiDollarSign, FiCalendar, FiMapPin, FiAward } from 'react-icons/fi';
import Link from 'next/link';

async function getPremiumEvents() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/events/premium`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Failed to fetch');
    return await res.json();
  } catch (error) {
    console.error('Error:', error);
    return { events: [], overallAverage: 0, count: 0 };
  }
}

export default async function PremiumEventsPage() {
  const { events, overallAverage, count } = await getPremiumEvents();

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <FiAward className="text-yellow-400 text-4xl" />
            <h1 className="text-5xl font-bold text-white">
              Premium Events
            </h1>
          </div>
          <p className="text-xl text-gray-300 mb-6">
            Exclusive events with above-average ticket prices
          </p>
          
          {/* Info Card */}
          <div className="bg-linear-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-700/50 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <FiTrendingUp className="text-yellow-400 text-3xl mt-1 shrink-0" />
              <div>
                <h3 className="text-xl font-semibold text-yellow-400 mb-2">
                  Exclusive High-Value Events
                </h3>
                <p className="text-gray-300">
                  Discover our curated selection of premium events featuring world-class experiences, 
                  exclusive venues, and top-tier entertainment. These events offer exceptional value 
                  and unforgettable memories.
                </p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Average Event Price</p>
                  <p className="text-3xl font-bold text-white">
                    ₹{overallAverage.toFixed(2)}
                  </p>
                </div>
                <FiDollarSign className="text-blue-400 text-4xl" />
              </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Premium Events Available</p>
                  <p className="text-3xl font-bold text-white">{count}</p>
                </div>
                <FiAward className="text-yellow-400 text-4xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="text-center py-16 bg-gray-800/30 rounded-xl border border-gray-700">
            <FiAward className="text-gray-600 text-6xl mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-400 mb-2">
              No Premium Events Found
            </h3>
            <p className="text-gray-500">
              All events currently have below-average pricing
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const eventDate = new Date(event.event_date);
              const percentAboveAvg = ((parseFloat(event.avg_ticket_price) - overallAverage) / overallAverage * 100).toFixed(1);
              
              return (
                <Link 
                  key={event.event_id} 
                  href={`/events/${event.event_id}`}
                  className="group"
                >
                  <div className="bg-linear-to-br from-gray-800 to-gray-900 border border-yellow-700/30 rounded-xl overflow-hidden hover:border-yellow-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-900/20 hover:-translate-y-1">
                    {/* Premium Badge */}
                    <div className="bg-linear-to-r from-yellow-600 to-orange-600 px-4 py-2">
                      <div className="flex items-center justify-between text-white text-sm">
                        <div className="flex items-center gap-2">
                          <FiAward className="text-lg" />
                          <span className="font-semibold">PREMIUM</span>
                        </div>
                        <span className="font-bold">+{percentAboveAvg}%</span>
                      </div>
                    </div>

                    <div className="p-6">
                      {/* Event Name */}
                      <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-yellow-400 transition-colors">
                        {event.event_name}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {event.description || 'No description available'}
                      </p>

                      {/* Event Details */}
                      <div className="space-y-3 mb-4">
                        <div className="flex items-center gap-3 text-gray-300">
                          <FiCalendar className="text-blue-400 shrink-0" />
                          <span className="text-sm">
                            {eventDate.toLocaleDateString('en-US', { 
                              weekday: 'long',
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-gray-300">
                          <FiMapPin className="text-red-400 shrink-0" />
                          <span className="text-sm">
                            {event.venue_name}, {event.city}
                          </span>
                        </div>
                      </div>

                      {/* Pricing Details */}
                      <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Avg Price</p>
                            <p className="text-xl font-bold text-yellow-400">
                              ₹{parseFloat(event.avg_ticket_price).toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Price Range</p>
                            <p className="text-sm font-semibold text-gray-300">
                              ₹{parseFloat(event.min_price).toFixed(0)} - ₹{parseFloat(event.max_price).toFixed(0)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-700">
                          <p className="text-xs text-center text-gray-400">
                            {event.ticket_types} ticket {event.ticket_types > 1 ? 'types' : 'type'} available
                          </p>
                        </div>
                      </div>

                      {/* View Button */}
                      <button className="mt-4 w-full bg-linear-to-r from-yellow-600 to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-yellow-500 hover:to-orange-500 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-yellow-900/50">
                        View Event Details
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Back Button */}
        <div className="mt-12 text-center">
          <Link 
            href="/events"
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors"
          >
            ← Back to All Events
          </Link>
        </div>
      </div>
    </div>
  );
}
