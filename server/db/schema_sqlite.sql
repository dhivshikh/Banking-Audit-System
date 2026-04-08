DROP TABLE IF EXISTS suspicious_flags;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS users;

CREATE TABLE accounts (
    account_id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    balance DECIMAL(15,2) DEFAULT 0.00,
    account_type TEXT CHECK(account_type IN ('savings', 'current', 'fixed')) DEFAULT 'savings',
    status TEXT CHECK(status IN ('active', 'blocked', 'dormant')) DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    transaction_type TEXT CHECK(transaction_type IN ('deposit', 'withdraw', 'transfer')) NOT NULL,
    recipient_account_id INTEGER DEFAULT NULL,
    status TEXT CHECK(status IN ('success', 'failed', 'pending')) DEFAULT 'success',
    is_suspicious BOOLEAN DEFAULT FALSE,
    device_info TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(account_id),
    FOREIGN KEY (recipient_account_id) REFERENCES accounts(account_id)
);

CREATE TABLE audit_logs (
    log_id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_name TEXT,
    account_id INTEGER,
    action_type TEXT CHECK(action_type IN ('INSERT', 'UPDATE', 'DELETE')),
    old_value TEXT,
    new_value TEXT,
    changed_by TEXT DEFAULT 'system',
    ip_address TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE suspicious_flags (
    flag_id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_id INTEGER NOT NULL,
    account_id INTEGER NOT NULL,
    reason TEXT NOT NULL,
    severity TEXT CHECK(severity IN ('low', 'medium', 'high')) DEFAULT 'low',
    status TEXT CHECK(status IN ('open', 'resolved', 'false_alarm')) DEFAULT 'open',
    flagged_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL DEFAULT NULL,
    resolved_by TEXT NULL DEFAULT NULL,
    FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id),
    FOREIGN KEY (account_id) REFERENCES accounts(account_id)
);

CREATE TABLE users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'analyst', 'viewer')) DEFAULT 'viewer',
    last_login DATETIME NULL DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_audit_logs_account_id ON audit_logs(account_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
