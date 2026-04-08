DROP TRIGGER IF EXISTS after_transaction_insert;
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
        json_object(
            'transaction_id', NEW.transaction_id,
            'account_id', NEW.account_id,
            'amount', NEW.amount,
            'transaction_type', NEW.transaction_type,
            'status', NEW.status,
            'is_suspicious', NEW.is_suspicious
        ),
        'system'
    );
END;

DROP TRIGGER IF EXISTS after_account_update;
CREATE TRIGGER after_account_update
AFTER UPDATE ON accounts
FOR EACH ROW
WHEN OLD.balance != NEW.balance
BEGIN
    INSERT INTO audit_logs (table_name, account_id, action_type, old_value, new_value, changed_by)
    VALUES (
        'accounts',
        NEW.account_id,
        'UPDATE',
        json_object('balance', OLD.balance),
        json_object('balance', NEW.balance),
        'system'
    );
END;

DROP TRIGGER IF EXISTS after_suspicious_flag_insert;
CREATE TRIGGER after_suspicious_flag_insert
AFTER INSERT ON suspicious_flags
FOR EACH ROW
BEGIN
    UPDATE transactions
    SET is_suspicious = 1
    WHERE transaction_id = NEW.transaction_id;
END;

DROP VIEW IF EXISTS vw_suspicious_transactions;
CREATE VIEW vw_suspicious_transactions AS
SELECT 
    a.customer_name,
    t.amount,
    sf.reason,
    sf.severity,
    sf.flagged_at
FROM suspicious_flags sf
JOIN transactions t ON sf.transaction_id = t.transaction_id
JOIN accounts a ON sf.account_id = a.account_id;
