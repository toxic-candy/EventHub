import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { auth } from '@/auth';

export async function GET(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const events = await query(
      `SELECT e.*, v.name as venue_name, v.city
       FROM event e
       LEFT JOIN venue v ON e.venue_id = v.venue_id
       ORDER BY e.event_date DESC`
    );

    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, event_date, event_time, venue_id, speaker_ids, tickets } = body;

    // Create event
    const eventResult = await query(
      `INSERT INTO event (name, description, event_date, event_time, venue_id)
       VALUES (?, ?, ?, ?, ?)`,
      [name, description || null, event_date, event_time, venue_id || null]
    );

    const eventId = eventResult.insertId;

    // Add speakers
    if (speaker_ids && speaker_ids.length > 0) {
      for (const speakerId of speaker_ids) {
        await query(
          'INSERT INTO event_speaker (event_id, speaker_id) VALUES (?, ?)',
          [eventId, speakerId]
        );
      }
    }

    // Add tickets
    if (tickets && tickets.length > 0) {
      for (const ticket of tickets) {
        await query(
          'INSERT INTO ticket (event_id, type, price, seat_number) VALUES (?, ?, ?, ?)',
          [eventId, ticket.type, ticket.price, ticket.seat_number || null]
        );
      }
    }

    return NextResponse.json({ success: true, eventId });
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { event_id, name, description, event_date, event_time, venue_id } = body;

    await query(
      'UPDATE event SET name = ?, description = ?, event_date = ?, event_time = ?, venue_id = ? WHERE event_id = ?',
      [name, description || null, event_date, event_time, venue_id || null, event_id]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('id');

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
    }

    // Delete associated tickets, speakers, and then the event (CASCADE will handle some)
    await query('DELETE FROM event WHERE event_id = ?', [eventId]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 });
  }
}
