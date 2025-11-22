# EventHub Test Credentials

## Admin Account
Use this account to manage events, venues, speakers, and orders.

**Email:** `admin@eventhub.com`  
**Password:** `admin123`  
**Role:** Admin

### Admin Privileges:
- ✅ Create, edit, delete events
- ✅ Manage venues
- ✅ Add/remove speakers
- ✅ View all orders
- ✅ Access admin dashboard at `/admin`

---

## Customer Account
Use this account to test the booking flow.

**Email:** `customer@eventhub.com`  
**Password:** `admin123`  
**Role:** Customer

### Customer Privileges:
- ✅ Browse events
- ✅ Book tickets
- ✅ View own orders
- ❌ Cannot access admin features

---

## Existing Users in Database

| Name | Email | Role |
|------|-------|------|
| Admin User | admin@eventhub.com | Admin |
| Regular Customer | customer@eventhub.com | Customer |
| Admin User | admin@events.com | Admin |
| Vipul V H | vipul@example.com | Customer |
| Yaashvin SV | yaashvin@example.com | Customer |
| John Doe | john.d@example.com | Customer |
| Jane Smith | jane.s@example.com | Customer |
| Lamelo Ball | 123@123.com | Customer |

---

## Quick Start

1. **Login as Admin:**
   - Go to http://localhost:3000/login
   - Use `admin@eventhub.com` / `admin123`
   - Navigate to "Admin" in the navbar

2. **Test Customer Flow:**
   - Go to http://localhost:3000/login
   - Use `customer@eventhub.com` / `admin123`
   - Browse events and book tickets

---

**Note:** All passwords are hashed using bcrypt with 10 salt rounds.  
The default password for all test accounts is: `admin123`
