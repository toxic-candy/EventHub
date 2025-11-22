-- Fix get_customer_stats procedure to use 'users' table
USE event_management_system;

DROP PROCEDURE IF EXISTS get_customer_stats;

DELIMITER //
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
END //
DELIMITER ;

SELECT 'Procedure get_customer_stats fixed successfully!' AS Status;
