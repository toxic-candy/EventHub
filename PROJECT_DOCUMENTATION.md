# EventHub - Complete Project Documentation

## Executive Summary

EventHub is a full-stack event management web application that enables users to discover, browse, and book tickets for various events. Built with Next.js 16 and MySQL, it features a modern dark-themed interface, secure authentication, and comprehensive event management capabilities.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Database Design](#database-design)
4. [Features & Functionality](#features--functionality)
5. [Technical Implementation](#technical-implementation)
6. [Security Measures](#security-measures)
7. [API Documentation](#api-documentation)
8. [User Guide](#user-guide)
9. [Admin Guide](#admin-guide)
10. [Deployment Guide](#deployment-guide)

---

## Project Overview

### Objectives

- Create a centralized platform for event discovery and ticket booking
- Implement secure user authentication and authorization
- Provide admin capabilities for event management
- Ensure responsive design for all devices
- Maintain high security and performance standards

### Team Members

- **PES2UG23CS699**
- **PES2UG23CS710**

### Technology Stack

**Frontend:**
- Next.js 16 (React framework)
- React 19
- Tailwind CSS 4
- React Icons

**Backend:**
- Next.js API Routes
- NextAuth.js for authentication
- MySQL 8+

**Development Tools:**
- Node.js 18+
- npm
- ESLint
- Git

---

## System Architecture

### Application Structure

```
┌─────────────────────────────────────────┐
│         Client Browser                   │
│  (React Components + Tailwind CSS)      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│         Next.js App Router               │
│  (Pages, API Routes, Middleware)        │
└──────────────┬──────────────────────────┘
               │
               ├──────────────┬────────────┐
               ▼              ▼            ▼
         ┌─────────┐    ┌─────────┐  ┌────────┐
         │NextAuth │    │API      │  │MySQL   │
         │Session  │    │Handlers │  │Database│
         └─────────┘    └─────────┘  └────────┘
```

### Component Hierarchy

```
App (Root Layout)
├── Navbar
├── Page Content
│   ├── Home Page
│   │   ├── Hero Section
│   │   ├── Features
│   │   └── Featured Events
│   ├── Events Page
│   │   ├── Search Bar
│   │   └── Event Cards
│   ├── Event Detail Page
│   │   ├── Event Info
│   │   ├── Speakers
│   │   └── Tickets
│   ├── Login Page
│   └── Register Page
└── Footer
```

---

## Database Design

### Entity-Relationship Diagram

The database follows the ER diagram provided in the project requirements.

### Tables Overview

#### 1. users
```sql
CREATE TABLE users (
    user_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    user_type ENUM('Admin','Customer') NOT NULL DEFAULT 'Customer',
    registration_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**Purpose:** Stores user account information with role-based access.

**Indexes:**
- PRIMARY KEY on user_id
- UNIQUE INDEX on email

#### 2. venue
```sql
CREATE TABLE venue (
    venue_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    capacity INT UNSIGNED NOT NULL
);
```

**Purpose:** Stores venue information for events.

#### 3. event
```sql
CREATE TABLE event (
    event_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    venue_id INT UNSIGNED DEFAULT NULL,
    CONSTRAINT fk_event_venue FOREIGN KEY (venue_id)
        REFERENCES venue(venue_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);
```

**Purpose:** Core event information.

**Relationships:**
- Many-to-One with venue
- One-to-Many with tickets
- Many-to-Many with speakers

#### 4. speaker
```sql
CREATE TABLE speaker (
    speaker_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    bio TEXT
);
```

**Purpose:** Stores speaker/presenter information.

#### 5. event_speaker (Junction Table)
```sql
CREATE TABLE event_speaker (
    event_id INT UNSIGNED NOT NULL,
    speaker_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (event_id, speaker_id),
    CONSTRAINT fk_es_event FOREIGN KEY (event_id)
        REFERENCES event(event_id) ON DELETE CASCADE,
    CONSTRAINT fk_es_speaker FOREIGN KEY (speaker_id)
        REFERENCES speaker(speaker_id) ON DELETE CASCADE
);
```

**Purpose:** Many-to-many relationship between events and speakers.

#### 6. ticket
```sql
CREATE TABLE ticket (
    ticket_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'General Admission',
    price DECIMAL(10,2) NOT NULL,
    seat_number VARCHAR(10),
    CONSTRAINT fk_ticket_event FOREIGN KEY (event_id)
        REFERENCES event(event_id) ON DELETE CASCADE
);
```

**Purpose:** Stores ticket information for events.

#### 7. orders
```sql
CREATE TABLE orders (
    order_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    order_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_price DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE CASCADE
);
```

**Purpose:** Stores order information.

#### 8. order_ticket (Junction Table)
```sql
CREATE TABLE order_ticket (
    order_id INT UNSIGNED NOT NULL,
    ticket_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (order_id, ticket_id),
    CONSTRAINT fk_ot_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_ot_ticket FOREIGN KEY (ticket_id)
        REFERENCES ticket(ticket_id) ON DELETE CASCADE
);
```

**Purpose:** Many-to-many relationship between orders and tickets.

#### 9. payment
```sql
CREATE TABLE payment (
    payment_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL UNIQUE,
    transaction_id VARCHAR(255) NOT NULL UNIQUE,
    payment_method ENUM('Credit Card','Debit Card','UPI','Net Banking') NOT NULL,
    payment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON DELETE CASCADE
);
```

**Purpose:** Stores payment transaction details.

### Relationships Summary

1. **users → orders** (One-to-Many)
2. **event → venue** (Many-to-One)
3. **event ↔ speaker** (Many-to-Many via event_speaker)
4. **event → ticket** (One-to-Many)
5. **orders ↔ ticket** (Many-to-Many via order_ticket)
6. **orders → payment** (One-to-One)

---

## Features & Functionality

### User Features

#### 1. Authentication
- **Registration**
  - Email and password-based signup
  - Automatic password hashing
  - Email uniqueness validation
  - Default customer role assignment

- **Login**
  - Secure credential verification
  - JWT-based session management
  - Persistent login state
  - Role-based redirects

#### 2. Event Discovery
- **Browse Events**
  - Grid layout of upcoming events
  - Event cards with key information
  - Visual hierarchy with images
  - Responsive design

- **Search & Filter**
  - Real-time search
  - City-based filtering
  - Date-based sorting

- **Event Details**
  - Complete event information
  - Venue details
  - Speaker profiles
  - Available tickets

#### 3. Ticket Booking
- **Ticket Selection**
  - View ticket types
  - Compare prices
  - Check seat availability
  - Select quantity

### Admin Features

#### 1. Event Management
- Create new events
- Edit existing events
- Delete events
- View event statistics

#### 2. Venue Management
- Add venues
- Update venue information
- Manage capacity

#### 3. Speaker Management
- Add speakers
- Edit speaker bios
- Assign to events

#### 4. Order Management
- View all orders
- Process refunds
- Generate reports

---

## Technical Implementation

### Authentication Flow

```javascript
// auth.js
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        // Verify user credentials
        // Return user object if valid
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Add custom fields to token
    },
    async session({ session, token }) {
      // Add custom fields to session
    }
  }
});
```

### Database Connection

```javascript
// lib/db.js
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});

export async function query(sql, params) {
  const [results] = await pool.execute(sql, params);
  return results;
}
```

### API Route Structure

```javascript
// app/api/events/route.js
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const events = await query('SELECT * FROM event');
    return NextResponse.json(events);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
```

### Component Architecture

```javascript
// components/EventCard.js
export default function EventCard({ event }) {
  return (
    <div className="bg-gray-800 rounded-lg">
      {/* Event information */}
    </div>
  );
}
```

---

## Advanced SQL Query Examples

The project demonstrates three types of advanced SQL queries as required:

### 1. Nested Queries (Subqueries)

**Location:** `/app/admin/page.js` - Dashboard Statistics

```sql
SELECT 
  (SELECT COUNT(*) FROM event) as total_events,
  (SELECT COUNT(*) FROM users WHERE user_type = 'Customer') as total_customers,
  (SELECT COUNT(*) FROM venue) as total_venues,
  (SELECT COALESCE(SUM(total_price), 0) FROM orders) as total_revenue,
  (SELECT COUNT(*) FROM orders) as total_orders
```

**Purpose:** Uses 5 nested SELECT subqueries to aggregate statistics from different tables in a single query.

### 2. Join Queries

**Location:** `/app/admin/page.js` - Recent Orders

```sql
SELECT o.order_id, o.order_date, o.total_price,
       u.name as customer_name, u.email,
       e.name as event_name
FROM orders o
JOIN users u ON o.user_id = u.user_id
LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
LEFT JOIN event e ON t.event_id = e.event_id
GROUP BY o.order_id
ORDER BY o.order_date DESC
LIMIT 10
```

**Purpose:** Joins 5 tables (orders, users, order_ticket, ticket, event) using INNER JOIN and LEFT JOIN to retrieve complete order information.

**Location:** `/app/orders/[orderId]/page.js` - Order Details

```sql
SELECT o.*, p.transaction_id, p.payment_method, p.payment_date,
       e.name as event_name, e.event_date, e.event_time,
       v.name as venue_name, v.address, v.city, v.state,
       COUNT(ot.ticket_id) as ticket_count
FROM orders o
LEFT JOIN payment p ON o.order_id = p.order_id
LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
LEFT JOIN event e ON t.event_id = e.event_id
LEFT JOIN venue v ON e.venue_id = v.venue_id
WHERE o.order_id = ? AND o.user_id = ?
GROUP BY o.order_id
```

### 3. Aggregate Queries

**Location:** `/app/page.js` - Featured Events with Minimum Price

```sql
SELECT e.*, v.name as venue_name, v.city,
       MIN(t.price) as min_price
FROM event e
LEFT JOIN venue v ON e.venue_id = v.venue_id
LEFT JOIN ticket t ON e.event_id = t.event_id
WHERE e.event_date >= CURDATE()
GROUP BY e.event_id
ORDER BY e.event_date ASC
LIMIT 6
```

**Aggregate Functions Used:** `MIN()`, `GROUP BY`

**Location:** `/app/orders/page.js` - User Orders with Ticket Count

```sql
SELECT o.*, p.transaction_id, p.payment_method,
       GROUP_CONCAT(DISTINCT t.type) as ticket_types,
       e.name as event_name, e.event_date,
       COUNT(ot.ticket_id) as ticket_count
FROM orders o
LEFT JOIN payment p ON o.order_id = p.order_id
LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
LEFT JOIN event e ON t.event_id = e.event_id
WHERE o.user_id = ?
GROUP BY o.order_id
ORDER BY o.order_date DESC
```

**Aggregate Functions Used:** `COUNT()`, `GROUP_CONCAT()`, `GROUP BY`, `ORDER BY`

**Location:** `/app/admin/page.js` - Upcoming Events with Ticket Count

```sql
SELECT e.event_id, e.name, e.event_date, e.event_time,
       v.name as venue_name,
       COUNT(t.ticket_id) as ticket_count
FROM event e
LEFT JOIN venue v ON e.venue_id = v.venue_id
LEFT JOIN ticket t ON e.event_id = t.event_id
WHERE e.event_date >= CURDATE()
GROUP BY e.event_id
ORDER BY e.event_date ASC
LIMIT 5
```

**Aggregate Functions Used:** `COUNT()`, `GROUP BY`, `ORDER BY`, `LIMIT`

### Query Type Summary

✅ **Nested Queries:** Demonstrated with multiple subqueries in SELECT clause  
✅ **Join Queries:** Extensive use of INNER JOIN and LEFT JOIN across multiple tables  
✅ **Aggregate Queries:** COUNT(), SUM(), MIN(), GROUP_CONCAT(), COALESCE() with GROUP BY  

---

## Security Measures

### 1. Password Security
- **Hashing:** bcrypt with 10 salt rounds
- **No Plain Text:** Passwords never stored or transmitted in plain text
- **Validation:** Minimum length requirements

### 2. SQL Injection Prevention
- **Prepared Statements:** All queries use parameterized inputs
- **Input Validation:** Type checking and sanitization
- **ORM Pattern:** Abstraction layer for database operations

### 3. Authentication Security
- **JWT Tokens:** Secure session management
- **HttpOnly Cookies:** Prevent XSS attacks
- **CSRF Protection:** Built-in NextAuth protection

### 4. Authorization
- **Role-Based Access:** Admin/Customer roles
- **Middleware Protection:** Route-level auth checks
- **API Guards:** Verify permissions on sensitive endpoints

### 5. Data Protection
- **Environment Variables:** Sensitive data in .env files
- **HTTPS Enforcement:** Production security
- **Error Handling:** No sensitive data in error messages

---

## API Documentation

### Authentication Endpoints

#### POST /api/register
Create new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "success": true,
  "userId": 1
}
```

#### POST /api/auth/signin
Authenticate user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Event Endpoints

#### GET /api/events
Retrieve all events.

**Query Parameters:**
- `search` (optional): Search term
- `city` (optional): Filter by city

**Response:**
```json
[
  {
    "event_id": 1,
    "name": "Annual Tech Summit 2025",
    "event_date": "2025-11-20",
    "event_time": "09:00:00",
    "venue_name": "Grand Convention Center",
    "min_price": 1500.00
  }
]
```

#### GET /api/events/[id]
Get event details.

**Response:**
```json
{
  "event_id": 1,
  "name": "Annual Tech Summit 2025",
  "description": "A summit for tech enthusiasts",
  "event_date": "2025-11-20",
  "event_time": "09:00:00",
  "venue_name": "Grand Convention Center",
  "speakers": [...],
  "tickets": [...]
}
```

---

## User Guide

### Getting Started

1. **Create Account**
   - Visit http://localhost:3000/register
   - Fill in your details
   - Click "Sign Up"

2. **Login**
   - Go to http://localhost:3000/login
   - Enter credentials
   - Access personalized features

3. **Browse Events**
   - Navigate to "Events" in menu
   - Use search bar to find events
   - Click event for details

4. **Book Tickets**
   - Select event
   - Choose ticket type
   - Click "Book Now"
   - Complete payment

---

## Admin Guide

### Managing Events

1. **Create Event**
   - Login as admin
   - Navigate to Admin panel
   - Click "Create Event"
   - Fill event details
   - Submit

2. **Edit Event**
   - Find event in list
   - Click "Edit"
   - Update information
   - Save changes

### Managing Venues

1. **Add Venue**
   - Go to Venues section
   - Click "Add New"
   - Enter venue details
   - Save

---

## Deployment Guide

### Production Checklist

- [ ] Database created and populated
- [ ] Environment variables set
- [ ] Dependencies installed
- [ ] Build successful
- [ ] SSL certificate configured
- [ ] Domain configured
- [ ] Backup strategy in place

### Build Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Start production server
npm start
```

### Environment Variables

```env
# Production Database
DB_HOST=production-db-host
DB_USER=production_user
DB_PASSWORD=secure_password
DB_NAME=event_management_system

# Production Auth
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=production_secret_key

# App URL
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## Conclusion

EventHub provides a comprehensive solution for event management with modern technologies, secure implementation, and user-friendly interface. The system is built with scalability, security, and performance in mind.

For support or questions, please contact the development team.

---

**Version:** 1.0.0  
**Date:** November 2025  
**Team:** PES2UG23CS699, PES2UG23CS710
