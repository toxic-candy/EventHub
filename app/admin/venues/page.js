'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Card } from '@/components/ui/FormElements';
import { FiMapPin, FiPlus, FiEdit2, FiTrash2, FiCalendar } from 'react-icons/fi';
import Link from 'next/link';

export default function VenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVenue, setEditingVenue] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    capacity: ''
  });

  useEffect(() => {
    fetchVenues();
  }, []);

  async function fetchVenues() {
    try {
      const res = await fetch('/api/admin/venues');
      if (res.ok) {
        const data = await res.json();
        setVenues(data);
      }
    } catch (err) {
      setError('Failed to fetch venues');
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleEdit = (venue) => {
    setEditingVenue(venue);
    setFormData({
      name: venue.name,
      address: venue.address,
      city: venue.city,
      state: venue.state,
      capacity: venue.capacity.toString()
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingVenue(null);
    setFormData({ name: '', address: '', city: '', state: '', capacity: '' });
    setShowForm(false);
  };

  const handleDelete = async (venueId) => {
    if (!confirm('Are you sure you want to delete this venue? This will affect all associated events.')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/admin/venues?id=${venueId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete venue');
      }

      setSuccess('Venue deleted successfully!');
      fetchVenues();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const url = '/api/admin/venues';
      const method = editingVenue ? 'PUT' : 'POST';
      const body = editingVenue 
        ? { ...formData, venue_id: editingVenue.venue_id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to ${editingVenue ? 'update' : 'create'} venue`);
      }

      setSuccess(`Venue ${editingVenue ? 'updated' : 'created'} successfully!`);
      setFormData({ name: '', address: '', city: '', state: '', capacity: '' });
      setEditingVenue(null);
      setShowForm(false);
      fetchVenues();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Manage Venues</h1>
            <p className="text-gray-400">Add and manage event venues</p>
          </div>
          <Button onClick={() => {
            setShowForm(!showForm);
            if (showForm) handleCancelEdit();
          }} className="flex items-center gap-2">
            <FiPlus />
            {showForm ? 'Cancel' : 'Add Venue'}
          </Button>
        </div>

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

        {/* Add/Edit Venue Form */}
        {showForm && (
          <Card className="p-6 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              {editingVenue ? 'Edit Venue' : 'Add New Venue'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Venue Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Enter venue name"
              />
              
              <Input
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                placeholder="Enter full address"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="City"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter city"
                />
                
                <Input
                  label="State"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter state"
                />
              </div>

              <Input
                label="Capacity"
                name="capacity"
                type="number"
                value={formData.capacity}
                onChange={handleInputChange}
                required
                placeholder="Enter max capacity"
              />

              <Button type="submit" className="w-full">
                {editingVenue ? 'Update Venue' : 'Create Venue'}
              </Button>
            </form>
          </Card>
        )}

        {/* Venues List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {venues.length === 0 ? (
            <Card className="p-12 text-center col-span-2">
              <FiMapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">No Venues Yet</h2>
              <p className="text-gray-400 mb-6">Add your first venue to get started</p>
              <Button onClick={() => setShowForm(true)}>Add Venue</Button>
            </Card>
          ) : (
            venues.map((venue) => (
              <Card key={venue.venue_id} className="p-6 hover:border-blue-500 transition">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <FiMapPin className="text-blue-500 mt-1 shrink-0" />
                    <div>
                      <h3 className="text-xl font-semibold text-white">{venue.name}</h3>
                      <p className="text-sm text-gray-400">{venue.address}</p>
                      <p className="text-sm text-gray-400">{venue.city}, {venue.state}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                  <div>
                    <p className="text-sm text-gray-400">Capacity</p>
                    <p className="text-lg font-semibold text-white">{venue.capacity.toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/venues/${venue.venue_id}`}
                      className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition"
                      title="View events"
                    >
                      <FiCalendar className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={() => handleEdit(venue)}
                      className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition"
                      title="Edit venue"
                    >
                      <FiEdit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(venue.venue_id)}
                      className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition"
                      title="Delete venue"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
