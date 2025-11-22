'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button, Input, Card } from '@/components/ui/FormElements';
import { FiCreditCard, FiUser, FiMail, FiPhone, FiCalendar, FiMapPin } from 'react-icons/fi';

export default function BookingPage({ params: paramsPromise }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [params, setParams] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    paymentMethod: 'Credit Card'
  });

  // Unwrap params
  useEffect(() => {
    paramsPromise.then(setParams);
  }, [paramsPromise]);

  useEffect(() => {
    if (status === 'unauthenticated' && params) {
      router.push('/login?callbackUrl=/booking/' + params.ticketId);
    }
  }, [status, router, params]);

  useEffect(() => {
    if (session) {
      setFormData(prev => ({
        ...prev,
        name: session.user.name || '',
        email: session.user.email || ''
      }));
    }
  }, [session]);

  useEffect(() => {
    if (params) {
      fetchTicketDetails();
    }
  }, [params]);

  async function fetchTicketDetails() {
    try {
      const res = await fetch(`/api/tickets/${params.ticketId}`);
      if (!res.ok) throw new Error('Ticket not found');
      const data = await res.json();
      setTicket(data.ticket);
      setEvent(data.event);
    } catch (err) {
      setError(err.message);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    setError('');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: params.ticketId,
          quantity,
          ...formData
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Booking failed');
      }

      // Redirect to confirmation page
      router.push(`/orders/${data.orderId}?success=true`);
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Error</h1>
          <p className="text-gray-300 mb-6">{error}</p>
          <Button onClick={() => router.push('/events')}>Browse Events</Button>
        </Card>
      </div>
    );
  }

  const totalPrice = ticket ? (ticket.price * quantity).toFixed(2) : 0;

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">Complete Your Booking</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Booking Details</h2>

              {error && (
                <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-lg p-4 mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <FiUser className="text-blue-500" />
                    Personal Information
                  </h3>
                  <div className="space-y-4">
                    <Input
                      label="Full Name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter your full name"
                    />
                    <Input
                      label="Email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="your@email.com"
                    />
                    <Input
                      label="Phone Number"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      placeholder="+91 1234567890"
                    />
                  </div>
                </div>

                {/* Ticket Quantity */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Number of Tickets</h3>
                  <div className="flex items-center gap-4">
                    <Button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2"
                    >
                      -
                    </Button>
                    <span className="text-2xl font-bold text-white w-12 text-center">
                      {quantity}
                    </span>
                    <Button
                      type="button"
                      onClick={() => setQuantity(Math.min(10, quantity + 1))}
                      className="px-4 py-2"
                    >
                      +
                    </Button>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <FiCreditCard className="text-blue-500" />
                    Payment Method
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {['Credit Card', 'Debit Card', 'UPI', 'Net Banking'].map((method) => (
                      <label
                        key={method}
                        className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition ${
                          formData.paymentMethod === method
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-gray-700 hover:border-gray-600'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={formData.paymentMethod === method}
                          onChange={handleInputChange}
                          className="w-4 h-4"
                        />
                        <span className="text-white">{method}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={processing}
                  className="w-full py-3 text-lg"
                >
                  {processing ? 'Processing...' : `Pay ₹${totalPrice}`}
                </Button>
              </form>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>

              {ticket && event && (
                <div className="space-y-4">
                  {/* Event Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">{event.name}</h3>
                    <div className="space-y-2 text-sm text-gray-400">
                      <div className="flex items-center gap-2">
                        <FiCalendar className="shrink-0" />
                        <span>
                          {new Date(event.event_date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FiMapPin className="shrink-0" />
                        <span>{event.venue_name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-700 pt-4">
                    <div className="flex justify-between text-gray-300 mb-2">
                      <span>Ticket Type:</span>
                      <span className="font-semibold text-white">{ticket.type}</span>
                    </div>
                    <div className="flex justify-between text-gray-300 mb-2">
                      <span>Price per ticket:</span>
                      <span className="font-semibold text-white">₹{ticket.price}</span>
                    </div>
                    <div className="flex justify-between text-gray-300 mb-2">
                      <span>Quantity:</span>
                      <span className="font-semibold text-white">{quantity}</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-700 pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-white">Total:</span>
                      <span className="text-blue-500">₹{totalPrice}</span>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
