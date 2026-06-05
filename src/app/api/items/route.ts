
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const category = searchParams.get('category');
    const lowStock = searchParams.get('lowStock');

    try {
        let query = 'SELECT * FROM items WHERE 1=1';
        const params: any[] = [];

        if (id) {
            params.push(id);
            query += ` AND id = $${params.length}`;
        }
        if (category) {
            params.push(category);
            query += ` AND category = $${params.length}`;
        }
        if (lowStock === 'true') {
            query += ` AND quantity < 10`;
        }

        const { rows } = await db.query(query, params);
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Items API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        let { name, sku, category, quantity, warehouse_id } = body;

        // Basic validation
        if (!name || !sku) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Handle missing warehouse_id by fetching the first available warehouse
        if (!warehouse_id) {
            const wRes = await db.query('SELECT id FROM warehouses LIMIT 1');
            if (wRes.rows.length > 0) {
                warehouse_id = wRes.rows[0].id;
            } else {
                return NextResponse.json({ error: 'No warehouse found to assign item to.' }, { status: 400 });
            }
        }

        const query = `
            INSERT INTO items (name, sku, category, quantity, warehouse_id, location)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;
        const values = [name, sku, category, quantity, warehouse_id, body.location];

        const { rows } = await db.query(query, values);
        return NextResponse.json(rows[0], { status: 201 });
    } catch (error) {
        console.error('Create Item Error:', error);
        return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, ...updates } = body;

        if (!id) return NextResponse.json({ error: 'Item ID required' }, { status: 400 });

        const keys = Object.keys(updates);
        if (keys.length === 0) return NextResponse.json({ error: 'No updates provided' }, { status: 400 });

        const setClause = keys.map((key, index) => `${key} = $${index + 2}`).join(', ');
        const values = [id, ...Object.values(updates)];

        const query = `
            UPDATE items
            SET ${setClause}
            WHERE id = $1
            RETURNING *
        `;

        const { rows } = await db.query(query, values);
        return NextResponse.json(rows[0] || null);
    } catch (error) {
        console.error('Update Item Error:', error);
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'Item ID required' }, { status: 400 });

        const query = 'DELETE FROM items WHERE id = $1 RETURNING *';
        const { rows } = await db.query(query, [id]);

        if (rows.length === 0) {
            return NextResponse.json({ error: 'Item not found' }, { status: 404 });
        }

        return NextResponse.json(rows[0]);
    } catch (error) {
        console.error('Delete Item Error:', error);
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}
