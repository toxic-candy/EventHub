#!/bin/bash

# Setup Email Audit Trigger
# This script adds the email change audit trigger to your database

echo "========================================"
echo "Email Audit Trigger Setup"
echo "========================================"
echo ""

# Database configuration
DB_NAME="event_management_system"
DB_USER="eventhub"
DB_PASSWORD="eventhub123"

echo "This script will:"
echo "1. Create the user_audit table"
echo "2. Add the before_user_email_update trigger"
echo "3. Verify the installation"
echo ""

read -p "Press Enter to continue or Ctrl+C to cancel..."

echo ""
echo "Creating user_audit table and trigger..."

mysql -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" << 'EOF'

-- Create user_audit table
CREATE TABLE IF NOT EXISTS user_audit (
    audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    old_email VARCHAR(100) NOT NULL,
    new_email VARCHAR(100) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_changed_at (changed_at)
);

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS before_user_email_update;

-- Create the email audit trigger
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

-- Verify installation
SELECT 'Trigger created successfully!' as Status;

SELECT 
    TRIGGER_NAME as 'Trigger Name',
    EVENT_MANIPULATION as 'Event',
    EVENT_OBJECT_TABLE as 'Table',
    ACTION_TIMING as 'Timing'
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'event_management_system'
    AND TRIGGER_NAME = 'before_user_email_update';

EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "✅ Installation Successful!"
    echo "========================================"
    echo ""
    echo "The following have been created:"
    echo "✓ user_audit table"
    echo "✓ before_user_email_update trigger"
    echo ""
    echo "Now when users change their email address:"
    echo "• Old email will be saved in user_audit table"
    echo "• Change timestamp will be recorded"
    echo "• Users can view their email history at /profile/audit-log"
    echo ""
    echo "You can now start your application:"
    echo "  cd event-management && npm run dev"
    echo ""
else
    echo ""
    echo "========================================"
    echo "❌ Installation Failed"
    echo "========================================"
    echo ""
    echo "Please check:"
    echo "• MySQL is running"
    echo "• Database credentials are correct"
    echo "• User has proper permissions"
    echo ""
fi
