USE secure_bank_db;

DELIMITER //

-- TRIGGER 1 — After new transaction inserted:
DROP TRIGGER IF EXISTS after_transaction_insert //
CREATE TRIGGER after_transaction_insert
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (table_name, account_id, action_type, old_value, new_value, changed_by)
    VALUES (
        'transactions',
        NEW.account_id,
        'INSERT',
        NULL,
        JSON_OBJECT(
            'transaction_id', NEW.transaction_id,
            'account_id', NEW.account_id,
            'amount', NEW.amount,
            'transaction_type', NEW.transaction_type,
            'status', NEW.status,
            'is_suspicious', NEW.is_suspicious
        ),
        'system'
    );
END //

-- TRIGGER 2 — After account balance is updated:
DROP TRIGGER IF EXISTS after_account_update //
CREATE TRIGGER after_account_update
AFTER UPDATE ON accounts
FOR EACH ROW
BEGIN
    IF OLD.balance != NEW.balance THEN
        INSERT INTO audit_logs (table_name, account_id, action_type, old_value, new_value, changed_by)
        VALUES (
            'accounts',
            NEW.account_id,
            'UPDATE',
            JSON_OBJECT('balance', OLD.balance),
            JSON_OBJECT('balance', NEW.balance),
            'system'
        );
    END IF;
END //

-- TRIGGER 3 — After suspicious flag is inserted:
DROP TRIGGER IF EXISTS after_suspicious_flag_insert //
CREATE TRIGGER after_suspicious_flag_insert
AFTER INSERT ON suspicious_flags
FOR EACH ROW
BEGIN
    UPDATE transactions
    SET is_suspicious = TRUE
    WHERE transaction_id = NEW.transaction_id;
END //

-- PROCEDURE 1: get_account_summary
DROP PROCEDURE IF EXISTS get_account_summary //
CREATE PROCEDURE get_account_summary(IN p_account_id INT)
BEGIN
    SELECT 
        COALESCE(SUM(CASE WHEN transaction_type = 'deposit' THEN amount ELSE 0 END), 0) AS total_deposits,
        COALESCE(SUM(CASE WHEN transaction_type = 'withdraw' THEN amount ELSE 0 END), 0) AS total_withdrawals,
        COUNT(transaction_id) AS transaction_count,
        COALESCE(SUM(CASE WHEN is_suspicious = TRUE THEN 1 ELSE 0 END), 0) AS fraud_count
    FROM transactions
    WHERE account_id = p_account_id;
END //

DELIMITER ;

-- VIEW 1: vw_suspicious_transactions
CREATE OR REPLACE VIEW vw_suspicious_transactions AS
SELECT 
    a.customer_name,
    t.amount,
    sf.reason,
    sf.severity,
    sf.flagged_at
FROM suspicious_flags sf
JOIN transactions t ON sf.transaction_id = t.transaction_id
JOIN accounts a ON sf.account_id = a.account_id;
