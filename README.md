# EventHub - Event Management System

## Project Overview

EventHub is a comprehensive event management system built with Next.js 16, featuring a modern dark-themed UI, user authentication, and a complete booking system. The application allows users to discover events, purchase tickets, and administrators to manage events, venues, speakers, and orders.

**Team Members:**
- PES2UG23CS699
- PES2UG23CS710

## Features Implemented

### ✅ Core Features

1. **User Authentication**
   - User registration with email and password
   - Secure login using NextAuth.js
   - Role-based access control (Admin/Customer)
   - Password hashing with bcrypt

2. **Event Management**
   - Browse upcoming events with search functionality
   - View detailed event information
   - Event listings with venue and speaker details
   - Dynamic event cards with pricing information

3. **Ticket Booking System**
   - Multiple ticket types per event
   - Seat allocation (where applicable)
   - Price comparison
   - Secure booking process

4. **Database Integration**
   - MySQL database with proper relationships
   - Connection pooling for performance
   - Prepared statements to prevent SQL injection
   - Complete ER diagram implementation

5. **Modern UI/UX**
   - Responsive design for all devices
   - Dark theme with professional aesthetics
   - Smooth animations and transitions
   - Intuitive navigation

## Technology Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **Tailwind CSS 4** - Utility-first CSS framework
- **React Icons** - Icon library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **MySQL 2** - Database driver
- **NextAuth.js** - Authentication
- **bcryptjs** - Password hashing

### Tools & Libraries
- **date-fns** - Date formatting
- **ESLint** - Code linting

## Database Schema

The application uses the following database structure based on the provided ER diagram:

### Tables

1. **users** - User accounts
2. **venue** - Event venues
3. **event** - Events
4. **speaker** - Event speakers
5. **event_speaker** - Many-to-many relationship
6. **ticket** - Event tickets
7. **orders** - User orders
8. **order_ticket** - Many-to-many relationship
9. **payment** - Payment records

Refer to `dbms 1(1).sql` for complete schema definition.

## Installation & Setup

### Prerequisites

- Node.js 18+ 
- MySQL 8+
- npm or yarn

### Step 1: Clone and Install Dependencies

```bash
cd event-management
npm install
```

### Step 2: Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE event_management_system;
```

2. Run the SQL script from `dbms 1(1).sql`:
```bash
mysql -u root -p event_management_system < ../dbms\ 1\(1\).sql
```

### Step 3: Environment Configuration

Create `.env.local` file with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=event_management_system

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

To generate a secure `NEXTAUTH_SECRET`, run:
```bash
openssl rand -base64 32
```

### Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Guide

### For Customers

1. **Registration** - Create account at /register
2. **Login** - Access account at /login
3. **Browse Events** - View all events at /events
4. **Book Tickets** - Select tickets and complete booking

### For Administrators

1. **Login** with admin credentials
2. **Manage Events** - Create/edit events
3. **Manage Venues & Speakers** - Add venues and speakers

## Key Features

- **Responsive Design** - Works on all devices
- **Dark Theme** - Professional dark UI
- **Secure Authentication** - JWT-based auth
- **Database Optimization** - Connection pooling and prepared statements
- **Error Handling** - User-friendly error messages

## Deployment

```bash
npm run build
npm start
```

Ensure environment variables are set for production.

## License

Educational project for DBMS course.

---

**Version:** 1.0.0  
**Last Updated:** November 2025

