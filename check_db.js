const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.caqlhnzkqbrwtoljqyjj:Ux8tG0imh3PEKbMe@aws-1-ap-south-1.pooler.supabase.com:6543/postgres';

const pool = new Pool({
    connectionString
});

async function check() {
    try {
        const res = await pool.query("SELECT to_regclass('public.items') as table_exists");
        console.log('Table exists:', res.rows[0].table_exists);

        if (!res.rows[0].table_exists) {
            console.log('Schema appears missing. Checking for schema.sql...');
            const schemaPath = path.join(__dirname, 'backend', 'schema.sql');
            if (fs.existsSync(schemaPath)) {
                console.log('Found schema.sql. Would you like me to run it? (This is a check only script)');
            }
        }
    } catch (err) {
        console.error('Error connecting:', err);
    } finally {
        pool.end();
    }
}

check();
