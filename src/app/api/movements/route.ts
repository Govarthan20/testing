
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');

    try {
        let query = `
            SELECT m.*, i.name as item_name 
            FROM movements m 
            LEFT JOIN items i ON m.item_id = i.id
        `;
        const params: any[] = [];

        if (itemId) {
            params.push(itemId);
            query += ` WHERE m.item_id = $${params.length}`;
        }

        query += ` ORDER BY m.created_at DESC`;

        const { rows } = await db.query(query, params);

        // Format to match previous Supabase shape: { ..., items: { name: ... } }
        const formattedRows = rows.map(row => {
            const { item_name, ...rest } = row;
            return {
                ...rest,
                items: { name: item_name }
            };
        });

        return NextResponse.json(formattedRows);
    } catch (error) {
        console.error('Movements API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch movements' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const client = await db.connect(); // Get a client from the pool for transaction
    try {
        const body = await request.json();
        const { item_id, type, quantity, reason, user_id } = body;

        await client.query('BEGIN');

        // 1. Insert Movement
        const insertQuery = `
            INSERT INTO movements (item_id, type, quantity, reason, user_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;
        const { rows: movementRows } = await client.query(insertQuery, [item_id, type, quantity, reason, user_id]);
        const movement = movementRows[0];

        // 2. Update Item Quantity
        const adjustment = type === 'IN' ? quantity : -quantity;

        // Fetch current quantity to ensure consistency (optional if using pure update relative)
        // But let's simple UPDATE items SET quantity = quantity + $2
        const updateQuery = `
            UPDATE items 
            SET quantity = quantity + $1 
            WHERE id = $2
            RETURNING quantity
        `;
        await client.query(updateQuery, [adjustment, item_id]);

        await client.query('COMMIT');

        return NextResponse.json(movement, { status: 201 });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Record Movement Error:', error);
        return NextResponse.json({ error: 'Failed to record movement' }, { status: 500 });
    } finally {
        client.release();
    }
}
