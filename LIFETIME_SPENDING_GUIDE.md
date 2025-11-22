# Lifetime Spending Feature - Quick Guide

## Overview
Displays a user's "Total Lifetime Spending" on their profile page - the sum of all their past orders.

## Database Implementation

### Function: `get_user_lifetime_spending(user_id)`

**Purpose:** Calculate the total amount a user has spent on all orders

**Input:** 
- `user_id_param` (INT) - The user's ID

**Returns:** 
- DECIMAL(10,2) - Total spending amount

**SQL Definition:**
```sql
CREATE FUNCTION get_user_lifetime_spending(user_id_param INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE total_spending DECIMAL(10,2) DEFAULT 0.00;
    
    SELECT COALESCE(SUM(total_price), 0.00) INTO total_spending
    FROM orders
    WHERE user_id = user_id_param;
    
    RETURN total_spending;
END
```

**Usage Example:**
```sql
-- Get lifetime spending for user ID 1
SELECT get_user_lifetime_spending(1);
```

## JavaScript Wrapper

**Location:** `lib/dbFunctions.js`

**Function:**
```javascript
export async function getUserLifetimeSpending(userId)
```

**Usage:**
```javascript
import { getUserLifetimeSpending } from '@/lib/dbFunctions';

const spending = await getUserLifetimeSpending(userId);
console.log(`Total spent: ₹${spending}`);
```

## UI Integration

**Location:** `app/profile/page.js`

**Features:**
- Large featured card displaying lifetime spending
- Formatted in Indian Rupees (₹)
- Gradient background for emphasis
- Shows 2 decimal places
- Includes explanatory note about the function

**Display:**
```
┌─────────────────────────────────────────────────┐
│ 🔺 TOTAL LIFETIME SPENDING                      │
│                                                  │
│ ₹8,000.00                                        │
│                                                  │
│ Your complete purchase history at a glance      │
│ ─────────────────────────────────────────────   │
│ Calculated using get_user_lifetime_spending()   │
└─────────────────────────────────────────────────┘
```

## Installation

```bash
# Install the function
sudo mysql event_management_system < install_lifetime_spending_function.sql

# Verify installation
mysql event_management_system -e "SELECT get_user_lifetime_spending(1);"
```

## Testing

```sql
-- Test with different user IDs
SELECT get_user_lifetime_spending(1);  -- User 1's spending
SELECT get_user_lifetime_spending(2);  -- User 2's spending

-- Check individual orders for verification
SELECT user_id, SUM(total_price) as total_spent
FROM orders
WHERE user_id = 1
GROUP BY user_id;
```

## Key Benefits

✅ **Single Source of Truth** - One function calculates spending consistently  
✅ **Performance** - Simple SUM query with index on user_id  
✅ **Reusable** - Can be used in reports, analytics, or other pages  
✅ **Accurate** - Directly sums from orders table  
✅ **User-Friendly** - Large, prominent display on profile page

## Files Modified/Created

1. `install_lifetime_spending_function.sql` - Standalone installer
2. `install_functions_procedures.sql` - Added Function #6
3. `lib/dbFunctions.js` - Added `getUserLifetimeSpending()` wrapper
4. `app/profile/page.js` - Updated UI with featured spending card

**Last Updated:** November 4, 2025
