
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    try {
        // 1. Fetch Critical Low Stock Alerts
        const lowStockRes = await db.query(`
            SELECT id, name, sku, quantity 
            FROM items 
            WHERE quantity < 20 
            ORDER BY quantity ASC 
            LIMIT 5
        `);

        const stockAlerts = lowStockRes.rows.map((item) => ({
            id: `stock-${item.id}`,
            itemId: item.id, // Exposed for navigation
            type: 'critical',
            message: `Low Stock: ${item.name} (${item.sku}) - Only ${item.quantity} left`,
            timestamp: 'Real-time'
        }));

        // 2. Fetch Recent Movements
        const moveRes = await db.query(`
            SELECT m.id, m.type, m.quantity, m.created_at, m.item_id, i.name 
            FROM movements m
            JOIN items i ON m.item_id = i.id
            ORDER BY m.created_at DESC
            LIMIT 10
        `);

        const formatTime = (dateStr: string) => {
            const date = new Date(dateStr);
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMins / 60);

            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins}m ago`;
            if (diffHours < 24) return `${diffHours}h ago`;
            return 'Yesterday';
        };

        const moveAlerts = moveRes.rows.map((m) => ({
            id: `move-${m.id}`,
            itemId: m.item_id, // Exposed for navigation
            type: m.type === 'OUT' ? 'warning' : 'info',
            message: `${m.type === 'IN' ? 'Restock' : 'Dispatch'}: ${m.quantity} ${m.name}`,
            timestamp: formatTime(m.created_at)
        }));

        // Combine
        const combined = [...stockAlerts, ...moveAlerts].slice(0, 10);

        return NextResponse.json(combined);
    } catch (error) {
        console.error('Alerts API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
    }
}
