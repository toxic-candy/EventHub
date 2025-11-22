-- ==========================================
-- EMAIL AUDIT TRIGGER - MANUAL INSTALLATION
-- ==========================================
-- 
-- This script adds the email change audit functionality
-- Run this file after your main database schema is created
--
-- Usage:
--   mysql -u your_username -p event_management_system < install_email_audit.sql
--

USE event_management_system;

-- Step 1: Create the user_audit table
-- This table stores all email change history
CREATE TABLE IF NOT EXISTS user_audit (
    audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    old_email VARCHAR(100) NOT NULL,
    new_email VARCHAR(100) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_changed_at (changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 2: Drop existing trigger if it exists
DROP TRIGGER IF EXISTS before_user_email_update;

-- Step 3: Create the email audit trigger
DELIMITER //
CREATE TRIGGER before_user_email_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    -- Only log if email has actually changed
    IF OLD.email != NEW.email THEN
        INSERT INTO user_audit (user_id, old_email, new_email)
        VALUES (OLD.user_id, OLD.email, NEW.email);
    END IF;
END//
DELIMITER ;

-- Step 4: Verify installation
SELECT '✅ user_audit table created successfully' AS Status;

SELECT 
    TABLE_NAME as 'Table',
    TABLE_ROWS as 'Rows',
    CREATE_TIME as 'Created'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'event_management_system'
    AND TABLE_NAME = 'user_audit';

SELECT '✅ before_user_email_update trigger created successfully' AS Status;

SELECT 
    TRIGGER_NAME as 'Trigger Name',
    EVENT_MANIPULATION as 'Event',
    EVENT_OBJECT_TABLE as 'Table',
    ACTION_TIMING as 'Timing',
    ACTION_STATEMENT as 'Action'
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'event_management_system'
    AND TRIGGER_NAME = 'before_user_email_update';

-- Step 5: Display summary
SELECT '
==========================================
✅ EMAIL AUDIT SYSTEM INSTALLED
==========================================

Components Created:
- user_audit table
- before_user_email_update trigger

What This Does:
Every time a user changes their email address,
the old email and change timestamp are automatically
saved to the user_audit table for security.

Test It:
UPDATE users SET email = ''newemail@test.com'' WHERE user_id = 1;
SELECT * FROM user_audit;

Next Steps:
1. Start your application: npm run dev
2. Go to /profile/edit
3. Change your email
4. View history at /profile/audit-log

==========================================
' AS 'Installation Complete';
