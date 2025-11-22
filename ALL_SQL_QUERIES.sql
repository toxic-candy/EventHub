-- ============================================
-- EVENT MANAGEMENT SYSTEM - ALL SQL QUERIES
-- Complete Collection of SQL Commands
-- ============================================

-- ============================================
-- 1. CREATE DATABASE AND TABLES (DDL)
-- ============================================

DROP DATABASE IF EXISTS event_management_system;
CREATE DATABASE event_management_system;
USE event_management_system;

-- USERS TABLE
CREATE TABLE users (
    user_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    user_type ENUM('Admin','Customer') NOT NULL DEFAULT 'Customer',
    registration_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- VENUE TABLE
CREATE TABLE venue (
    venue_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    capacity INT UNSIGNED NOT NULL
);

-- EVENT TABLE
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

-- SPEAKER TABLE
CREATE TABLE speaker (
    speaker_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    bio TEXT
);

-- EVENT_SPEAKER (many-to-many relationship)
CREATE TABLE event_speaker (
    event_id INT UNSIGNED NOT NULL,
    speaker_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (event_id, speaker_id),
    CONSTRAINT fk_es_event FOREIGN KEY (event_id)
        REFERENCES event(event_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_es_speaker FOREIGN KEY (speaker_id)
        REFERENCES speaker(speaker_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- TICKET TABLE
CREATE TABLE ticket (
    ticket_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'General Admission',
    price DECIMAL(10,2) NOT NULL,
    seat_number VARCHAR(10),
    CONSTRAINT fk_ticket_event FOREIGN KEY (event_id)
        REFERENCES event(event_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ORDERS TABLE
CREATE TABLE orders (
    order_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    order_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_price DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ORDER_TICKET (many-to-many relationship)
CREATE TABLE order_ticket (
    order_id INT UNSIGNED NOT NULL,
    ticket_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (order_id, ticket_id),
    CONSTRAINT fk_ot_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ot_ticket FOREIGN KEY (ticket_id)
        REFERENCES ticket(ticket_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- PAYMENT TABLE
CREATE TABLE payment (
    payment_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL UNIQUE,
    transaction_id VARCHAR(255) NOT NULL UNIQUE,
    payment_method ENUM('Credit Card','Debit Card','UPI','Net Banking') NOT NULL,
    payment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================
-- 2. INSERT SAMPLE DATA (DML)
-- ============================================

-- Insert Users
INSERT INTO users (name, email, password, user_type) VALUES
('Vipul V H', 'vipul@example.com', 'pass123', 'Customer'),
('Yaashvin SV', 'yaashvin@example.com', 'pass456', 'Customer'),
('Admin User', 'admin@events.com', 'adminpass', 'Admin'),
('John Doe', 'john.d@example.com', 'securepwd', 'Customer'),
('Jane Smith', 'jane.s@example.com', 'password123', 'Customer');

-- Insert Venues
INSERT INTO venue (name, address, city, state, capacity) VALUES
('Grand Convention Center', '123 Tech Park Road', 'Bengaluru', 'Karnataka', 5000),
('The Music Hall', '456 Melody Lane', 'Mumbai', 'Maharashtra', 2500),
('City Auditorium', '789 Central Ave', 'Delhi', 'Delhi', 1500),
('Open Air Theatre', '101 Garden St', 'Bengaluru', 'Karnataka', 10000),
('Business Expo Hall', '212 Commerce Dr', 'Pune', 'Maharashtra', 3000);

-- Insert Events
INSERT INTO event (name, description, event_date, event_time, venue_id) VALUES
('Annual Tech Summit 2025', 'A summit for tech enthusiasts and professionals.', '2025-11-20', '09:00:00', 1),
('Rock Fest 2025', 'An outdoor music festival featuring top rock bands.', '2025-12-05', '15:00:00', 4),
('Startup Pitch Day', 'Entrepreneurs pitch their ideas to investors.', '2025-10-15', '10:00:00', 5),
('Classical Concert Evening', 'An evening of classical music performances.', '2025-11-25', '19:00:00', 3),
('AI & Machine Learning Conference', 'Deep dive into the world of AI and ML.', '2025-10-30', '09:30:00', 1);

-- Insert Speakers
INSERT INTO speaker (name, bio) VALUES
('Dr. Evelyn Reed', 'Renowned AI researcher and author.'),
('Rohan Verma', 'CEO of a leading tech startup.'),
('Priya Sharma', 'Lead guitarist of the band "Static Age".'),
('Amit Patel', 'Venture Capitalist with 20 years of experience.'),
('Ananya Rao', 'Famous classical violinist.');

-- Insert Event-Speaker relationships
INSERT INTO event_speaker (event_id, speaker_id) VALUES
(1, 1), (1, 2), (5, 1), (3, 2), (3, 4), (2, 3), (4, 5);

-- Insert Tickets
INSERT INTO ticket (event_id, type, price, seat_number) VALUES
(1, 'VIP', 5000.00, 'A12'), 
(1, 'General', 1500.00, 'B101'), 
(2, 'Early Bird', 2000.00, NULL),
(2, 'General', 3000.00, NULL), 
(4, 'Front Row', 1000.00, 'F5'), 
(5, 'Student Pass', 1000.00, 'S55');

-- Insert Orders
INSERT INTO orders (user_id, total_price) VALUES
(1, 5000.00), 
(2, 2000.00), 
(4, 1500.00),
(5, 1000.00), 
(1, 3000.00);

-- Insert Order-Ticket relationships
INSERT INTO order_ticket (order_id, ticket_id) VALUES
(1, 1), (2, 3), (3, 2), (4, 5), (5, 4);

-- Insert Payments
INSERT INTO payment (order_id, transaction_id, payment_method) VALUES
(1, 'TXN12345ABC', 'Credit Card'), 
(2, 'TXN67890DEF', 'UPI'),
(3, 'TXN54321GHI', 'Debit Card'), 
(4, 'TXN09876JKL', 'Net Banking'), 
(5, 'TXN11223MNO', 'UPI');

-- ============================================
-- 3. FUNCTIONS
-- ============================================

-- Function 1: Get Available Seats for an Event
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

-- Function 5: Get Event Status (Upcoming/Ongoing/Completed)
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
-- 4. STORED PROCEDURES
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

-- Procedure 5: Search Events by Criteria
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

-- ============================================
-- 5. TRIGGERS
-- ============================================

-- Trigger 1: Log when a new event is created
DELIMITER //
DROP TRIGGER IF EXISTS after_event_insert//
CREATE TRIGGER after_event_insert
AFTER INSERT ON event
FOR EACH ROW
BEGIN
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

-- Trigger 2: Log when an event is deleted
DELIMITER //
DROP TRIGGER IF EXISTS before_event_delete//
CREATE TRIGGER before_event_delete
BEFORE DELETE ON event
FOR EACH ROW
BEGIN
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

-- Trigger 3: Log when an event is updated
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

-- Trigger 4: Validate ticket price before insert
DELIMITER //
DROP TRIGGER IF EXISTS before_ticket_insert//
CREATE TRIGGER before_ticket_insert
BEFORE INSERT ON ticket
FOR EACH ROW
BEGIN
    IF NEW.price < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Ticket price cannot be negative';
    END IF;
    
    IF NEW.price > 1000000 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Ticket price exceeds maximum allowed value';
    END IF;
END//
DELIMITER ;

-- Trigger 5: Prevent negative order totals
DELIMITER //
DROP TRIGGER IF EXISTS before_order_insert//
CREATE TRIGGER before_order_insert
BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
    IF NEW.total_price < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Order total cannot be negative';
    END IF;
END//
DELIMITER ;

-- Trigger 6: Log user email changes for security
DELIMITER //
DROP TRIGGER IF EXISTS before_user_email_update//
CREATE TRIGGER before_user_email_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    CREATE TABLE IF NOT EXISTS user_audit (
        audit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        old_email VARCHAR(100) NOT NULL,
        new_email VARCHAR(100) NOT NULL,
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_changed_at (changed_at)
    );
    
    IF OLD.email != NEW.email THEN
        INSERT INTO user_audit (user_id, old_email, new_email)
        VALUES (OLD.user_id, OLD.email, NEW.email);
    END IF;
END//
DELIMITER ;

-- ============================================
-- 6. NESTED QUERIES
-- ============================================

-- Nested Query 1: Find all events with above-average ticket prices
SELECT 
    e.name AS event_name,
    e.event_date,
    AVG(t.price) AS avg_ticket_price
FROM event e
JOIN ticket t ON e.event_id = t.event_id
GROUP BY e.event_id
HAVING AVG(t.price) > (
    SELECT AVG(price) FROM ticket
);

-- Nested Query 2: Find users who have spent more than average
SELECT 
    u.name,
    u.email,
    SUM(o.total_price) AS total_spent
FROM users u
JOIN orders o ON u.user_id = o.user_id
GROUP BY u.user_id
HAVING SUM(o.total_price) > (
    SELECT AVG(total_price) FROM orders
);

-- Nested Query 3: Find events at venues with capacity > 3000
SELECT 
    e.name AS event_name,
    v.name AS venue_name,
    v.capacity
FROM event e
WHERE e.venue_id IN (
    SELECT venue_id FROM venue WHERE capacity > 3000
);

-- Nested Query 4: Find customers who have never made an order
SELECT name, email
FROM users
WHERE user_id NOT IN (
    SELECT DISTINCT user_id FROM orders
);

-- Nested Query 5: Get events with the most expensive tickets
SELECT 
    e.name AS event_name,
    t.type AS ticket_type,
    t.price
FROM event e
JOIN ticket t ON e.event_id = t.event_id
WHERE t.price = (
    SELECT MAX(price) FROM ticket WHERE event_id = e.event_id
);

-- ============================================
-- 7. JOIN QUERIES
-- ============================================

-- Join Query 1: Get all event details with venue information
SELECT 
    e.name AS event_name,
    e.event_date,
    e.event_time,
    v.name AS venue_name,
    v.city,
    v.state,
    v.capacity
FROM event e
INNER JOIN venue v ON e.venue_id = v.venue_id
ORDER BY e.event_date;

-- Join Query 2: Get all orders with user and payment details
SELECT 
    o.order_id,
    u.name AS customer_name,
    u.email,
    o.order_date,
    o.total_price,
    p.transaction_id,
    p.payment_method
FROM orders o
INNER JOIN users u ON o.user_id = u.user_id
INNER JOIN payment p ON o.order_id = p.order_id
ORDER BY o.order_date DESC;

-- Join Query 3: Get events with their speakers
SELECT 
    e.name AS event_name,
    e.event_date,
    s.name AS speaker_name,
    s.bio
FROM event e
INNER JOIN event_speaker es ON e.event_id = es.event_id
INNER JOIN speaker s ON es.speaker_id = s.speaker_id
ORDER BY e.event_date;

-- Join Query 4: Get all tickets sold with event and customer info
SELECT 
    t.ticket_id,
    t.type AS ticket_type,
    t.price,
    t.seat_number,
    e.name AS event_name,
    u.name AS customer_name,
    o.order_date
FROM ticket t
INNER JOIN event e ON t.event_id = e.event_id
INNER JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
INNER JOIN orders o ON ot.order_id = o.order_id
INNER JOIN users u ON o.user_id = u.user_id
ORDER BY o.order_date DESC;

-- Join Query 5: Get venue utilization with event count
SELECT 
    v.name AS venue_name,
    v.city,
    v.capacity,
    COUNT(e.event_id) AS total_events,
    COUNT(DISTINCT ot.ticket_id) AS tickets_sold
FROM venue v
LEFT JOIN event e ON v.venue_id = e.venue_id
LEFT JOIN ticket t ON e.event_id = t.event_id
LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
GROUP BY v.venue_id
ORDER BY total_events DESC;

-- ============================================
-- 8. AGGREGATE QUERIES
-- ============================================

-- Aggregate 1: Total revenue per event
SELECT 
    e.name AS event_name,
    COUNT(DISTINCT o.order_id) AS total_orders,
    COUNT(ot.ticket_id) AS tickets_sold,
    SUM(t.price) AS total_revenue
FROM event e
LEFT JOIN ticket t ON e.event_id = t.event_id
LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
LEFT JOIN orders o ON ot.order_id = o.order_id
GROUP BY e.event_id
ORDER BY total_revenue DESC;

-- Aggregate 2: Customer spending statistics
SELECT 
    u.name,
    u.email,
    COUNT(o.order_id) AS total_orders,
    COUNT(ot.ticket_id) AS total_tickets,
    SUM(o.total_price) AS total_spent,
    AVG(o.total_price) AS avg_order_value,
    MAX(o.order_date) AS last_purchase
FROM users u
LEFT JOIN orders o ON u.user_id = o.user_id
LEFT JOIN order_ticket ot ON o.order_id = ot.order_id
WHERE u.user_type = 'Customer'
GROUP BY u.user_id
ORDER BY total_spent DESC;

-- Aggregate 3: Venue performance summary
SELECT 
    v.name AS venue_name,
    v.city,
    COUNT(DISTINCT e.event_id) AS total_events,
    COUNT(DISTINCT ot.order_id) AS total_bookings,
    SUM(t.price) AS total_revenue,
    AVG(t.price) AS avg_ticket_price
FROM venue v
LEFT JOIN event e ON v.venue_id = e.venue_id
LEFT JOIN ticket t ON e.event_id = t.event_id
LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
GROUP BY v.venue_id
ORDER BY total_revenue DESC;

-- Aggregate 4: Monthly revenue analysis
SELECT 
    DATE_FORMAT(o.order_date, '%Y-%m') AS month,
    COUNT(o.order_id) AS total_orders,
    SUM(o.total_price) AS monthly_revenue,
    AVG(o.total_price) AS avg_order_value,
    COUNT(DISTINCT o.user_id) AS unique_customers
FROM orders o
GROUP BY DATE_FORMAT(o.order_date, '%Y-%m')
ORDER BY month DESC;

-- Aggregate 5: Ticket type popularity
SELECT 
    t.type AS ticket_type,
    COUNT(ot.ticket_id) AS tickets_sold,
    SUM(t.price) AS total_revenue,
    AVG(t.price) AS avg_price,
    MIN(t.price) AS min_price,
    MAX(t.price) AS max_price
FROM ticket t
LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
GROUP BY t.type
ORDER BY tickets_sold DESC;

-- ============================================
-- 9. FUNCTION AND PROCEDURE INVOCATION
-- ============================================

-- Invoke Function Examples:
SELECT get_available_seats(1) AS available_seats;
SELECT get_event_revenue(1) AS event_revenue;
SELECT get_customer_order_count(1) AS order_count;
SELECT is_event_sold_out(1) AS is_sold_out;
SELECT get_event_status(1) AS event_status;
SELECT get_user_lifetime_spending(1) AS lifetime_spending;

-- Invoke Procedure Examples:
CALL get_event_stats(1);
CALL get_customer_stats(1);
CALL get_venue_utilization(1);
CALL get_popular_events(5);
CALL search_events('Tech', 'Bengaluru', '2025-10-01', '2025-12-31');
CALL get_events_by_venue(1);

-- ============================================
-- 10. UPDATE AND DELETE OPERATIONS
-- ============================================

-- Update user information
UPDATE users 
SET name = 'John Updated', email = 'john.updated@example.com' 
WHERE user_id = 4;

-- Update event date
UPDATE event 
SET event_date = '2025-11-25', event_time = '10:00:00' 
WHERE event_id = 1;

-- Update venue capacity
UPDATE venue 
SET capacity = 6000 
WHERE venue_id = 1;

-- Update ticket price
UPDATE ticket 
SET price = 5500.00 
WHERE ticket_id = 1;

-- Delete a speaker
DELETE FROM speaker WHERE speaker_id = 1;

-- Delete an order (cascades to order_ticket and payment)
DELETE FROM orders WHERE order_id = 1;

-- Delete a venue (sets event.venue_id to NULL)
DELETE FROM venue WHERE venue_id = 1;

-- ============================================
-- END OF SQL QUERIES FILE
-- ============================================
