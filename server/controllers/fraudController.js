const pool = require('../db/connection');

exports.getFraudAlerts = async (req, res, next) => {
    try {
        const [rows] = await pool.query(`
            SELECT sf.*, t.amount, a.customer_name, a.account_id 
            FROM suspicious_flags sf 
            JOIN transactions t ON sf.transaction_id = t.transaction_id 
            JOIN accounts a ON sf.account_id = a.account_id 
            ORDER BY sf.flagged_at DESC
        `);
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

exports.updateAlertStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        await pool.query(
            'UPDATE suspicious_flags SET status = ?, resolved_at = CURRENT_TIMESTAMP, resolved_by = ? WHERE flag_id = ?', 
            [status, req.user.username, id]
        );
        res.json({ message: 'Alert updated successfully' });
    } catch (err) {
        next(err);
    }
};
