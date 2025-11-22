# Email Change Audit System

## Overview

The Email Change Audit System automatically logs all email address changes for security and account recovery purposes. This feature is implemented using a MySQL trigger that activates before any email update in the `users` table.

## Database Components

### 1. User Audit Table

```sql
CREATE TABLE user_audit (
    audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    old_email VARCHAR(100) NOT NULL,
    new_email VARCHAR(100) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_changed_at (changed_at)
);
```

**Fields:**
- `audit_id`: Auto-incrementing primary key
- `user_id`: Reference to the user who changed their email
- `old_email`: The previous email address
- `new_email`: The new email address
- `changed_at`: Timestamp of when the change occurred

### 2. Email Audit Trigger

```sql
CREATE TRIGGER before_user_email_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF OLD.email != NEW.email THEN
        INSERT INTO user_audit (user_id, old_email, new_email)
        VALUES (OLD.user_id, OLD.email, NEW.email);
    END IF;
END;
```

**How it works:**
1. Trigger fires **before** any UPDATE on the `users` table
2. Checks if the email has actually changed (`OLD.email != NEW.email`)
3. If changed, automatically inserts a record into `user_audit` table
4. Records the user ID, old email, new email, and timestamp

## Application Features

### 1. Edit Profile Page (`/profile/edit`)

**Features:**
- Update name and email address
- Change password (requires current password)
- Real-time validation
- Success/error notifications
- Automatic session update

**Security:**
- Email changes are logged automatically by the trigger
- Password changes require current password verification
- Passwords are hashed using bcrypt
- Users can only edit their own profiles

### 2. Email Audit Log Viewer (`/profile/audit-log`)

**Features:**
- View complete email change history
- See old and new email addresses
- Timestamps for each change
- Statistics (total changes, last changed date)
- Current email address display

**Access Control:**
- Users can only view their own email history
- Admins can view all users' email histories (via API)

### 3. API Endpoints

#### Update Profile
```
PUT /api/profile/update
```

**Request Body:**
```json
{
  "userId": 1,
  "name": "John Doe",
  "email": "newemail@example.com",
  "currentPassword": "optional",
  "newPassword": "optional"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully! Email change has been logged for security."
}
```

#### View Audit Log
```
GET /api/profile/audit-log?userId=1
```

**Response:**
```json
{
  "success": true,
  "auditLog": [
    {
      "audit_id": 1,
      "user_id": 1,
      "old_email": "old@example.com",
      "new_email": "new@example.com",
      "changed_at": "2025-11-04T10:30:00.000Z",
      "user_name": "John Doe"
    }
  ]
}
```

## Installation

### Quick Install

Run the automated setup script:

```bash
cd event-management
./setup-email-audit-trigger.sh
```

### Manual Install

1. **Run the SQL script:**

```bash
mysql -u eventhub -p event_management_system < database_functions_triggers.sql
```

2. **Or manually execute:**

```sql
USE event_management_system;

-- Create table
CREATE TABLE IF NOT EXISTS user_audit (
    audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    old_email VARCHAR(100) NOT NULL,
    new_email VARCHAR(100) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_changed_at (changed_at)
);

-- Create trigger
DROP TRIGGER IF EXISTS before_user_email_update;
DELIMITER //
CREATE TRIGGER before_user_email_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF OLD.email != NEW.email THEN
        INSERT INTO user_audit (user_id, old_email, new_email)
        VALUES (OLD.user_id, OLD.email, NEW.email);
    END IF;
END//
DELIMITER ;
```

### Verification

Check if the trigger was created successfully:

```sql
SELECT 
    TRIGGER_NAME,
    EVENT_MANIPULATION,
    EVENT_OBJECT_TABLE,
    ACTION_TIMING
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'event_management_system'
    AND TRIGGER_NAME = 'before_user_email_update';
```

## Usage Examples

### For Users

1. **Edit Profile:**
   - Navigate to `/profile`
   - Click "Edit Profile" button
   - Update your email address
   - Save changes
   - Old email is automatically logged

2. **View Email History:**
   - Navigate to `/profile`
   - Click "View Email History" link
   - See all your email changes with timestamps

### For Developers

#### Test the Trigger

```sql
-- Update a user's email
UPDATE users 
SET email = 'newemail@example.com' 
WHERE user_id = 1;

-- Check the audit log
SELECT * FROM user_audit WHERE user_id = 1;
```

#### Query Audit Logs

```sql
-- Get all email changes for a user
SELECT 
    old_email,
    new_email,
    changed_at
FROM user_audit
WHERE user_id = 1
ORDER BY changed_at DESC;

-- Get recent email changes across all users
SELECT 
    ua.user_id,
    u.name,
    ua.old_email,
    ua.new_email,
    ua.changed_at
FROM user_audit ua
JOIN users u ON ua.user_id = u.user_id
ORDER BY ua.changed_at DESC
LIMIT 20;
```

## Security Benefits

1. **Account Recovery:**
   - Can verify previous email addresses
   - Helps in identity verification
   - Aids in account recovery processes

2. **Fraud Detection:**
   - Track suspicious email changes
   - Identify unauthorized access
   - Monitor account takeover attempts

3. **Compliance:**
   - Maintain audit trail for regulatory requirements
   - Track data changes for GDPR compliance
   - Provide transparency to users

4. **Debugging:**
   - Troubleshoot email delivery issues
   - Verify historical email addresses
   - Track user migrations

## Best Practices

1. **Regular Monitoring:**
   - Review email changes periodically
   - Set up alerts for suspicious patterns
   - Monitor for rapid email changes

2. **Data Retention:**
   - Consider implementing a retention policy
   - Archive old audit logs if needed
   - Balance security with privacy requirements

3. **User Communication:**
   - Notify users when email changes occur
   - Send confirmation emails to both old and new addresses
   - Provide easy access to audit history

4. **Admin Tools:**
   - Create admin dashboard for monitoring
   - Implement bulk audit log exports
   - Add filtering and search capabilities

## File Structure

```
event-management/
├── app/
│   ├── profile/
│   │   ├── page.js                    # Profile page with view/edit links
│   │   ├── edit/
│   │   │   └── page.js                # Edit profile form
│   │   └── audit-log/
│   │       └── page.js                # Email audit log viewer
│   └── api/
│       └── profile/
│           ├── update/
│           │   └── route.js           # Profile update API
│           └── audit-log/
│               └── route.js           # Audit log API
├── database_functions_triggers.sql    # Includes email audit trigger
└── setup-email-audit-trigger.sh       # Automated setup script
```

## Troubleshooting

### Trigger Not Working

1. **Check if trigger exists:**
   ```sql
   SHOW TRIGGERS FROM event_management_system;
   ```

2. **Verify user permissions:**
   ```sql
   SHOW GRANTS FOR 'eventhub'@'localhost';
   ```

3. **Check for errors:**
   ```sql
   SHOW WARNINGS;
   ```

### Table Not Created

1. **Manually create the table:**
   ```sql
   CREATE TABLE user_audit (
       audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
       user_id INT UNSIGNED NOT NULL,
       old_email VARCHAR(100) NOT NULL,
       new_email VARCHAR(100) NOT NULL,
       changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       INDEX idx_user_id (user_id),
       INDEX idx_changed_at (changed_at)
   );
   ```

### API Errors

1. **Check database connection in `.env`**
2. **Verify session authentication**
3. **Check browser console for errors**
4. **Review server logs**

## Future Enhancements

- [ ] Email notifications on email change
- [ ] Admin dashboard for monitoring all email changes
- [ ] Export audit logs to CSV
- [ ] Advanced filtering and search
- [ ] Email verification before change confirmation
- [ ] Two-factor authentication integration
- [ ] Automatic rollback on suspicious activity

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review MySQL error logs
3. Verify all files are correctly installed
4. Test with a simple email change

## License

This feature is part of the Event Management System project.
