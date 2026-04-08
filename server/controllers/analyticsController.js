const pool = require('../db/connection');

exports.getAnalyticsSummary = async (req, res, next) => {
    try {
        const [totalBalanceRows] = await pool.query('SELECT SUM(balance) as total FROM accounts');
        const [todayTxnRows] = await pool.query("SELECT COUNT(*) as count FROM transactions WHERE date(created_at) = date('now')");
        const [todayFlagRows] = await pool.query("SELECT COUNT(*) as count FROM suspicious_flags WHERE date(flagged_at) = date('now')");
        const [auditCountRows] = await pool.query('SELECT COUNT(*) as count FROM audit_logs');
        
        const [resolvedRows] = await pool.query('SELECT COUNT(*) as count FROM suspicious_flags WHERE status="resolved"');
        const [pendingRows] = await pool.query('SELECT COUNT(*) as count FROM suspicious_flags WHERE status="open"');
        const totalFlagged = resolvedRows[0].count + pendingRows[0].count;

        res.json({
            totalBalance: totalBalanceRows[0].total || 0,
            transactionsToday: todayTxnRows[0].count,
            flaggedAlertsToday: todayFlagRows[0].count,
            auditLogsCount: auditCountRows[0].count,
            resolvedAlerts: resolvedRows[0].count,
            pendingAlerts: pendingRows[0].count,
            totalFlagged
        });
    } catch (err) {
        next(err);
    }
};

exports.getChartData = async (req, res, next) => {
    try {
        const [txnVol7Days] = await pool.query(`
            SELECT date(created_at) as date, COUNT(*) as volume 
            FROM transactions 
            WHERE created_at >= date('now', '-7 days')
            GROUP BY date(created_at) ORDER BY date ASC
        `);
        
        const [txnTypeDist] = await pool.query(`
            SELECT transaction_type as type, COUNT(*) as count 
            FROM transactions 
            GROUP BY transaction_type
        `);

        // Fraud attempts by hour of day (simplified)
        const [fraudByHour] = await pool.query(`
            SELECT CAST(strftime('%H', flagged_at) AS INTEGER) as hour, COUNT(*) as count 
            FROM suspicious_flags 
            GROUP BY hour ORDER BY hour ASC
        `);

        res.json({
            txnVol7Days,
            txnTypeDist,
            fraudByHour
        });
    } catch (err) {
        next(err);
    }
};

