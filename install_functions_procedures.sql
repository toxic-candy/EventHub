-- ============================================
-- Install Functions and Procedures Only
-- (Without Triggers)
-- ============================================

USE event_management_system;

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function 1: Get Available Seats
DELIMITER //
DROP FUNCTION IF EXISTS get_available_seats//
CREATE FUNCTION get_available_seats(event_id_param INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE total_capacity INT DEFAULT 0;
    DECLARE sold_tickets INT DEFAULT 0;
    
    SELECT v.capacity INTO total_capacity
    FROM event e
    JOIN venue v ON e.venue_id = v.venue_id
    WHERE e.event_id = event_id_param;
    
    SELECT COUNT(*) INTO sold_tickets
    FROM ticket t
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE t.event_id = event_id_param;
    
    RETURN total_capacity - sold_tickets;
END//
DELIMITER ;

-- Function 2: Get Event Revenue
DELIMITER //
DROP FUNCTION IF EXISTS get_event_revenue//
CREATE FUNCTION get_event_revenue(event_id_param INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE total_revenue DECIMAL(10,2) DEFAULT 0.00;
    
    SELECT COALESCE(SUM(t.price), 0) INTO total_revenue
    FROM ticket t
    INNER JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE t.event_id = event_id_param;
    
    RETURN total_revenue;
END//
DELIMITER ;

-- Function 3: Get Customer Order Count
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

-- Function 4: Check if Event is Sold Out
DELIMITER //
DROP FUNCTION IF EXISTS is_event_sold_out//
CREATE FUNCTION is_event_sold_out(event_id_param INT)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    RETURN get_available_seats(event_id_param) <= 0;
END//
DELIMITER ;

-- Function 5: Get Event Status
DELIMITER //
DROP FUNCTION IF EXISTS get_event_status//
CREATE FUNCTION get_event_status(event_id_param INT)
RETURNS VARCHAR(20)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE event_date_val DATE;
    DECLARE event_time_val TIME;
    DECLARE status VARCHAR(20);
    
    SELECT event_date, event_time INTO event_date_val, event_time_val
    FROM event
    WHERE event_id = event_id_param;
    
    IF event_date_val < CURDATE() THEN
        SET status = 'Completed';
    ELSEIF event_date_val = CURDATE() THEN
        IF event_time_val <= CURTIME() THEN
            SET status = 'Ongoing';
        ELSE
            SET status = 'Upcoming';
        END IF;
    ELSE
        SET status = 'Upcoming';
    END IF;
    
    RETURN status;
END//
DELIMITER ;

-- Function 6: Get User Lifetime Spending
DELIMITER //
DROP FUNCTION IF EXISTS get_user_lifetime_spending//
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
END//
DELIMITER ;

-- ============================================
-- STORED PROCEDURES
-- ============================================

-- Procedure 1: Get Event Statistics
DELIMITER //
DROP PROCEDURE IF EXISTS get_event_stats//
CREATE PROCEDURE get_event_stats(IN event_id_param INT)
BEGIN
    SELECT 
        e.event_id,
        e.name AS event_name,
        e.description,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        v.capacity AS total_capacity,
        get_available_seats(e.event_id) AS available_seats,
        get_event_revenue(e.event_id) AS total_revenue,
        get_event_status(e.event_id) AS event_status,
        is_event_sold_out(e.event_id) AS is_sold_out,
        COUNT(DISTINCT ot.order_id) AS total_bookings
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE e.event_id = event_id_param
    GROUP BY e.event_id;
END//
DELIMITER ;

-- Procedure 2: Get Customer Statistics
DELIMITER //
DROP PROCEDURE IF EXISTS get_customer_stats//
CREATE PROCEDURE get_customer_stats(IN user_id_param INT)
BEGIN
    SELECT 
        u.user_id,
        u.name,
        u.email,
        get_customer_order_count(u.user_id) AS total_orders,
        COALESCE(SUM(o.total_price), 0) AS total_spent,
        COUNT(DISTINCT ot.ticket_id) AS total_tickets,
        COUNT(DISTINCT e.event_id) AS events_attended
    FROM users u
    LEFT JOIN orders o ON u.user_id = o.user_id
    LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
    LEFT JOIN ticket t ON ot.ticket_id = t.ticket_id
    LEFT JOIN event e ON t.event_id = e.event_id
    WHERE u.user_id = user_id_param
    GROUP BY u.user_id;
END//
DELIMITER ;

-- Procedure 3: Get Venue Utilization
DELIMITER //
DROP PROCEDURE IF EXISTS get_venue_utilization//
CREATE PROCEDURE get_venue_utilization(IN venue_id_param INT)
BEGIN
    SELECT 
        v.venue_id,
        v.name AS venue_name,
        v.capacity,
        COUNT(DISTINCT e.event_id) AS total_events,
        COUNT(ot.ticket_id) AS total_tickets_sold,
        ROUND((COUNT(ot.ticket_id) / (v.capacity * COUNT(DISTINCT e.event_id))) * 100, 2) AS utilization_rate
    FROM venue v
    LEFT JOIN event e ON v.venue_id = e.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE v.venue_id = venue_id_param
    GROUP BY v.venue_id;
END//
DELIMITER ;

-- Procedure 4: Get Popular Events
DELIMITER //
DROP PROCEDURE IF EXISTS get_popular_events//
CREATE PROCEDURE get_popular_events(IN limit_count INT)
BEGIN
    SELECT 
        e.event_id,
        e.name AS event_name,
        e.event_date,
        v.name AS venue_name,
        COUNT(DISTINCT ot.order_id) AS booking_count,
        COUNT(ot.ticket_id) AS tickets_sold,
        get_event_revenue(e.event_id) AS revenue
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    GROUP BY e.event_id
    ORDER BY booking_count DESC, tickets_sold DESC
    LIMIT limit_count;
END//
DELIMITER ;

-- Procedure 5: Search Events
DELIMITER //
DROP PROCEDURE IF EXISTS search_events//
CREATE PROCEDURE search_events(
    IN search_term VARCHAR(255),
    IN city_filter VARCHAR(100),
    IN date_from DATE,
    IN date_to DATE
)
BEGIN
    SELECT 
        e.event_id,
        e.name AS event_name,
        e.description,
        e.event_date,
        e.event_time,
        v.name AS venue_name,
        v.city,
        get_available_seats(e.event_id) AS available_seats,
        get_event_status(e.event_id) AS event_status
    FROM event e
    LEFT JOIN venue v ON e.venue_id = v.venue_id
    WHERE (search_term IS NULL OR e.name LIKE CONCAT('%', search_term, '%'))
        AND (city_filter IS NULL OR v.city = city_filter)
        AND (date_from IS NULL OR e.event_date >= date_from)
        AND (date_to IS NULL OR e.event_date <= date_to)
    ORDER BY e.event_date ASC;
END//
DELIMITER ;

-- Procedure 6: Get Events by Venue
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
        v.capacity AS venue_capacity,
        get_available_seats(e.event_id) AS available_seats,
        get_event_status(e.event_id) AS event_status,
        COUNT(DISTINCT ot.order_id) AS total_bookings,
        get_event_revenue(e.event_id) AS total_revenue
    FROM event e
    INNER JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE e.venue_id = venue_id_param
    GROUP BY e.event_id
    ORDER BY e.event_date ASC, e.event_time ASC;
END//
DELIMITER ;

-- Verify Installation
SELECT 'All functions and procedures installed successfully!' AS Status;

-- Show what was installed
SELECT 'Functions installed:' AS Info;
SHOW FUNCTION STATUS WHERE Db = 'event_management_system';

SELECT 'Procedures installed:' AS Info;
SHOW PROCEDURE STATUS WHERE Db = 'event_management_system';
