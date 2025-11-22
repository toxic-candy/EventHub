'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/FormElements';
import { FiCalendar, FiMapPin, FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

export default function ManageEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    setLoading(true);
    try {
      const res = await fetch('/api/events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      } else {
        setError('Failed to fetch events');
      }
    } catch (err) {
      setError('Error loading events');
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (eventId) => {
    if (!confirm('Are you sure you want to delete this event? This will also delete all associated tickets and bookings.')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/events?id=${eventId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setEvents(events.filter(e => e.event_id !== eventId));
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete event');
      }
    } catch (err) {
      alert('Error deleting event: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Manage Events</h1>
            <p className="text-gray-400">View, edit, and delete events</p>
          </div>
          <Link
            href="/admin/events/create"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
          >
            <FiPlus className="w-5 h-5" />
            Create Event
          </Link>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="text-gray-400 mt-4">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <Card className="p-12 text-center">
            <FiCalendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No events yet</h3>
            <p className="text-gray-400 mb-6">Create your first event to get started</p>
            <Link
              href="/admin/events/create"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
            >
              Create Event
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {events.map((event) => (
              <Card key={event.event_id} className="p-6 hover:border-blue-500 transition">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Event Info */}
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-2">{event.name}</h3>
                    <p className="text-gray-400 mb-4 line-clamp-2">{event.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-300">
                        <FiCalendar className="text-blue-500" />
                        <span>
                          {new Date(event.event_date).toLocaleDateString('en-IN')} at {event.event_time}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-300">
                        <FiMapPin className="text-blue-500" />
                        <span>{event.venue_name || 'No venue'}</span>
                      </div>
                    </div>

                    {event.speakers && event.speakers.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-400">
                          Speakers: {event.speakers.map(s => s.name).join(', ')}
                        </p>
                      </div>
                    )}

                    {event.ticket_count !== undefined && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-400">
                          {event.ticket_count} ticket type{event.ticket_count !== 1 ? 's' : ''}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex md:flex-col gap-2 justify-end">
                    <Link
                      href={`/admin/events/edit/${event.event_id}`}
                      className="flex items-center justify-center gap-2 px-4 py-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition"
                      title="Edit event"
                    >
                      <FiEdit2 className="w-5 h-5" />
                      <span className="md:hidden">Edit</span>
                    </Link>
                    <button
                      onClick={() => handleDelete(event.event_id)}
                      className="flex items-center justify-center gap-2 px-4 py-2 text-red-500 hover:bg-red-500/10 rounded-lg transition"
                      title="Delete event"
                    >
                      <FiTrash2 className="w-5 h-5" />
                      <span className="md:hidden">Delete</span>
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
