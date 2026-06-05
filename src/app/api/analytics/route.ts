
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    try {
        // Parallel queries using raw SQL
        const [
            itemsResult,
            warehousesResult,
            movementsResult,
            itemCountResult,
            categoryResult
        ] = await Promise.all([
            db.query('SELECT SUM(quantity * unit_value) as total_value FROM items'),
            db.query('SELECT AVG(utilization_percentage) as avg_utilization FROM warehouses'),
            db.query("SELECT COUNT(*) as count FROM movements WHERE created_at >= NOW() - INTERVAL '30 days'"),
            db.query('SELECT COUNT(*) as count FROM items'),
            db.query('SELECT category, SUM(quantity) as stock FROM items GROUP BY category')
        ]);

        // 1. Total Inventory Value
        const totalValue = parseFloat(itemsResult.rows[0].total_value) || 0;

        // 2. Capacity Utilization (Average across warehouses)
        const avgUtilization = parseFloat(warehousesResult.rows[0].avg_utilization) || 0;

        // 3. Stock Rotation (Turnover Rate)
        // Simulated: (Movements Out Count / Total Items) * scalar
        const movementCount = parseInt(movementsResult.rows[0].count, 10) || 0;
        const totalItems = parseInt(itemCountResult.rows[0].count, 10) || 1;

        const rotationRate = (movementCount / totalItems) * 0.5;

        // 4. Days of Supply
        const daysOfSupply = rotationRate > 0 ? (30 / rotationRate) : 999;

        // 5. Category Breakdown
        const categoryBreakdown = categoryResult.rows.map(row => ({
            name: row.category,
            stock: parseInt(row.stock, 10) || 0,
            capacity: 1000 // Placeholder or calculated per category if applicable
        }));

        return NextResponse.json({
            inventoryValue: totalValue,
            capacityUtilization: avgUtilization,
            stockRotation: rotationRate.toFixed(2),
            daysOfSupply: Math.round(daysOfSupply),
            timestamp: new Date().toISOString(),
            categoryBreakdown
        });

    } catch (error) {
        console.error('Analytics API Error:', error);
        return NextResponse.json({ error: 'Failed to generate analytics' }, { status: 500 });
    }
}
