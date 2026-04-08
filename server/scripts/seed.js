const { getDB } = require('../db/connection');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

async function runSeed() {
    let db;
    try {
        console.log('Opening SQLite database...');
        db = await getDB();

        console.log('Reading schema_sqlite.sql...');
        const schema = fs.readFileSync(path.join(__dirname, '../db/schema_sqlite.sql'), 'utf-8');
        await db.exec(schema);
        console.log('Schema setup completed.');

        console.log('Reading triggers_sqlite.sql...');
        const triggers = fs.readFileSync(path.join(__dirname, '../db/triggers_sqlite.sql'), 'utf-8');
        await db.exec(triggers);
        console.log('Triggers and Views created.');

        const adminHash = await bcrypt.hash('admin123', 10);
        const analystHash = await bcrypt.hash('analyst123', 10);
        
        await db.run(`
            INSERT INTO users (username, email, password_hash, role) VALUES 
            ('admin', 'admin@securebank.com', ?, 'admin'),
            ('analyst', 'analyst@securebank.com', ?, 'analyst')
        `, [adminHash, analystHash]);

        const accounts = [
            ['Rahul Sharma', 'rahul@securebank.demo', '9876543210', 500000.00, 'savings', 'active'],
            ['Priya Patel', 'priya@securebank.demo', '9876543211', 12000.50, 'savings', 'active'],
            ['Amit Singh', 'amit@securebank.demo', '9876543212', 250000.00, 'current', 'active'],
            ['Sneha Reddy', 'sneha@securebank.demo', '9876543213', 0.00, 'savings', 'dormant'],
            ['Vikram Verma', 'vikram@securebank.demo', '9876543214', 1500000.00, 'fixed', 'active'],
            ['Anjali Desai', 'anjali@securebank.demo', '9876543215', -500.00, 'current', 'blocked'],
            ['Karan Malhotra', 'karan@securebank.demo', '9876543216', 75000.00, 'savings', 'active'],
            ['Neha Gupta', 'neha@securebank.demo', '9876543217', 32000.00, 'savings', 'active']
        ];

        for (const account of accounts) {
            await db.run(`INSERT INTO accounts (customer_name, email, phone, balance, account_type, status) VALUES (?, ?, ?, ?, ?, ?)`, account);
        }

        const types = ['deposit', 'withdraw', 'transfer'];
        const stat = ['success', 'pending', 'failed'];
        for (let i = 1; i <= 50; i++) {
            const accId = Math.floor(Math.random() * 8) + 1;
            const type = types[Math.floor(Math.random() * types.length)];
            const status = stat[Math.floor(Math.random() * stat.length)];
            const amount = Math.floor(Math.random() * 20000) + 100;
            let recipient_account_id = null;
            if (type === 'transfer') {
                let rec = Math.floor(Math.random() * 8) + 1;
                while (rec === accId) rec = Math.floor(Math.random() * 8) + 1;
                recipient_account_id = rec;
            }
            
            await db.run(`INSERT INTO transactions (account_id, amount, transaction_type, recipient_account_id, status, is_suspicious, device_info, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, 
                [accId, amount, type, recipient_account_id, status, 0, 'Browser - Chrome', `192.168.1.${Math.floor(Math.random()*255)}`]);
        }

        const flags = [
            [5, 2, 'High value transfer', 'high', 'open'],
            [12, 5, 'Unusual hour (02:30 AM)', 'medium', 'open'],
            [25, 3, 'Rapid transactions (5 in 10 mins)', 'high', 'open'],
            [40, 1, 'Abnormal amount spike', 'medium', 'resolved'],
            [48, 7, 'Multiple failed attempts prior to success', 'low', 'open']
        ];

        for (const flag of flags) {
            await db.run(`INSERT INTO suspicious_flags (transaction_id, account_id, reason, severity, status) VALUES (?, ?, ?, ?, ?)`, flag);
        }

        await db.run("UPDATE accounts SET balance = balance + 100 WHERE account_id = 1");
        await db.run("UPDATE accounts SET balance = balance - 50 WHERE account_id = 2");

        console.log('Database seeded successfully (SQLite)!');
    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        process.exit(0);
    }
}

runSeed();
