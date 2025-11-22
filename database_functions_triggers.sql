-- Database Functions, Triggers, and Stored Procedures
-- Event Management System
-- Run this file after creating the main database schema

USE event_management_system;

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Function 1: Calculate available seats for an event
DELIMITER //
DROP FUNCTION IF EXISTS get_available_seats//
CREATE FUNCTION get_available_seats(event_id_param INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE total_capacity INT DEFAULT 0;
    DECLARE booked_seats INT DEFAULT 0;
    
    -- Get venue capacity
    SELECT COALESCE(v.capacity, 0) INTO total_capacity
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    WHERE e.event_id = event_id_param;
    
    -- Get booked tickets count
    SELECT COUNT(*) INTO booked_seats
    FROM ticket t
    INNER JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE t.event_id = event_id_param;
    
    RETURN total_capacity - booked_seats;
END//
DELIMITER ;

-- Function 2: Calculate total revenue for an event
DELIMITER //
DROP FUNCTION IF EXISTS get_event_revenue//
CREATE FUNCTION get_event_revenue(event_id_param INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE total_revenue DECIMAL(10,2) DEFAULT 0.00;
    
    SELECT COALESCE(SUM(t.price), 0.00) INTO total_revenue
    FROM ticket t
    INNER JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE t.event_id = event_id_param;
    
    RETURN total_revenue;
END//
DELIMITER ;

-- Function 3: Get customer order count
DELIMITER //
DROP FUNCTION IF EXISTS get_customer_order_count//
CREATE FUNCTION get_customer_order_count(user_id_param INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE order_count INT DEFAULT 0;
    
    SELECT COUNT(*) INTO order_count
    FROM orders
    WHERE user_id = user_id_param;
    
    RETURN order_count;
END//
DELIMITER ;

-- Function 4: Check if event is sold out
DELIMITER //
DROP FUNCTION IF EXISTS is_event_sold_out//
CREATE FUNCTION is_event_sold_out(event_id_param INT)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE available INT;
    SET available = get_available_seats(event_id_param);
    RETURN available <= 0;
END//
DELIMITER ;

-- Function 5: Get event status (Upcoming, Ongoing, Completed)
DELIMITER //
DROP FUNCTION IF EXISTS get_event_status//
CREATE FUNCTION get_event_status(event_id_param INT)
RETURNS VARCHAR(20)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE event_datetime DATETIME;
    DECLARE status_text VARCHAR(20);
    
    SELECT CONCAT(event_date, ' ', event_time) INTO event_datetime
    FROM event
    WHERE event_id = event_id_param;
    
    IF event_datetime > NOW() THEN
        SET status_text = 'Upcoming';
    ELSEIF event_datetime < DATE_SUB(NOW(), INTERVAL 3 HOUR) THEN
        SET status_text = 'Completed';
    ELSE
        SET status_text = 'Ongoing';
    END IF;
    
    RETURN status_text;
END//
DELIMITER ;

-- ==========================================
-- STORED PROCEDURES
-- ==========================================

-- Procedure 1: Get comprehensive event statistics
DELIMITER //
DROP PROCEDURE IF EXISTS get_event_stats//
CREATE PROCEDURE get_event_stats(IN event_id_param INT)
BEGIN
    SELECT 
        e.event_id,
        e.name AS event_name,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        v.capacity AS total_capacity,
        get_available_seats(e.event_id) AS available_seats,
        get_event_revenue(e.event_id) AS total_revenue,
        COUNT(DISTINCT ot.order_id) AS total_bookings,
        COUNT(DISTINCT t.ticket_id) AS total_tickets,
        get_event_status(e.event_id) AS event_status,
        is_event_sold_out(e.event_id) AS is_sold_out
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE e.event_id = event_id_param
    GROUP BY e.event_id;
END//
DELIMITER ;

-- Procedure 2: Get customer statistics
DELIMITER //
DROP PROCEDURE IF EXISTS get_customer_stats//
CREATE PROCEDURE get_customer_stats(IN user_id_param INT)
BEGIN
    SELECT 
        u.user_id,
        u.name,
        u.email,
        u.registration_date,
        get_customer_order_count(u.user_id) AS total_orders,
        COALESCE(SUM(o.total_price), 0.00) AS total_spent,
        COUNT(DISTINCT ot.ticket_id) AS total_tickets,
        MAX(o.order_date) AS last_order_date
    FROM users u
    LEFT JOIN orders o ON u.user_id = o.user_id
    LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
    WHERE u.user_id = user_id_param
    GROUP BY u.user_id;
END//
DELIMITER ;

-- Procedure 3: Get venue utilization report
DELIMITER //
DROP PROCEDURE IF EXISTS get_venue_utilization//
CREATE PROCEDURE get_venue_utilization(IN venue_id_param INT)
BEGIN
    SELECT 
        v.venue_id,
        v.name AS venue_name,
        v.capacity,
        COUNT(DISTINCT e.event_id) AS total_events,
        COUNT(DISTINCT CASE 
            WHEN e.event_date >= CURDATE() THEN e.event_id 
        END) AS upcoming_events,
        COALESCE(SUM(get_event_revenue(e.event_id)), 0.00) AS total_revenue
    FROM venue v
    LEFT JOIN event e ON v.venue_id = e.venue_id
    WHERE v.venue_id = venue_id_param
    GROUP BY v.venue_id;
END//
DELIMITER ;

-- Procedure 4: Get popular events (by bookings)
DELIMITER //
DROP PROCEDURE IF EXISTS get_popular_events//
CREATE PROCEDURE get_popular_events(IN limit_count INT)
BEGIN
    SELECT 
        e.event_id,
        e.name,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        COUNT(DISTINCT ot.order_id) AS booking_count,
        get_event_revenue(e.event_id) AS revenue,
        get_available_seats(e.event_id) AS available_seats,
        get_event_status(e.event_id) AS status
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE e.event_date >= CURDATE()
    GROUP BY e.event_id
    ORDER BY booking_count DESC
    LIMIT limit_count;
END//
DELIMITER ;

-- Procedure 5: Search events by criteria
DELIMITER //
DROP PROCEDURE IF EXISTS search_events//
CREATE PROCEDURE search_events(
    IN search_term VARCHAR(255),
    IN city_filter VARCHAR(50),
    IN date_from DATE,
    IN date_to DATE
)
BEGIN
    SELECT 
        e.event_id,
        e.name,
        e.description,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        v.city,
        get_available_seats(e.event_id) AS available_seats,
        get_event_status(e.event_id) AS status
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    WHERE 
        (search_term IS NULL OR e.name LIKE CONCAT('%', search_term, '%') 
         OR e.description LIKE CONCAT('%', search_term, '%'))
        AND (city_filter IS NULL OR v.city = city_filter)
        AND (date_from IS NULL OR e.event_date >= date_from)
        AND (date_to IS NULL OR e.event_date <= date_to)
    ORDER BY e.event_date ASC;
END//
DELIMITER ;

-- Procedure 6: Get all events for a specific venue
DELIMITER //
DROP PROCEDURE IF EXISTS get_events_by_venue//
CREATE PROCEDURE get_events_by_venue(IN venue_id_param INT)
BEGIN
    SELECT 
        e.event_id,
        e.name AS event_name,
        e.description,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        v.address,
        v.city,
        v.state,
        v.capacity,
        get_available_seats(e.event_id) AS available_seats,
        get_event_status(e.event_id) AS event_status,
        COUNT(DISTINCT ot.order_id) AS total_bookings,
        get_event_revenue(e.event_id) AS total_revenue
    FROM event e
    INNER JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE v.venue_id = venue_id_param
    GROUP BY e.event_id
    ORDER BY e.event_date ASC, e.event_time ASC;
END//
DELIMITER ;

-- ==========================================
-- TRIGGERS
-- ==========================================

-- Trigger 1: Automatically update order total when ticket is added
DELIMITER //
DROP TRIGGER IF EXISTS after_order_ticket_insert//
CREATE TRIGGER after_order_ticket_insert
AFTER INSERT ON order_ticket
FOR EACH ROW
BEGIN
    DECLARE ticket_price DECIMAL(10,2);
    
    -- Get the ticket price
    SELECT price INTO ticket_price
    FROM ticket
    WHERE ticket_id = NEW.ticket_id;
    
    -- Update the order total
    UPDATE orders 
    SET total_price = total_price + ticket_price
    WHERE order_id = NEW.order_id;
END//
DELIMITER ;

-- Trigger 2: Log when a new event is created
DELIMITER //
DROP TRIGGER IF EXISTS after_event_insert//
CREATE TRIGGER after_event_insert
AFTER INSERT ON event
FOR EACH ROW
BEGIN
    -- Create audit log table if it doesn't exist
    CREATE TABLE IF NOT EXISTS event_audit_log (
        log_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        event_id INT UNSIGNED,
        action VARCHAR(50),
        event_name VARCHAR(150),
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    INSERT INTO event_audit_log (event_id, action, event_name)
    VALUES (NEW.event_id, 'CREATED', NEW.name);
END//
DELIMITER ;

-- Trigger 3: Log when an event is deleted
DELIMITER //
DROP TRIGGER IF EXISTS before_event_delete//
CREATE TRIGGER before_event_delete
BEFORE DELETE ON event
FOR EACH ROW
BEGIN
    -- Create audit log table if it doesn't exist
    CREATE TABLE IF NOT EXISTS event_audit_log (
        log_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        event_id INT UNSIGNED,
        action VARCHAR(50),
        event_name VARCHAR(150),
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    INSERT INTO event_audit_log (event_id, action, event_name)
    VALUES (OLD.event_id, 'DELETED', OLD.name);
END//
DELIMITER ;

-- Trigger 4: Validate ticket price before insert
DELIMITER //
DROP TRIGGER IF EXISTS before_ticket_insert//
CREATE TRIGGER before_ticket_insert
BEFORE INSERT ON ticket
FOR EACH ROW
BEGIN
    -- Ensure price is not negative
    IF NEW.price < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Ticket price cannot be negative';
    END IF;
    
    -- Ensure price is not too high (sanity check)
    IF NEW.price > 1000000 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Ticket price exceeds maximum allowed value';
    END IF;
END//
DELIMITER ;

-- Trigger 5: Prevent booking if event is in the past
DELIMITER //
DROP TRIGGER IF EXISTS before_order_insert//
CREATE TRIGGER before_order_insert
BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
    DECLARE has_past_event INT DEFAULT 0;
    
    -- This will be checked after tickets are associated
    -- For now, just ensure total_price is not negative
    IF NEW.total_price < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Order total cannot be negative';
    END IF;
END//
DELIMITER ;

-- Trigger 6: Update event audit log when event is modified
DELIMITER //
DROP TRIGGER IF EXISTS after_event_update//
CREATE TRIGGER after_event_update
AFTER UPDATE ON event
FOR EACH ROW
BEGIN
    IF OLD.name != NEW.name OR OLD.event_date != NEW.event_date OR OLD.event_time != NEW.event_time THEN
        INSERT INTO event_audit_log (event_id, action, event_name)
        VALUES (NEW.event_id, 'UPDATED', NEW.name);
    END IF;
END//
DELIMITER ;

-- Trigger 7: Log user email changes for security and account recovery
DELIMITER //
DROP TRIGGER IF EXISTS before_user_email_update//
CREATE TRIGGER before_user_email_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    -- Create user_audit table if it doesn't exist
    CREATE TABLE IF NOT EXISTS user_audit (
        audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        old_email VARCHAR(100) NOT NULL,
        new_email VARCHAR(100) NOT NULL,
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_changed_at (changed_at)
    );
    
    -- Only log if email has actually changed
    IF OLD.email != NEW.email THEN
        INSERT INTO user_audit (user_id, old_email, new_email)
        VALUES (OLD.user_id, OLD.email, NEW.email);
    END IF;
END//
DELIMITER ;

-- ==========================================
-- VERIFICATION QUERIES
-- ==========================================

-- Show all created functions
SELECT 
    ROUTINE_NAME as 'Function Name',
    ROUTINE_TYPE as 'Type',
    DATA_TYPE as 'Return Type'
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'event_management_system' 
    AND ROUTINE_TYPE = 'FUNCTION';

-- Show all created procedures
SELECT 
    ROUTINE_NAME as 'Procedure Name',
    ROUTINE_TYPE as 'Type'
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'event_management_system' 
    AND ROUTINE_TYPE = 'PROCEDURE';

-- Show all created triggers
SELECT 
    TRIGGER_NAME as 'Trigger Name',
    EVENT_MANIPULATION as 'Event',
    EVENT_OBJECT_TABLE as 'Table',
    ACTION_TIMING as 'Timing'
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'event_management_system'
ORDER BY EVENT_OBJECT_TABLE, ACTION_TIMING, EVENT_MANIPULATION;
