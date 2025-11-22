'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Textarea, Card } from '@/components/ui/FormElements';
import { FiUser, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function SpeakersPage() {
  const [speakers, setSpeakers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSpeaker, setEditingSpeaker] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    bio: ''
  });

  useEffect(() => {
    fetchSpeakers();
  }, []);

  async function fetchSpeakers() {
    try {
      const res = await fetch('/api/admin/speakers');
      if (res.ok) {
        const data = await res.json();
        setSpeakers(data);
      }
    } catch (err) {
      setError('Failed to fetch speakers');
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

  const handleEdit = (speaker) => {
    setEditingSpeaker(speaker);
    setFormData({
      name: speaker.name,
      bio: speaker.bio || ''
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingSpeaker(null);
    setFormData({ name: '', bio: '' });
    setShowForm(false);
  };

  const handleDelete = async (speakerId) => {
    if (!confirm('Are you sure you want to delete this speaker? This will remove them from all events.')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/admin/speakers?id=${speakerId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete speaker');
      }

      setSuccess('Speaker deleted successfully!');
      fetchSpeakers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const url = '/api/admin/speakers';
      const method = editingSpeaker ? 'PUT' : 'POST';
      const body = editingSpeaker 
        ? { ...formData, speaker_id: editingSpeaker.speaker_id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to ${editingSpeaker ? 'update' : 'create'} speaker`);
      }

      setSuccess(`Speaker ${editingSpeaker ? 'updated' : 'created'} successfully!`);
      setFormData({ name: '', bio: '' });
      setEditingSpeaker(null);
      setShowForm(false);
      fetchSpeakers();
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
            <h1 className="text-4xl font-bold text-white mb-2">Manage Speakers</h1>
            <p className="text-gray-400">Add and manage event speakers</p>
          </div>
          <Button onClick={() => {
            setShowForm(!showForm);
            if (showForm) handleCancelEdit();
          }} className="flex items-center gap-2">
            <FiPlus />
            {showForm ? 'Cancel' : 'Add Speaker'}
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

        {/* Add/Edit Speaker Form */}
        {showForm && (
          <Card className="p-6 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              {editingSpeaker ? 'Edit Speaker' : 'Add New Speaker'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Speaker Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Enter speaker name"
              />
              
              <Textarea
                label="Bio"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                rows={4}
                placeholder="Enter speaker bio"
              />

              <Button type="submit" className="w-full">
                {editingSpeaker ? 'Update Speaker' : 'Create Speaker'}
              </Button>
            </form>
          </Card>
        )}

        {/* Speakers List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {speakers.length === 0 ? (
            <Card className="p-12 text-center col-span-3">
              <FiUser className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">No Speakers Yet</h2>
              <p className="text-gray-400 mb-6">Add your first speaker to get started</p>
              <Button onClick={() => setShowForm(true)}>Add Speaker</Button>
            </Card>
          ) : (
            speakers.map((speaker) => (
              <Card key={speaker.speaker_id} className="p-6 hover:border-blue-500 transition">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <FiUser className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">{speaker.name}</h3>
                    <p className="text-sm text-gray-400 line-clamp-3">{speaker.bio || 'No bio available'}</p>
                  </div>
                </div>
                <div className="flex gap-2 justify-end pt-4 border-t border-gray-700">
                  <button
                    onClick={() => handleEdit(speaker)}
                    className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition"
                    title="Edit speaker"
                  >
                    <FiEdit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(speaker.speaker_id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition"
                    title="Delete speaker"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
