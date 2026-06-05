const { Pool } = require('pg');

const connectionString = 'postgresql://postgres.caqlhnzkqbrwtoljqyjj:Ux8tG0imh3PEKbMe@aws-1-ap-south-1.pooler.supabase.com:6543/postgres';
const pool = new Pool({ connectionString });

async function disable() {
    const client = await pool.connect();
    try {
        console.log('Dropping trigger to unblock seeding...');
        await client.query('DROP TRIGGER IF EXISTS trigger_update_utilization ON items');
        await client.query('DROP FUNCTION IF EXISTS update_warehouse_utilization()');
        console.log('Trigger dropped.');
    } catch (err) {
        console.error('Drop failed:', err);
    } finally {
        client.release();
        pool.end();
    }
}

disable();
