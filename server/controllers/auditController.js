const pool = require('../db/connection');

exports.getAuditLogs = async (req, res, next) => {
    try {
        const [rows] = await pool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC');
        res.json(rows);
    } catch (err) {
        next(err);
    }
};
