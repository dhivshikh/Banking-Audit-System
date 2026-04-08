const pool = require('../db/connection');

exports.getAccountHistory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [accountRows] = await pool.query(
            'SELECT account_id, customer_name, balance, account_type, status FROM accounts WHERE account_id = ?',
            [id]
        );
        if (accountRows.length === 0) {
            return res.status(404).json({ error: 'Account not found' });
        }
        const [txnRows] = await pool.query(
            `SELECT transaction_id, amount, transaction_type, recipient_account_id, status, is_suspicious, device_info, ip_address, created_at
             FROM transactions
             WHERE account_id = ?
             ORDER BY created_at DESC
             LIMIT 50`,
            [id]
        );
        res.json({ account: accountRows[0], transactions: txnRows });
    } catch (err) {
        next(err);
    }
};

exports.getAllAccounts = async (req, res, next) => {
    try {
        const [rows] = await pool.query('SELECT * FROM accounts ORDER BY account_id DESC');
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

exports.getAccountSummary = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
            SELECT 
                COALESCE(SUM(CASE WHEN transaction_type = 'deposit' THEN amount ELSE 0 END), 0) AS total_deposits,
                COALESCE(SUM(CASE WHEN transaction_type = 'withdraw' THEN amount ELSE 0 END), 0) AS total_withdrawals,
                COUNT(transaction_id) AS transaction_count,
                COALESCE(SUM(CASE WHEN is_suspicious = 1 OR is_suspicious = '1' OR is_suspicious = TRUE THEN 1 ELSE 0 END), 0) AS fraud_count
            FROM transactions
            WHERE account_id = ?
        `, [id]);
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
};


exports.blockAccount = async (req, res, next) => {
    try {
        const { id } = req.params;
        await pool.query('UPDATE accounts SET status = "blocked" WHERE account_id = ?', [id]);
        res.json({ message: 'Account blocked successfully' });
    } catch (err) {
        next(err);
    }
};
