import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    // Get event details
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
    
    if (events.length === 0) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }
    
    const event = events[0];
    
    // Get speakers
    const speakers = await query(
      `SELECT s.*
      FROM speaker s
      JOIN event_speaker es ON s.speaker_id = es.speaker_id
      WHERE es.event_id = ?`,
      [id]
    );
    
    // Get tickets
    const tickets = await query(
      `SELECT *
      FROM ticket
      WHERE event_id = ?
      ORDER BY price ASC`,
      [id]
    );
    
    event.speakers = speakers;
    event.tickets = tickets;
    
    return NextResponse.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json(
      { error: 'Failed to fetch event details' },
      { status: 500 }
    );
  }
}
