const { Pool } = require('pg');
const path = require('path');
const fs = require('fs');

// Simple dotenv parser
function loadEnv(filePath) {
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        content.split('\n').forEach(line => {
            const [key, value] = line.split('=');
            if (key && value) {
                process.env[key.trim()] = value.trim();
            }
        });
    }
}

loadEnv('.env.local');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function run() {
    try {
        console.log("Checking 'warehouses' table...");
        const res = await pool.query('SELECT * FROM warehouses');
        console.log(`Found ${res.rows.length} warehouses.`);
        console.log(res.rows);

        if (res.rows.length === 0) {
            console.log("No warehouses found. Inserting default warehouse with ID 1...");
            // Explicitly inserting ID 1 if possible, or letting serial handle it
            // Attempting to set ID explicitly for consistency
            try {
                await pool.query("INSERT INTO warehouses (name, location, capacity) VALUES ('Main Warehouse', 'System', 10000)");
                console.log("Created Main Warehouse.");
            } catch (e) {
                console.log("Error inserting warehouse:", e.message);
            }
        }

        // Check items structure for constraints
        console.log("Checking 'items' columns...");
        const table = await pool.query("SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'items'");
        table.rows.forEach(r => console.log(`${r.column_name} (${r.data_type}) nullable: ${r.is_nullable}`));

    } catch (e) {
        console.error("Database Error:", e);
    } finally {
        pool.end();
    }
}

run();
