import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const city = searchParams.get('city');
    
    let sql = `
      SELECT 
        e.*,
        v.name as venue_name,
        v.city,
        MIN(t.price) as min_price
      FROM event e
      LEFT JOIN venue v ON e.venue_id = v.venue_id
      LEFT JOIN ticket t ON e.event_id = t.event_id
      WHERE e.event_date >= CURDATE()
    `;
    
    const params = [];
    
    if (search) {
      sql += ' AND e.name LIKE ?';
      params.push(`%${search}%`);
    }
    
    if (city) {
      sql += ' AND v.city = ?';
      params.push(city);
    }
    
    sql += ' GROUP BY e.event_id ORDER BY e.event_date ASC';
    
    const events = await query(sql, params);
    
    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { name, description, event_date, event_time, venue_id } = await request.json();
    
    const result = await query(
      'INSERT INTO event (name, description, event_date, event_time, venue_id) VALUES (?, ?, ?, ?, ?)',
      [name, description, event_date, event_time, venue_id]
    );
    
    return NextResponse.json(
      { success: true, event_id: result.insertId },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    );
  }
}
