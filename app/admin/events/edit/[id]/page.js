'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button, Input, Textarea, Select, Card } from '@/components/ui/FormElements';
import { FiCalendar, FiMapPin, FiUser } from 'react-icons/fi';

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [venues, setVenues] = useState([]);
  const [speakers, setSpeakers] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    event_date: '',
    event_time: '',
    venue_id: '',
    speaker_ids: [],
    tickets: []
  });

  useEffect(() => {
    fetchVenues();
    fetchSpeakers();
    fetchEvent();
  }, []);

  async function fetchEvent() {
    try {
      const res = await fetch(`/api/events/${eventId}`);
      if (res.ok) {
        const event = await res.json();
        
        // Format date for input field (YYYY-MM-DD)
        const eventDate = new Date(event.event_date);
        const formattedDate = eventDate.toISOString().split('T')[0];
        
        setFormData({
          name: event.name,
          description: event.description || '',
          event_date: formattedDate,
          event_time: event.event_time,
          venue_id: event.venue_id || '',
          speaker_ids: event.speakers ? event.speakers.map(s => s.speaker_id) : [],
          tickets: event.tickets && event.tickets.length > 0 
            ? event.tickets.map(t => ({
                ticket_id: t.ticket_id,
                type: t.type,
                price: t.price,
                seat_number: t.seat_number || ''
              }))
            : [{ type: 'General Admission', price: '', seat_number: '' }]
        });
      } else {
        setError('Failed to load event');
      }
    } catch (err) {
      setError('Error loading event: ' + err.message);
    } finally {
      setInitialLoading(false);
    }
  }

  async function fetchVenues() {
    try {
      const res = await fetch('/api/admin/venues');
      if (res.ok) {
        const data = await res.json();
        setVenues(data);
      }
    } catch (err) {
      console.error('Error fetching venues:', err);
    }
  }

  async function fetchSpeakers() {
    try {
      const res = await fetch('/api/admin/speakers');
      if (res.ok) {
        const data = await res.json();
        setSpeakers(data);
      }
    } catch (err) {
      console.error('Error fetching speakers:', err);
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSpeakerToggle = (speakerId) => {
    const newSpeakerIds = formData.speaker_ids.includes(speakerId)
      ? formData.speaker_ids.filter(id => id !== speakerId)
      : [...formData.speaker_ids, speakerId];
    
    setFormData({ ...formData, speaker_ids: newSpeakerIds });
  };

  const handleTicketChange = (index, field, value) => {
    const newTickets = [...formData.tickets];
    newTickets[index][field] = value;
    setFormData({ ...formData, tickets: newTickets });
  };

  const addTicket = () => {
    setFormData({
      ...formData,
      tickets: [...formData.tickets, { type: '', price: '', seat_number: '' }]
    });
  };

  const removeTicket = (index) => {
    const newTickets = formData.tickets.filter((_, i) => i !== index);
    setFormData({ ...formData, tickets: newTickets });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/admin/events?id=${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update event');
      }

      setSuccess('Event updated successfully!');
      setTimeout(() => {
        router.push('/admin/events');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="text-gray-400 mt-4">Loading event...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Edit Event</h1>
          <p className="text-gray-400">Update event details</p>
        </div>

        <Card className="p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-lg p-4 mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500 text-green-500 rounded-lg p-4 mb-6">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Event Details */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FiCalendar className="text-blue-500" />
                Event Details
              </h2>
              <div className="space-y-4">
                <Input
                  label="Event Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter event name"
                />
                
                <Textarea
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Enter event description"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Event Date"
                    name="event_date"
                    type="date"
                    value={formData.event_date}
                    onChange={handleInputChange}
                    required
                  />
                  
                  <Input
                    label="Event Time"
                    name="event_time"
                    type="time"
                    value={formData.event_time}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Venue Selection */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FiMapPin className="text-blue-500" />
                Venue
              </h2>
              <Select
                label="Select Venue"
                name="venue_id"
                value={formData.venue_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Choose a venue</option>
                {venues.map((venue) => (
                  <option key={venue.venue_id} value={venue.venue_id}>
                    {venue.name} - {venue.city}
                  </option>
                ))}
              </Select>
            </div>

            {/* Speaker Selection */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <FiUser className="text-blue-500" />
                Speakers (Optional)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {speakers.map((speaker) => (
                  <label
                    key={speaker.speaker_id}
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition ${
                      formData.speaker_ids.includes(speaker.speaker_id)
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.speaker_ids.includes(speaker.speaker_id)}
                      onChange={() => handleSpeakerToggle(speaker.speaker_id)}
                      className="w-4 h-4"
                    />
                    <div>
                      <p className="text-white font-semibold">{speaker.name}</p>
                      <p className="text-sm text-gray-400 line-clamp-1">{speaker.bio}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Tickets */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Tickets</h2>
              <p className="text-sm text-yellow-500 mb-4">
                Note: Modifying tickets may affect existing bookings. Proceed with caution.
              </p>
              <div className="space-y-4">
                {formData.tickets.map((ticket, index) => (
                  <div key={index} className="p-4 bg-gray-800 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input
                        label="Ticket Type"
                        value={ticket.type}
                        onChange={(e) => handleTicketChange(index, 'type', e.target.value)}
                        required
                        placeholder="e.g., VIP, General"
                      />
                      
                      <Input
                        label="Price (₹)"
                        type="number"
                        step="0.01"
                        value={ticket.price}
                        onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                        required
                        placeholder="0.00"
                      />
                      
                      <Input
                        label="Seat Number (Optional)"
                        value={ticket.seat_number}
                        onChange={(e) => handleTicketChange(index, 'seat_number', e.target.value)}
                        placeholder="e.g., A1"
                      />
                    </div>
                    
                    {formData.tickets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTicket(index)}
                        className="mt-3 text-red-500 hover:text-red-400 text-sm"
                      >
                        Remove Ticket
                      </button>
                    )}
                  </div>
                ))}
              </div>
              
              <button
                type="button"
                onClick={addTicket}
                className="mt-4 text-blue-500 hover:text-blue-400"
              >
                + Add Another Ticket Type
              </button>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1"
              >
                {loading ? 'Updating...' : 'Update Event'}
              </Button>
              
              <Button
                type="button"
                onClick={() => router.push('/admin/events')}
                className="bg-gray-700 hover:bg-gray-600"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
