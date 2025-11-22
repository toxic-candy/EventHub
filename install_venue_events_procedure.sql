-- ============================================
-- Install get_events_by_venue Stored Procedure
-- ============================================

USE event_management_system;

-- Drop procedure if exists
DROP PROCEDURE IF EXISTS get_events_by_venue;

DELIMITER //

CREATE PROCEDURE get_events_by_venue(IN venue_id_param INT)
BEGIN
    SELECT 
        e.event_id,
        e.name as event_name,
        e.description,
        e.event_date,
        e.event_time,
        v.name as venue_name,
        v.address,
        v.city,
        v.state,
        v.capacity as venue_capacity,
        get_available_seats(e.event_id) as available_seats,
        get_event_status(e.event_id) as event_status,
        COUNT(DISTINCT ot.order_id) as total_bookings,
        get_event_revenue(e.event_id) as total_revenue
    FROM event e
    INNER JOIN venue v ON e.venue_id = v.venue_id
    LEFT JOIN ticket t ON e.event_id = t.event_id
    LEFT JOIN order_ticket ot ON t.ticket_id = ot.ticket_id
    WHERE e.venue_id = venue_id_param
    GROUP BY e.event_id
    ORDER BY e.event_date ASC, e.event_time ASC;
END //

DELIMITER ;

-- Verify installation
SELECT 'Stored procedure get_events_by_venue installed successfully!' AS Status;

-- Test the procedure (optional - replace venue_id with actual value)
-- CALL get_events_by_venue(1);
