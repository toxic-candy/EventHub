import { NextResponse } from 'next/server';
import { getEventsByVenue } from '@/lib/dbFunctions';

export async function GET(request, { params }) {
  try {
    const venueId = params.id;

    if (!venueId) {
      return NextResponse.json(
        { error: 'Venue ID is required' },
        { status: 400 }
      );
    }

    const events = await getEventsByVenue(venueId);

    return NextResponse.json({
      success: true,
      events: events,
      count: events.length
    });

  } catch (error) {
    console.error('Error fetching events by venue:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events: ' + error.message },
      { status: 500 }
    );
  }
}
