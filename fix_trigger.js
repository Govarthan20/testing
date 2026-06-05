const { Pool } = require('pg');

const connectionString = 'postgresql://postgres.caqlhnzkqbrwtoljqyjj:Ux8tG0imh3PEKbMe@aws-1-ap-south-1.pooler.supabase.com:6543/postgres';
const pool = new Pool({ connectionString });

async function fix() {
    try {
        const query = `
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
              SELECT COALESCE((SUM(quantity)::NUMERIC / NULLIF(warehouses.capacity, 0)), 0) * 100
              FROM items
              WHERE items.warehouse_id = target_warehouse_id
          )
          WHERE id = target_warehouse_id;

          IF (TG_OP = 'DELETE') THEN
              RETURN OLD;
          END IF;
          RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;

        console.log('Fixing trigger function...');
        await pool.query(query);
        console.log('Function fixed.');
    } catch (err) {
        console.error('Fix failed:', err);
    } finally {
        await pool.end();
    }
}

fix();
