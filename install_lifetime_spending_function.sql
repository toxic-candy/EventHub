-- ============================================
-- Install get_user_lifetime_spending Function
-- ============================================

USE event_management_system;

-- Drop function if exists
DROP FUNCTION IF EXISTS get_user_lifetime_spending;

DELIMITER //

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
END //

DELIMITER ;

-- Verify installation
SELECT 'Function get_user_lifetime_spending installed successfully!' AS Status;

-- Test the function (optional - replace user_id with actual value)
-- SELECT get_user_lifetime_spending(1) AS lifetime_spending;
