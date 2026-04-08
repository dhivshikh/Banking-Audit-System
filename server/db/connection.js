const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');

let db;

async function getDB() {
    if (!db) {
        db = await open({
            filename: path.join(__dirname, 'secure_bank.sqlite'),
            driver: sqlite3.Database
        });
        
        // Add a query function to emulate mysql2's pool.query
        db.query = async function (sql, params = []) {
            // mysql2 uses ? for parameters which matches sqlite3
            if (sql.trim().toUpperCase().startsWith('SELECT') || 
                sql.trim().toUpperCase().startsWith('SHOW') ||
                sql.trim().toUpperCase().startsWith('DESCRIBE')) {
                const rows = await this.all(sql, params);
                return [rows, null]; // [rows, fields]
            } else {
                const result = await this.run(sql, params);
                return [{
                    insertId: result.lastID,
                    affectedRows: result.changes
                }, null];
            }
        };
    }
    return db;
}

module.exports = {
    getDB,
    // Add dummy objects to avoid breaking existing imports that expect a pool
    query: async (sql, params) => {
        const database = await getDB();
        return database.query(sql, params);
    },
    end: async () => {
        if (db) await db.close();
    }
};
