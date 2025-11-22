import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { ticketId } = await params;

    // Get ticket details
    const tickets = await query(
      `SELECT t.*, e.name as event_name, e.description, e.event_date, e.event_time,
              v.name as venue_name, v.address, v.city, v.state
       FROM ticket t
       JOIN event e ON t.event_id = e.event_id
       LEFT JOIN venue v ON e.venue_id = v.venue_id
       WHERE t.ticket_id = ?`,
      [ticketId]
    );

    if (tickets.length === 0) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    const ticket = tickets[0];

    // Prepare response
    const response = {
      ticket: {
        ticket_id: ticket.ticket_id,
        event_id: ticket.event_id,
        type: ticket.type,
        price: parseFloat(ticket.price),
        seat_number: ticket.seat_number
      },
      event: {
        name: ticket.event_name,
        description: ticket.description,
        event_date: ticket.event_date,
        event_time: ticket.event_time,
        venue_name: ticket.venue_name,
        address: ticket.address,
        city: ticket.city,
        state: ticket.state
      }
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
