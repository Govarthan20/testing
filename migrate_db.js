const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.caqlhnzkqbrwtoljqyjj:Ux8tG0imh3PEKbMe@aws-1-ap-south-1.pooler.supabase.com:6543/postgres';

const pool = new Pool({
    connectionString
});

async function migrate() {
    try {
        const schemaPath = path.join(__dirname, 'backend', 'schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Running migration from schema.sql...');
        await pool.query(sql);
        console.log('Migration completed successfully.');

        // Check again
        const res = await pool.query("SELECT to_regclass('public.items') as table_exists");
        console.log('Table items now exists:', res.rows[0].table_exists);

    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await pool.end();
    }
}

migrate();
