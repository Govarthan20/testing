const { Pool } = require('pg');

const connectionString = 'postgresql://postgres.caqlhnzkqbrwtoljqyjj:Ux8tG0imh3PEKbMe@aws-1-ap-south-1.pooler.supabase.com:6543/postgres';
const pool = new Pool({ connectionString });

async function seed() {
    const client = await pool.connect();
    try {
        console.log('Seeding database...');
        await client.query('BEGIN');

        // 1. Get or Create Warehouse
        let res = await client.query("SELECT id FROM warehouses LIMIT 1");
        let warehouseId;

        if (res.rows.length === 0) {
            console.log('Creating warehouse...');
            res = await client.query("INSERT INTO warehouses (name, capacity) VALUES ('Main Distribution Center', 50000) RETURNING id");
        }
        warehouseId = res.rows[0].id;

        // 2. Clear existing items to avoid duplicates if re-run (optional, or just insert if not exists)
        // For this demo, let's just insert some random items if table is empty-ish
        const countRes = await client.query("SELECT COUNT(*) FROM items");
        if (parseInt(countRes.rows[0].count) < 5) {
            console.log('Inserting items...');

            const categories = ['Electronics', 'Clothing', 'Home', 'Outdoor', 'Toys'];
            const items = [];

            for (let i = 0; i < 20; i++) {
                const category = categories[Math.floor(Math.random() * categories.length)];
                const price = Math.floor(Math.random() * 500) + 20;
                const quantity = Math.floor(Math.random() * 500) + 10;

                items.push({
                    name: `${category} Item ${i + 1}`,
                    sku: `SKU-${Math.random().toString(36).substring(7).toUpperCase()}`,
                    category,
                    quantity,
                    unit_value: price,
                    warehouse_id: warehouseId
                });
            }

            for (const item of items) {
                const insertItem = `
                INSERT INTO items (name, sku, category, quantity, unit_value, warehouse_id)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING id
            `;
                const itemRes = await client.query(insertItem, [item.name, item.sku, item.category, item.quantity, item.unit_value, item.warehouse_id]);

                // 3. Create initial movement
                await client.query(
                    "INSERT INTO movements (item_id, type, quantity, reason, created_at) VALUES ($1, 'IN', $2, 'Initial Stock', NOW() - INTERVAL '1 day')",
                    [itemRes.rows[0].id, item.quantity]
                );
            }
        } else {
            console.log('Items already exist, skipping item seeding.');
        }


        // Force update warehouse utilization manually
        await client.query(`
        UPDATE warehouses 
        SET utilization_percentage = (
            SELECT COALESCE(SUM(quantity), 0)::NUMERIC / NULLIF(capacity, 0) * 100 
            FROM items 
            WHERE warehouse_id = $1
        )
        WHERE id = $1
    `, [warehouseId]);

        await client.query('COMMIT');
        console.log('Seeding completed.');

    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Seeding failed:', err);
    } finally {
        client.release();
        await pool.end();
    }
}

seed();
