const { Pool } = require('pg');

const connectionString = 'postgresql://postgres.caqlhnzkqbrwtoljqyjj:Ux8tG0imh3PEKbMe@aws-1-ap-south-1.pooler.supabase.com:6543/postgres';
const pool = new Pool({ connectionString });

async function fix() {
    const client = await pool.connect();
    try {
        console.log('Dropping and recreating trigger...');
        await client.query('BEGIN');

        await client.query('DROP TRIGGER IF EXISTS trigger_update_utilization ON items');
        await client.query('DROP FUNCTION IF EXISTS update_warehouse_utilization()');

        await client.query(`
      CREATE OR REPLACE FUNCTION update_warehouse_utilization()
      RETURNS TRIGGER AS $$
      DECLARE
          target_warehouse_id UUID;
      BEGIN
          IF (TG_OP = 'DELETE') THEN
              target_warehouse_id := OLD.warehouse_id;
          ELSE
              target_warehouse_id := NEW.warehouse_id;
          END IF;

          UPDATE warehouses
          SET utilization_percentage = (
              SELECT COALESCE(SUM(quantity), 0)::NUMERIC / NULLIF(capacity, 0) * 100
              FROM items
              WHERE warehouse_id = target_warehouse_id
          )
          WHERE id = target_warehouse_id;

          RETURN NULL;
      END;
      $$ LANGUAGE plpgsql;
    `);

        await client.query(`
      CREATE TRIGGER trigger_update_utilization
      AFTER INSERT OR UPDATE OF quantity OR DELETE ON items
      FOR EACH ROW
      EXECUTE FUNCTION update_warehouse_utilization();
    `);

        await client.query('COMMIT');
        console.log('Trigger dropped and recreated successfully.');

    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Fix failed:', err);
    } finally {
        client.release();
        await pool.end();
    }
}

fix();
