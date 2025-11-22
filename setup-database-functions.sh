#!/bin/bash

# Event Management System - Database Functions Setup Script
# This script installs all MySQL functions, triggers, and stored procedures

echo "==========================================="
echo "Event Management System"
echo "Database Functions & Triggers Setup"
echo "==========================================="
echo ""

# Database credentials
DB_USER="eventhub"
DB_NAME="event_management_system"
SQL_FILE="database_functions_triggers.sql"

echo "This script will install:"
echo "  ✓ 5 MySQL Functions"
echo "  ✓ 5 Stored Procedures"  
echo "  ✓ 6 Triggers"
echo ""

# Check if SQL file exists
if [ ! -f "$SQL_FILE" ]; then
    echo "❌ Error: $SQL_FILE not found!"
    echo "Please ensure you're in the event-management directory"
    exit 1
fi

echo "📂 SQL file found: $SQL_FILE"
echo ""

# Prompt for password
echo "🔐 Enter MySQL password for user '$DB_USER':"
read -s DB_PASS
echo ""

# Execute SQL file
echo "⚙️  Installing functions, procedures, and triggers..."
mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" < "$SQL_FILE" 2>&1

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation successful!"
    echo ""
    
    # Show installed items
    echo "📊 Verifying installation..."
    echo ""
    
    # Count functions
    FUNC_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -se "SELECT COUNT(*) FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = '$DB_NAME' AND ROUTINE_TYPE = 'FUNCTION';" 2>/dev/null)
    echo "  Functions installed: $FUNC_COUNT"
    
    # Count procedures
    PROC_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -se "SELECT COUNT(*) FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = '$DB_NAME' AND ROUTINE_TYPE = 'PROCEDURE';" 2>/dev/null)
    echo "  Procedures installed: $PROC_COUNT"
    
    # Count triggers
    TRIG_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -se "SELECT COUNT(*) FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = '$DB_NAME';" 2>/dev/null)
    echo "  Triggers installed: $TRIG_COUNT"
    
    echo ""
    echo "==========================================="
    echo "✨ Setup Complete!"
    echo "==========================================="
    echo ""
    echo "Next steps:"
    echo "  1. Restart your Next.js dev server: npm run dev"
    echo "  2. Visit /events/[id] to see event statistics"
    echo "  3. Visit /admin/analytics for popular events"
    echo "  4. Visit /profile to see customer stats"
    echo ""
    echo "📖 Documentation: DATABASE_INTEGRATION_GUIDE.md"
    
else
    echo ""
    echo "❌ Installation failed!"
    echo "Please check the error messages above"
    echo ""
    echo "Common issues:"
    echo "  • Wrong password"
    echo "  • User doesn't have CREATE FUNCTION/TRIGGER privileges"
    echo "  • MySQL version too old (requires 5.7+)"
    exit 1
fi
