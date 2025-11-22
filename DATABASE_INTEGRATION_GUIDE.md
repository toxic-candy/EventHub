# Database Functions, Triggers, and Procedures Integration Guide

## Overview
This document explains how MySQL database functions, stored procedures, and triggers are integrated into the Event Management System GUI.

---

## Installation Steps

### 1. Run the SQL Script
Execute the `database_functions_triggers.sql` file to create all functions, procedures, and triggers:

```bash
mysql -u eventhub -p event_management_system < database_functions_triggers.sql
```

Or from MySQL console:
```sql
SOURCE /path/to/database_functions_triggers.sql;
```

---

## Database Functions

### 1. `get_available_seats(event_id)`
**Purpose**: Calculate available seats for an event

**Return Type**: `INT`

**Formula**: `Venue Capacity - Booked Tickets`

**GUI Integration**:
- **Event Details Page** (`/events/[id]`): Shows available seats in statistics bar
- **Analytics Dashboard** (`/admin/analytics`): Displays seats for popular events

**Code Example**:
```javascript
import { getAvailableSeats } from '@/lib/dbFunctions';

const seats = await getAvailableSeats(eventId);
console.log(`Available: ${seats}`);
```

---

### 2. `get_event_revenue(event_id)`
**Purpose**: Calculate total revenue generated from an event

**Return Type**: `DECIMAL(10,2)`

**Formula**: Sum of all ticket prices from booked tickets

**GUI Integration**:
- **Event Details Page** (`/events/[id]`): Shows revenue in statistics bar
- **Admin Dashboard** (`/admin`): Displays total revenue card
- **Analytics Dashboard** (`/admin/analytics`): Revenue per event

**Code Example**:
```javascript
import { getEventRevenue } from '@/lib/dbFunctions';

const revenue = await getEventRevenue(eventId);
console.log(`Revenue: ₹${revenue}`);
```

---

### 3. `get_customer_order_count(user_id)`
**Purpose**: Get total number of orders placed by a customer

**Return Type**: `INT`

**GUI Integration**:
- **Profile Page** (`/profile`): Shows total orders in statistics card

**Code Example**:
```javascript
import { getCustomerOrderCount } from '@/lib/dbFunctions';

const orderCount = await getCustomerOrderCount(userId);
```

---

### 4. `is_event_sold_out(event_id)`
**Purpose**: Check if an event has no available seats

**Return Type**: `BOOLEAN` (0 or 1)

**GUI Integration**:
- **Event Details Page** (`/events/[id]`): Shows "SOLD OUT" banner if true
- **Event Listing** (`/events`): Can display sold-out badge

**Code Example**:
```javascript
import { isEventSoldOut } from '@/lib/dbFunctions';

const soldOut = await isEventSoldOut(eventId);
if (soldOut) {
  console.log('Event is sold out!');
}
```

---

### 5. `get_event_status(event_id)`
**Purpose**: Determine if event is Upcoming, Ongoing, or Completed

**Return Type**: `VARCHAR(20)` - Returns 'Upcoming', 'Ongoing', or 'Completed'

**Logic**:
- `Upcoming`: Event datetime > current time
- `Ongoing`: Event started but within 3 hours
- `Completed`: Event ended > 3 hours ago

**GUI Integration**:
- **Event Details Page** (`/events/[id]`): Shows status badge with color coding
- **Analytics Dashboard** (`/admin/analytics`): Status column in popular events table

**Code Example**:
```javascript
import { getEventStatus } from '@/lib/dbFunctions';

const status = await getEventStatus(eventId);
// Returns: 'Upcoming', 'Ongoing', or 'Completed'
```

---

## Stored Procedures

### 1. `get_event_stats(event_id)`
**Purpose**: Get comprehensive statistics for a single event

**Returns**: Single row with columns:
- `event_id`, `event_name`, `event_date`, `event_time`
- `venue_name`, `total_capacity`, `available_seats`
- `total_revenue`, `total_bookings`, `total_tickets`
- `event_status`, `is_sold_out`

**GUI Integration**:
- **Event Details Page** (`/events/[id]`): Provides all statistics data

**Code Example**:
```javascript
import { getEventStats } from '@/lib/dbFunctions';

const stats = await getEventStats(eventId);
console.log(stats);
// {
//   event_id: 1,
//   event_name: 'Tech Summit 2025',
//   total_revenue: 15000.00,
//   available_seats: 120,
//   ...
// }
```

---

### 2. `get_customer_stats(user_id)`
**Purpose**: Get comprehensive statistics for a customer

**Returns**: Single row with columns:
- `user_id`, `name`, `email`, `registration_date`
- `total_orders`, `total_spent`, `total_tickets`
- `last_order_date`

**GUI Integration**:
- **Profile Page** (`/profile`): Displays all customer statistics

**Code Example**:
```javascript
import { getCustomerStats } from '@/lib/dbFunctions';

const customerStats = await getCustomerStats(userId);
console.log(`Total spent: ₹${customerStats.total_spent}`);
```

---

### 3. `get_venue_utilization(venue_id)`
**Purpose**: Get utilization report for a venue

**Returns**: Single row with columns:
- `venue_id`, `venue_name`, `capacity`
- `total_events`, `upcoming_events`, `total_revenue`

**GUI Integration**:
- Can be added to **Admin Venues Page** for analytics

**Code Example**:
```javascript
import { getVenueUtilization } from '@/lib/dbFunctions';

const utilization = await getVenueUtilization(venueId);
```

---

### 4. `get_popular_events(limit)`
**Purpose**: Get top N events ranked by booking count

**Parameters**:
- `limit` (INT): Number of events to return

**Returns**: Multiple rows with columns:
- `event_id`, `name`, `event_date`, `event_time`
- `venue_name`, `booking_count`, `revenue`
- `available_seats`, `status`

**GUI Integration**:
- **Analytics Dashboard** (`/admin/analytics`): Shows top 10 popular events in table

**Code Example**:
```javascript
import { getPopularEvents } from '@/lib/dbFunctions';

const topEvents = await getPopularEvents(10); // Top 10
topEvents.forEach(event => {
  console.log(`${event.name}: ${event.booking_count} bookings`);
});
```

---

### 5. `search_events(search_term, city, date_from, date_to)`
**Purpose**: Advanced event search with multiple filters

**Parameters**:
- `search_term` (VARCHAR): Search in name/description (can be NULL)
- `city` (VARCHAR): Filter by city (can be NULL)
- `date_from` (DATE): Filter events from this date (can be NULL)
- `date_to` (DATE): Filter events until this date (can be NULL)

**Returns**: Multiple rows matching criteria

**GUI Integration**:
- **Search API** (`/api/events/search`): Advanced search endpoint

**Code Example**:
```javascript
import { searchEvents } from '@/lib/dbFunctions';

const results = await searchEvents({
  searchTerm: 'tech',
  city: 'Bengaluru',
  dateFrom: '2025-11-01',
  dateTo: '2025-12-31'
});
```

---

## Triggers

### 1. `after_order_ticket_insert`
**Trigger Type**: AFTER INSERT on `order_ticket`

**Purpose**: Automatically update order total when a ticket is added to an order

**How it works**:
1. When a new ticket is added to an order
2. Get the ticket price from `ticket` table
3. Add that price to the order's `total_price` in `orders` table

**Impact on GUI**:
- Order totals are **automatically calculated**
- No need to manually compute totals in application code
- Ensures data consistency

**Example**:
```sql
-- When this happens:
INSERT INTO order_ticket (order_id, ticket_id) VALUES (1, 5);

-- The trigger automatically does:
UPDATE orders SET total_price = total_price + (SELECT price FROM ticket WHERE ticket_id = 5)
WHERE order_id = 1;
```

---

### 2. `after_event_insert`
**Trigger Type**: AFTER INSERT on `event`

**Purpose**: Log when a new event is created

**Creates**: `event_audit_log` table (if not exists)

**Impact on GUI**:
- **Event Audit Log** can be displayed in admin panel
- Track who created what and when

---

### 3. `before_event_delete`
**Trigger Type**: BEFORE DELETE on `event`

**Purpose**: Log before an event is deleted

**Impact on GUI**:
- Maintains deletion history
- Can show "Recently Deleted Events" in admin panel

---

### 4. `after_event_update`
**Trigger Type**: AFTER UPDATE on `event`

**Purpose**: Log when event details are modified

**Tracks changes to**: name, date, time

**Impact on GUI**:
- Audit trail for event modifications
- Can display "Change History" on event edit page

---

### 5. `before_ticket_insert`
**Trigger Type**: BEFORE INSERT on `ticket`

**Purpose**: Validate ticket price before insertion

**Validation Rules**:
- Price cannot be negative
- Price cannot exceed ₹1,000,000

**Impact on GUI**:
- Prevents invalid data entry
- GUI shows MySQL error if validation fails

**Example Error**:
```
Error: Ticket price cannot be negative
```

---

### 6. `before_order_insert`
**Trigger Type**: BEFORE INSERT on `orders`

**Purpose**: Ensure order total is not negative

**Impact on GUI**:
- Data integrity protection
- Prevents fraudulent orders

---

## GUI Pages Using These Features

### 1. Event Details Page (`/events/[id]`)
**Functions Used**:
- `get_event_stats()` - Comprehensive event data
- `get_available_seats()` - Seat availability
- `is_event_sold_out()` - Sold out status
- `get_event_status()` - Event status badge
- `get_event_revenue()` - Revenue display

**Display Elements**:
- Status banner (Upcoming/Ongoing/Completed)
- Sold out alert
- Statistics cards: Status, Available Seats, Capacity, Revenue

---

### 2. Admin Analytics Dashboard (`/admin/analytics`)
**Procedures Used**:
- `get_popular_events(10)` - Top 10 events by bookings

**Display Elements**:
- Ranked table with event performance metrics
- Booking counts, revenue, available seats
- Color-coded rankings (#1 gold, #2 silver, #3 bronze)

---

### 3. Customer Profile Page (`/profile`)
**Procedures Used**:
- `get_customer_stats()` - Complete customer statistics

**Display Elements**:
- Total orders count
- Total amount spent
- Total tickets booked
- Last order date
- Member since date

---

### 4. Search API (`/api/events/search`)
**Procedures Used**:
- `search_events()` - Advanced event filtering

**Query Parameters**:
- `?q=tech` - Search term
- `?city=Bengaluru` - City filter
- `?from=2025-11-01` - Start date
- `?to=2025-12-31` - End date

**Example Usage**:
```javascript
fetch('/api/events/search?q=music&city=Mumbai&from=2025-12-01')
  .then(res => res.json())
  .then(events => console.log(events));
```

---

## How to Verify Functions are Working

### Test Functions
```sql
-- Test available seats
SELECT get_available_seats(1) as available;

-- Test revenue
SELECT get_event_revenue(1) as revenue;

-- Test sold out status
SELECT is_event_sold_out(1) as sold_out;

-- Test event status
SELECT get_event_status(1) as status;
```

### Test Procedures
```sql
-- Test event stats
CALL get_event_stats(1);

-- Test customer stats
CALL get_customer_stats(1);

-- Test popular events
CALL get_popular_events(5);

-- Test search
CALL search_events('tech', 'Bengaluru', '2025-11-01', '2025-12-31');
```

### Test Triggers
```sql
-- Check audit log
SELECT * FROM event_audit_log ORDER BY changed_at DESC LIMIT 10;

-- Test ticket validation (should fail)
INSERT INTO ticket (event_id, type, price) VALUES (1, 'Invalid', -100);
-- Error: Ticket price cannot be negative
```

---

## Fallback Mechanism

The application includes **graceful fallbacks** if functions/procedures don't exist:

```javascript
try {
  stats = await getEventStats(id);
} catch (err) {
  console.log('Database functions not available:', err.message);
  // Use basic SQL queries as fallback
  availableSeats = (capacity || 0) - (bookedTickets[0]?.count || 0);
}
```

This ensures the app works even before running the SQL script!

---

## Benefits

### Performance
✅ Calculations done at database level (faster than application-level)
✅ Reduced network traffic
✅ Optimized SQL execution

### Data Integrity
✅ Triggers ensure automatic validation
✅ Audit trails for compliance
✅ Consistent business logic

### Maintainability
✅ Business logic centralized in database
✅ Reusable across different applications
✅ Single source of truth

### Security
✅ Database-level access control
✅ Parameterized procedures prevent SQL injection
✅ Validation before data insertion

---

## Troubleshooting

**Problem**: Functions return NULL or errors

**Solution**: 
1. Check if SQL script was executed: `SHOW FUNCTION STATUS WHERE Db = 'event_management_system';`
2. Verify user permissions: `GRANT EXECUTE ON event_management_system.* TO 'eventhub'@'localhost';`

**Problem**: Triggers not firing

**Solution**:
1. Check trigger status: `SHOW TRIGGERS FROM event_management_system;`
2. Ensure MySQL version supports triggers (5.7+)

**Problem**: "Procedure doesn't exist" error

**Solution**:
```sql
-- Drop and recreate
DROP PROCEDURE IF EXISTS get_event_stats;
SOURCE database_functions_triggers.sql;
```

---

## Future Enhancements

1. Add function for **dynamic pricing** based on demand
2. Create procedure for **bulk event creation**
3. Add trigger for **automatic event reminders**
4. Implement **caching** for frequently called functions
5. Add **scheduled events** using MySQL Event Scheduler

---

Last Updated: December 2024
