import { auth } from '@/auth';
import { searchEvents } from '@/lib/dbFunctions';

export async function GET(request) {
  try {
    const session = await auth();

    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get('q') || null;
    const city = searchParams.get('city') || null;
    const dateFrom = searchParams.get('from') || null;
    const dateTo = searchParams.get('to') || null;

    // Try to use stored procedure first
    try {
      const events = await searchEvents({
        searchTerm,
        city,
        dateFrom,
        dateTo
      });

      return Response.json(events);
    } catch (procError) {
      console.log('Stored procedure not available, using fallback query:', procError.message);
      
      // Fallback to regular query if procedure doesn't exist
      const { query } = require('@/lib/db');
      
      let sql = `
        SELECT 
          e.event_id,
          e.name,
          e.description,
          e.event_date,
          e.event_time,
          v.name AS venue_name,
          v.city
        FROM event e
        LEFT JOIN venue v ON e.venue_id = v.venue_id
        WHERE 1=1
      `;
      
      const params = [];
      
      if (searchTerm) {
        sql += ' AND (e.name LIKE ? OR e.description LIKE ?)';
        params.push(`%${searchTerm}%`, `%${searchTerm}%`);
      }
      
      if (city) {
        sql += ' AND v.city = ?';
        params.push(city);
      }
      
      if (dateFrom) {
        sql += ' AND e.event_date >= ?';
        params.push(dateFrom);
      }
      
      if (dateTo) {
        sql += ' AND e.event_date <= ?';
        params.push(dateTo);
      }
      
      sql += ' ORDER BY e.event_date ASC';
      
      const events = await query(sql, params);
      return Response.json(events);
    }
  } catch (error) {
    console.error('Error searching events:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
