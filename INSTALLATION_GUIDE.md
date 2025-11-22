# Quick Installation Guide - Email Audit System

## What You Got

I've implemented a complete **Email Change Audit System** for your event management application with:

### ✅ Database Components
- **Trigger:** `before_user_email_update` - Automatically logs email changes
- **Table:** `user_audit` - Stores email change history

### ✅ User Interface
- **Edit Profile Page** (`/profile/edit`) - Update name, email, password
- **Audit Log Viewer** (`/profile/audit-log`) - View email change history
- **Updated Profile Page** - Added "Edit Profile" and "View Email History" buttons

### ✅ Backend APIs
- `PUT /api/profile/update` - Update user profile
- `GET /api/profile/audit-log` - Fetch email change history

---

## Installation Steps

### Step 1: Install Database Trigger

You have **two options**:

#### Option A: Use the Standalone SQL File (Recommended)

```bash
cd /home/bruh/Documents/event-management-system/event-management

# Replace 'your_username' with your MySQL username
mysql -u your_username -p event_management_system < install_email_audit.sql
```

#### Option B: Run the Complete Database Functions File

```bash
mysql -u your_username -p event_management_system < database_functions_triggers.sql
```

### Step 2: Verify Installation

Connect to MySQL and check:

```bash
mysql -u your_username -p event_management_system
```

Then run:

```sql
-- Check if table exists
SHOW TABLES LIKE 'user_audit';

-- Check if trigger exists
SHOW TRIGGERS WHERE `Trigger` = 'before_user_email_update';
```

You should see:
- `user_audit` table
- `before_user_email_update` trigger

### Step 3: Install bcryptjs Package

```bash
cd /home/bruh/Documents/event-management-system/event-management
npm install bcryptjs
```

### Step 4: Start Your Application

```bash
npm run dev
```

---

## Test the Feature

1. **Open your browser** and go to: `http://localhost:3000/profile`

2. **Click "Edit Profile"** button

3. **Change your email address** and save

4. **Click "View Email History"** link

5. **See the logged change** in the audit log table

---

## How It Works

```
User Changes Email
        ↓
   API Validates
        ↓
Updates users table
        ↓
Trigger Fires Automatically
        ↓
Old email saved to user_audit
        ↓
User can view history
```

---

## File Locations

All files are in: `/home/bruh/Documents/event-management-system/event-management/`

### Created Files:
```
app/
├── profile/
│   ├── edit/page.js              ← Edit profile form
│   └── audit-log/page.js         ← Email history viewer
└── api/
    └── profile/
        ├── update/route.js       ← Update API
        └── audit-log/route.js    ← Audit log API

database_functions_triggers.sql   ← Updated with Trigger #7
install_email_audit.sql           ← Standalone installer
setup-email-audit-trigger.sh      ← Bash installer
EMAIL_AUDIT_DOCUMENTATION.md      ← Full documentation
EMAIL_AUDIT_SUMMARY.md            ← Feature summary
```

---

## Quick Reference

### SQL Commands

**View audit log:**
```sql
SELECT * FROM user_audit ORDER BY changed_at DESC;
```

**View specific user's history:**
```sql
SELECT * FROM user_audit WHERE user_id = 1;
```

**Count total email changes:**
```sql
SELECT COUNT(*) FROM user_audit;
```

### Application Routes

- `/profile` - User profile page
- `/profile/edit` - Edit profile form
- `/profile/audit-log` - Email change history

---

## Troubleshooting

### Can't Install SQL?

1. **Find your MySQL username:**
   ```bash
   mysql --help | grep -A 1 "Default options"
   ```

2. **Check if MySQL is running:**
   ```bash
   systemctl status mysql
   # or
   systemctl status mariadb
   ```

3. **Try with sudo:**
   ```bash
   sudo mysql event_management_system < install_email_audit.sql
   ```

### Application Errors?

1. **Check if bcryptjs is installed:**
   ```bash
   npm list bcryptjs
   ```

2. **Restart the dev server:**
   ```bash
   npm run dev
   ```

3. **Clear browser cache and reload**

---

## Need Help?

- Read: `EMAIL_AUDIT_DOCUMENTATION.md` for detailed documentation
- Read: `EMAIL_AUDIT_SUMMARY.md` for feature overview
- Check browser console for frontend errors
- Check terminal for backend errors

---

## Summary

Your email audit system is ready! Just:

1. ✅ Run `install_email_audit.sql` in MySQL
2. ✅ Run `npm install bcryptjs`
3. ✅ Run `npm run dev`
4. ✅ Test at `/profile/edit`

That's it! 🎉
