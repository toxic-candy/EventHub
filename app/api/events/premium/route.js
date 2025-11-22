import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET /api/events/premium - Get events with above-average ticket prices (NESTED QUERY)
export async function GET() {
  try {
    // NESTED QUERY: Events with ticket prices above the average
    const events = await query(`
      SELECT 
        e.event_id,
        e.name AS event_name,
        e.description,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        v.city,
        v.state,
        AVG(t.price) AS avg_ticket_price,
        MIN(t.price) AS min_price,
        MAX(t.price) AS max_price,
        COUNT(DISTINCT t.ticket_id) AS ticket_types
      FROM event e
      JOIN venue v ON e.venue_id = v.venue_id
      JOIN ticket t ON e.event_id = t.event_id
      GROUP BY e.event_id, e.name, e.description, e.event_date, e.event_time, 
               v.name, v.city, v.state
      HAVING AVG(t.price) > (
        SELECT AVG(price) FROM ticket
      )
      ORDER BY avg_ticket_price DESC
    `);

    // Get the overall average for reference
    const avgResult = await query(`
      SELECT AVG(price) as overall_avg FROM ticket
    `);
    const overallAverage = parseFloat(avgResult[0]?.overall_avg || 0);

    return NextResponse.json({
      success: true,
      events: events,
      overallAverage: overallAverage,
      count: events.length
    });
  } catch (error) {
    console.error('Error fetching premium events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch premium events' },
      { status: 500 }
    );
  }
}
