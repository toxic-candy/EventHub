import Link from 'next/link';
import { FiCalendar, FiUsers, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import EventCard from '@/components/EventCard';
import { query } from '@/lib/db';

async function getFeaturedEvents() {
  try {
    const events = await query(
      `SELECT 
        e.*,
        v.name as venue_name,
        v.city,
        MIN(t.price) as min_price
      FROM event e
      LEFT JOIN venue v ON e.venue_id = v.venue_id
      LEFT JOIN ticket t ON e.event_id = t.event_id
      WHERE e.event_date >= CURDATE()
      GROUP BY e.event_id
      ORDER BY e.event_date ASC
      LIMIT 6`
    );
    return events;
  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
}

export default async function Home() {
  const featuredEvents = await getFeaturedEvents();

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-linear-to-br from-gray-900 via-blue-900 to-gray-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Discover Amazing Events
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Find and book tickets to concerts, conferences, workshops, and more.
              Your next unforgettable experience is just a click away.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/events"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-md text-lg font-semibold inline-flex items-center justify-center"
              >
                Browse Events
                <FiArrowRight className="ml-2" />
              </Link>
              <Link
                href="/events/premium"
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-8 py-3 rounded-md text-lg font-semibold inline-flex items-center justify-center"
              >
                Premium Events
                <FiTrendingUp className="ml-2" />
              </Link>
              <Link
                href="/register"
                className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-md text-lg font-semibold"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCalendar className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Wide Selection</h3>
              <p className="text-gray-400">
                Choose from thousands of events across multiple categories
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiUsers className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Easy Booking</h3>
              <p className="text-gray-400">
                Simple and secure ticket booking process in just a few clicks
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiTrendingUp className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Best Prices</h3>
              <p className="text-gray-400">
                Competitive pricing with exclusive deals and early bird offers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="py-16 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-white">Upcoming Events</h2>
            <Link
              href="/events"
              className="text-blue-500 hover:text-blue-400 font-medium inline-flex items-center"
            >
              View All
              <FiArrowRight className="ml-2" />
            </Link>
          </div>
          
          {featuredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEvents.map((event) => (
                <EventCard key={event.event_id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <p>No upcoming events at the moment. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-linear-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Experience Something Amazing?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of happy customers who trust EventHub for their event needs
          </p>
          <Link
            href="/register"
            className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-md text-lg font-semibold inline-block"
          >
            Get Started Today
          </Link>
        </div>
      </section>
    </div>
  );
}
