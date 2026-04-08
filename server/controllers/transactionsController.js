const pool = require('../db/connection');
const fraudDetectionService = require('../services/fraudDetectionService');

exports.getAllTransactions = async (req, res, next) => {
    try {
        const query = `
            SELECT t.*, a.customer_name as customer_name 
            FROM transactions t 
            JOIN accounts a ON t.account_id = a.account_id 
            ORDER BY t.created_at DESC
        `;
        const [rows] = await pool.query(query);
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

exports.createTransaction = async (req, res, next) => {
    try {
        const { account_id, amount, transaction_type, recipient_account_id, device_info, ip_address } = req.body;
        
        const [accountRows] = await pool.query('SELECT balance FROM accounts WHERE account_id = ?', [account_id]);
        if (accountRows.length === 0) {
            return res.status(404).json({ error: 'Account not found' });
        }

        // Gather history for fraud detection
        const [historyRows] = await pool.query(`
            SELECT 
                COUNT(*) as recent_txns_count,
                AVG(amount) as avg_amount 
            FROM transactions 
            WHERE account_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)
        `, [account_id]);
        
        const fraudResult = fraudDetectionService.analyzeTransaction({
            amount: parseFloat(amount),
            transaction_time: new Date(),
            recent_txns_count: historyRows[0].recent_txns_count,
            avg_amount: historyRows[0].avg_amount || 0
        });

        // Start transaction
        const connection = await pool.getConnection();
        await connection.beginTransaction();
        
        try {
            // Insert transaction
            const [insertResult] = await connection.query(`
                INSERT INTO transactions 
                (account_id, amount, transaction_type, recipient_account_id, status, is_suspicious, device_info, ip_address) 
                VALUES (?, ?, ?, ?, 'success', false, ?, ?)
            `, [account_id, amount, transaction_type, recipient_account_id || null, device_info, ip_address]);
            
            const transactionId = insertResult.insertId;

            // If transaction is deposit or transfer, update balance (this triggers audit_logs)
            if (transaction_type === 'deposit') {
                await connection.query('UPDATE accounts SET balance = balance + ? WHERE account_id = ?', [amount, account_id]);
            } else if (transaction_type === 'withdraw') {
                await connection.query('UPDATE accounts SET balance = balance - ? WHERE account_id = ?', [amount, account_id]);
            } else if (transaction_type === 'transfer') {
                await connection.query('UPDATE accounts SET balance = balance - ? WHERE account_id = ?', [amount, account_id]);
                await connection.query('UPDATE accounts SET balance = balance + ? WHERE account_id = ?', [amount, recipient_account_id]);
            }

            // If suspicious, insert into suspicious_flags (this triggers updating transaction is_suspicious=TRUE)
            if (fraudResult.isSuspicious) {
                for (let reason of fraudResult.reasons) {
                    await connection.query(`
                        INSERT INTO suspicious_flags (transaction_id, account_id, reason, severity, status) 
                        VALUES (?, ?, ?, ?, 'open')
                    `, [transactionId, account_id, reason, fraudResult.severity]);
                }
            }

            await connection.commit();
            res.status(201).json({ id: transactionId, fraudResult });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        next(err);
    }
};
