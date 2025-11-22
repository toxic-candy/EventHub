# Venue Events Listing Feature - Complete Guide

## Overview
This feature allows users to browse venues and see all events scheduled at each location. It uses a stored procedure to efficiently retrieve event data with comprehensive statistics.

---

## Database Implementation

### Stored Procedure: `get_events_by_venue()`

**Purpose:** Retrieve all events at a specific venue with detailed statistics

**Location:** `database_functions_triggers.sql` (lines 241-267)

**Input Parameter:**
- `venue_id_param` (INT) - The ID of the venue

**Returns:**
| Column | Type | Description |
|--------|------|-------------|
| event_id | INT | Unique event identifier |
| event_name | VARCHAR | Name of the event |
| description | TEXT | Event description |
| event_date | DATE | Event date |
| event_time | TIME | Event start time |
| venue_name | VARCHAR | Name of the venue |
| address | VARCHAR | Venue street address |
| city | VARCHAR | Venue city |
| state | VARCHAR | Venue state |
| venue_capacity | INT | Total capacity of venue |
| available_seats | INT | Number of available seats (from function) |
| event_status | VARCHAR | Status: 'Upcoming', 'Ongoing', or 'Completed' |
| total_bookings | INT | Number of orders for this event |
| total_revenue | DECIMAL | Total revenue generated |

**SQL Example:**
```sql
-- Get all events at venue ID 1
CALL get_events_by_venue(1);
```

**Key Features:**
- Uses `get_available_seats()` function for real-time seat availability
- Uses `get_event_status()` function for dynamic status calculation
- Uses `get_event_revenue()` function for accurate revenue tracking
- Orders events chronologically (date ASC, time ASC)
- Includes complete venue details in response
- LEFT JOINs ensure events without tickets are still shown

---

## JavaScript/API Implementation

### 1. Database Wrapper Function

**Location:** `lib/dbFunctions.js` (added after searchEvents)

**Function:**
```javascript
async function getEventsByVenue(venueId)
```

**Usage:**
```javascript
import { getEventsByVenue } from '@/lib/dbFunctions';

const events = await getEventsByVenue(1);
console.log(events);
// Returns array of event objects with all details
```

**Error Handling:**
- Returns empty array if procedure doesn't exist
- Logs error to console for debugging
- Never throws error (graceful degradation)

---

### 2. API Endpoint

**Location:** `app/api/venues/[id]/events/route.js`

**Endpoint:** `GET /api/venues/[id]/events`

**Request:**
```bash
curl http://localhost:3000/api/venues/1/events
```

**Response:**
```json
{
  "success": true,
  "events": [
    {
      "event_id": 1,
      "event_name": "Summer Music Festival",
      "description": "Annual outdoor concert...",
      "event_date": "2024-07-15T00:00:00.000Z",
      "event_time": "18:00:00",
      "venue_name": "Central Park Arena",
      "address": "123 Park Ave",
      "city": "Mumbai",
      "state": "Maharashtra",
      "venue_capacity": 5000,
      "available_seats": 2500,
      "event_status": "Upcoming",
      "total_bookings": 150,
      "total_revenue": "375000.00"
    }
  ],
  "count": 1
}
```

**Error Responses:**
- `400 Bad Request` - Missing venue ID
- `500 Internal Server Error` - Database error

---

## GUI Implementation

### 1. Venues Listing Page

**Location:** `app/venues/page.js`

**Route:** `/venues`

**Features:**
- Displays all venues in a grid layout
- Shows venue capacity and event count
- Highlights venues with upcoming events
- Links to individual venue detail pages
- Statistics overview (total venues, events, capacity)

**Database Query:**
```sql
SELECT 
  v.*,
  COUNT(DISTINCT e.event_id) as event_count,
  SUM(CASE WHEN e.event_date >= CURDATE() THEN 1 ELSE 0 END) as upcoming_events
FROM venue v
LEFT JOIN event e ON v.venue_id = e.venue_id
GROUP BY v.venue_id
ORDER BY v.name ASC
```

**Key Components:**
- Venue cards with hover effects
- Green badges for upcoming events
- Responsive grid (1/2/3 columns)
- Direct links to venue details

---

### 2. Venue Detail Page

**Location:** `app/venues/[id]/page.js`

**Route:** `/venues/[id]` (e.g., `/venues/1`)

**Features:**
- **Venue Header:** Name, address, city, state, capacity
- **Statistics Cards:**
  - Total Events
  - Upcoming Events
  - Total Bookings
  - Total Revenue
- **Events List:** All events at venue with:
  - Event name and description
  - Date and time
  - Available seats
  - Status badge (Upcoming/Ongoing/Completed)
  - Booking count
  - Revenue amount
  - Click to view event details

**Data Flow:**
1. Server component receives venue ID from URL params
2. Fetches venue details with direct SQL query
3. Calls `getEventsByVenue(venueId)` for events list
4. Calculates statistics from events array
5. Renders with real-time data

**Error Handling:**
- `notFound()` if venue doesn't exist
- Shows "No Events Scheduled" if empty
- Console logs errors for debugging

---

## Installation Instructions

### Step 1: Install Stored Procedure

**Option A: Using SQL file**
```bash
cd /home/bruh/Documents/event-management-system/event-management
sudo mysql event_management_system < install_venue_events_procedure.sql
```

**Option B: Manual MySQL**
```bash
sudo mysql event_management_system
```
```sql
DROP PROCEDURE IF EXISTS get_events_by_venue;

DELIMITER //
CREATE PROCEDURE get_events_by_venue(IN venue_id_param INT)
BEGIN
    SELECT 
        e.event_id,
        e.event_name,
        e.description,
        e.event_date,
        e.event_time,
        v.name as venue_name,
        v.address,
        v.city,
        v.state,
        v.capacity as venue_capacity,
        get_available_seats(e.event_id) as available_seats,
        get_event_status(e.event_id) as event_status,
        COUNT(DISTINCT ot.order_id) as total_bookings,
        get_event_revenue(e.event_id) as total_revenue
    FROM event e
    INNER JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE e.venue_id = venue_id_param
    GROUP BY e.event_id
    ORDER BY e.event_date ASC, e.event_time ASC;
END //
DELIMITER ;
```

### Step 2: Verify Installation

```sql
-- Check if procedure exists
SHOW PROCEDURE STATUS WHERE Name = 'get_events_by_venue';

-- Test with actual venue ID
CALL get_events_by_venue(1);
```

### Step 3: Test the Application

```bash
cd /home/bruh/Documents/event-management-system/event-management
npm run dev
```

**Test URLs:**
- `http://localhost:3000/venues` - All venues
- `http://localhost:3000/venues/1` - Specific venue
- `http://localhost:3000/api/venues/1/events` - API endpoint

---

## Testing Guide

### 1. Database Testing

```sql
-- Insert test venue
INSERT INTO venue (name, address, city, state, capacity) 
VALUES ('Test Arena', '456 Test St', 'Delhi', 'Delhi', 10000);

-- Get venue ID
SELECT LAST_INSERT_ID();

-- Insert test event
INSERT INTO event (event_name, description, event_date, event_time, venue_id)
VALUES ('Test Concert', 'A test event', '2024-12-31', '20:00:00', LAST_INSERT_ID());

-- Test the procedure
CALL get_events_by_venue(LAST_INSERT_ID());
```

### 2. API Testing

```bash
# Test API endpoint
curl http://localhost:3000/api/venues/1/events

# Test with invalid ID
curl http://localhost:3000/api/venues/999/events
```

### 3. GUI Testing

1. Navigate to `/venues`
   - ✓ Verify all venues display
   - ✓ Check event counts are correct
   - ✓ Verify upcoming events badge shows
   
2. Click on a venue
   - ✓ Venue details display correctly
   - ✓ Statistics cards show accurate data
   - ✓ Events list appears
   - ✓ Status badges are correct color
   
3. Click on an event
   - ✓ Redirects to event detail page
   - ✓ Event information is accurate

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                          │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  Next.js Frontend Pages                      │
│  ┌────────────────────┐    ┌──────────────────────────┐    │
│  │  /venues           │───▶│  /venues/[id]            │    │
│  │  (List all venues) │    │  (Show venue + events)   │    │
│  └────────────────────┘    └──────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   API Layer (Next.js)                        │
│              GET /api/venues/[id]/events                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              JavaScript Wrapper (lib/dbFunctions.js)         │
│              getEventsByVenue(venueId)                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    MySQL Database                            │
│         CALL get_events_by_venue(venue_id_param)            │
│                                                              │
│  Uses:                                                       │
│  • get_available_seats() function                           │
│  • get_event_status() function                              │
│  • get_event_revenue() function                             │
│                                                              │
│  Returns: Events with venue details & statistics            │
└─────────────────────────────────────────────────────────────┘
```

---

## Dependencies

### Database Functions Required:
- ✅ `get_available_seats(event_id)` - Calculate available seats
- ✅ `get_event_status(event_id)` - Determine event status
- ✅ `get_event_revenue(event_id)` - Calculate total revenue

### Database Tables Used:
- `venue` - Venue information
- `event` - Event details
- `ticket` - Ticket types for events
- `order_ticket` - Booking records

### NPM Packages:
- `react-icons` - Icons (FiMapPin, FiUsers, FiCalendar, etc.)
- `next` - Next.js framework
- `mysql2` - Database connection (via lib/db.js)

---

## Troubleshooting

### Issue: "Procedure doesn't exist" error

**Solution:**
```sql
-- Check if functions exist first
SHOW FUNCTION STATUS WHERE Name IN ('get_available_seats', 'get_event_status', 'get_event_revenue');

-- Install all database functions
source database_functions_triggers.sql;

-- Then install the procedure
source install_venue_events_procedure.sql;
```

### Issue: API returns empty events array

**Cause:** No events at that venue

**Verification:**
```sql
-- Check if venue has events
SELECT * FROM event WHERE venue_id = 1;

-- If empty, insert a test event
INSERT INTO event (event_name, event_date, event_time, venue_id)
VALUES ('Test Event', '2024-12-31', '20:00:00', 1);
```

### Issue: Page shows 404 Not Found

**Causes:**
1. Venue doesn't exist in database
2. Invalid venue ID in URL

**Solution:**
```sql
-- List all valid venue IDs
SELECT venue_id, name FROM venue;

-- Visit valid URL like /venues/1
```

### Issue: Revenue shows as 0.00

**Cause:** No tickets sold or get_event_revenue() not working

**Verification:**
```sql
-- Test revenue function
SELECT get_event_revenue(1);

-- If NULL or error, reinstall function
source database_functions_triggers.sql;
```

---

## Performance Considerations

### Query Optimization:
- Uses INNER JOIN for events (faster than subquery)
- LEFT JOINs for optional data (tickets, orders)
- GROUP BY with COUNT for aggregation
- ORDER BY for chronological display

### Caching Opportunities:
- Venue details rarely change (can cache)
- Event list updates frequently (fresh data needed)
- Consider Redis caching for high-traffic venues

### Database Indexes:
```sql
-- Recommended indexes
CREATE INDEX idx_event_venue ON event(venue_id);
CREATE INDEX idx_event_date ON event(event_date, event_time);
CREATE INDEX idx_ticket_event ON ticket(event_id);
CREATE INDEX idx_order_ticket ON order_ticket(ticket_id);
```

---

## Future Enhancements

### Potential Features:
1. **Filtering:** Filter events by date range, status, category
2. **Sorting:** Sort by date, popularity, revenue
3. **Search:** Search events by name within venue
4. **Pagination:** Paginate event list for venues with many events
5. **Calendar View:** Show events in calendar format
6. **Seat Map:** Visual venue layout with seat availability
7. **Analytics:** Venue utilization rates, peak times
8. **Booking:** Direct booking from venue page

### Additional Stored Procedures:
- `get_venue_stats(venue_id)` - Comprehensive venue analytics
- `get_venue_utilization(venue_id, date_range)` - Capacity usage over time
- `get_popular_venues()` - Most booked venues
- `search_venues(city, state, min_capacity)` - Advanced venue search

---

## Related Documentation

- **Main Database Guide:** `DATABASE_INTEGRATION_GUIDE.md`
- **Functions & Triggers:** `FUNCTIONS_TRIGGERS_SUMMARY.md`
- **Email Audit System:** `EMAIL_AUDIT_DOCUMENTATION.md`
- **Setup Script:** `setup-database-functions.sh`

---

## Summary

This feature provides a complete venue browsing experience:

✅ **Database:** Efficient stored procedure with comprehensive data
✅ **API:** RESTful endpoint with error handling
✅ **GUI:** Beautiful, responsive pages with real-time statistics
✅ **Integration:** Seamlessly uses existing database functions
✅ **Documentation:** Complete guide for developers

**Total Files Created/Modified:**
- 1 Stored Procedure (added to existing SQL file)
- 1 JavaScript wrapper function (added to existing file)
- 1 API endpoint (new file)
- 2 GUI pages (new files)
- 1 SQL installer (new file)
- 1 Documentation file (this file)

**Last Updated:** January 2025
