// Database Functions and Procedures Wrapper
// This module provides easy access to MySQL functions and stored procedures

import { query } from './db';

// ==========================================
// FUNCTION WRAPPERS
// ==========================================

/**
 * Get available seats for an event
 * @param {number} eventId - The event ID
 * @returns {Promise<number>} Available seats count
 */
export async function getAvailableSeats(eventId) {
  try {
    const result = await query(
      'SELECT get_available_seats(?) as available_seats',
      [eventId]
    );
    return result[0]?.available_seats || 0;
  } catch (error) {
    console.error('Error getting available seats:', error);
    throw error;
  }
}

/**
 * Get total revenue for an event
 * @param {number} eventId - The event ID
 * @returns {Promise<number>} Total revenue
 */
export async function getEventRevenue(eventId) {
  try {
    const result = await query(
      'SELECT get_event_revenue(?) as revenue',
      [eventId]
    );
    return parseFloat(result[0]?.revenue || 0);
  } catch (error) {
    console.error('Error getting event revenue:', error);
    throw error;
  }
}

/**
 * Get customer order count
 * @param {number} userId - The user ID
 * @returns {Promise<number>} Order count
 */
export async function getCustomerOrderCount(userId) {
  try {
    const result = await query(
      'SELECT get_customer_order_count(?) as order_count',
      [userId]
    );
    return result[0]?.order_count || 0;
  } catch (error) {
    console.error('Error getting customer order count:', error);
    throw error;
  }
}

/**
 * Check if event is sold out
 * @param {number} eventId - The event ID
 * @returns {Promise<boolean>} True if sold out
 */
export async function isEventSoldOut(eventId) {
  try {
    const result = await query(
      'SELECT is_event_sold_out(?) as is_sold_out',
      [eventId]
    );
    return result[0]?.is_sold_out === 1;
  } catch (error) {
    console.error('Error checking if event is sold out:', error);
    throw error;
  }
}

/**
 * Get event status (Upcoming, Ongoing, Completed)
 * @param {number} eventId - The event ID
 * @returns {Promise<string>} Event status
 */
export async function getEventStatus(eventId) {
  try {
    const result = await query(
      'SELECT get_event_status(?) as status',
      [eventId]
    );
    return result[0]?.status || 'Unknown';
  } catch (error) {
    console.error('Error getting event status:', error);
    throw error;
  }
}

/**
 * Get user's total lifetime spending
 * @param {number} userId - The user ID
 * @returns {Promise<number>} Total lifetime spending
 */
export async function getUserLifetimeSpending(userId) {
  try {
    const result = await query(
      'SELECT get_user_lifetime_spending(?) as lifetime_spending',
      [userId]
    );
    return parseFloat(result[0]?.lifetime_spending || 0);
  } catch (error) {
    console.error('Error getting user lifetime spending:', error);
    return 0;
  }
}

// ==========================================
// STORED PROCEDURE WRAPPERS
// ==========================================

/**
 * Get comprehensive event statistics
 * @param {number} eventId - The event ID
 * @returns {Promise<Object>} Event statistics
 */
export async function getEventStats(eventId) {
  try {
    const result = await query('CALL get_event_stats(?)', [eventId]);
    return result[0]?.[0] || null;
  } catch (error) {
    console.error('Error getting event stats:', error);
    throw error;
  }
}

/**
 * Get customer statistics
 * @param {number} userId - The user ID
 * @returns {Promise<Object>} Customer statistics
 */
export async function getCustomerStats(userId) {
  try {
    const result = await query('CALL get_customer_stats(?)', [userId]);
    return result[0]?.[0] || null;
  } catch (error) {
    console.error('Error getting customer stats:', error);
    throw error;
  }
}

/**
 * Get venue utilization report
 * @param {number} venueId - The venue ID
 * @returns {Promise<Object>} Venue utilization data
 */
export async function getVenueUtilization(venueId) {
  try {
    const result = await query('CALL get_venue_utilization(?)', [venueId]);
    return result[0]?.[0] || null;
  } catch (error) {
    console.error('Error getting venue utilization:', error);
    throw error;
  }
}

/**
 * Get popular events by booking count
 * @param {number} limit - Number of events to return
 * @returns {Promise<Array>} Popular events list
 */
export async function getPopularEvents(limit = 5) {
  try {
    const result = await query('CALL get_popular_events(?)', [limit]);
    return result[0] || [];
  } catch (error) {
    console.error('Error getting popular events:', error);
    throw error;
  }
}

/**
 * Search events by criteria
 * @param {Object} criteria - Search criteria
 * @param {string} criteria.searchTerm - Search term for name/description
 * @param {string} criteria.city - City filter
 * @param {string} criteria.dateFrom - Start date (YYYY-MM-DD)
 * @param {string} criteria.dateTo - End date (YYYY-MM-DD)
 * @returns {Promise<Array>} Matching events
 */
export async function searchEvents({ searchTerm = null, city = null, dateFrom = null, dateTo = null } = {}) {
  try {
    const result = await query(
      'CALL search_events(?, ?, ?, ?)',
      [searchTerm, city, dateFrom, dateTo]
    );
    return result[0] || [];
  } catch (error) {
    console.error('Error searching events:', error);
    throw error;
  }
}

/**
 * Get all events for a specific venue
 * @param {number} venueId - The venue ID
 * @returns {Promise<Array>} Events at the venue
 */
export async function getEventsByVenue(venueId) {
  try {
    const result = await query('CALL get_events_by_venue(?)', [venueId]);
    return result[0] || [];
  } catch (error) {
    console.error('Error getting events by venue:', error);
    throw error;
  }
}

/**
 * Get event audit log
 * @param {number} eventId - Optional event ID to filter by
 * @returns {Promise<Array>} Audit log entries
 */
export async function getEventAuditLog(eventId = null) {
  try {
    let sql = 'SELECT * FROM event_audit_log';
    let params = [];
    
    if (eventId) {
      sql += ' WHERE event_id = ?';
      params.push(eventId);
    }
    
    sql += ' ORDER BY changed_at DESC LIMIT 100';
    
    const result = await query(sql, params);
    return result || [];
  } catch (error) {
    console.error('Error getting event audit log:', error);
    // Return empty array if table doesn't exist yet
    return [];
  }
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Get all statistics for an event (combines multiple functions)
 * @param {number} eventId - The event ID
 * @returns {Promise<Object>} Combined statistics
 */
export async function getCompleteEventInfo(eventId) {
  try {
    const [stats, availableSeats, revenue, status, soldOut] = await Promise.all([
      getEventStats(eventId),
      getAvailableSeats(eventId),
      getEventRevenue(eventId),
      getEventStatus(eventId),
      isEventSoldOut(eventId)
    ]);

    return {
      ...stats,
      available_seats: availableSeats,
      revenue: revenue,
      status: status,
      is_sold_out: soldOut
    };
  } catch (error) {
    console.error('Error getting complete event info:', error);
    throw error;
  }
}
