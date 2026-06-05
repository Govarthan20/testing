
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

// Mock data in case DB doesn't have the table yet, 
// but we will try to query DB first.
const MOCK_STAFF = [
    {
        id: '1',
        name: 'Alex Johnson',
        role: 'Warehouse Manager',
        email: 'alex.j@wms.com',
        status: 'Active',
        lastActive: '2 mins ago',
        avatar: null
    },
    {
        id: '2',
        name: 'Sarah Connor',
        role: 'Logistics Coordinator',
        email: 'sarah.c@wms.com',
        status: 'Busy',
        lastActive: '1 hour ago',
        avatar: null
    },
    {
        id: '3',
        name: 'Mike Ross',
        role: 'Picker',
        email: 'mike.r@wms.com',
        status: 'Offline',
        lastActive: '2 days ago',
        avatar: null
    },
    {
        id: '4',
        name: 'Jessica Pearson',
        role: 'Administrator',
        email: 'j.pearson@wms.com',
        status: 'Active',
        lastActive: 'Now',
        avatar: null
    }
];

export async function GET() {
    // In a real scenario, we would query the 'staff' or 'profiles' table.
    // const { data, error } = await supabase.from('staff').select('*');

    // For now, return mock data to ensure UI works immediately.
    return NextResponse.json(MOCK_STAFF);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        // Here we would insert into DB
        // const { data, error } = await supabase.from('staff').insert(body).select();

        // Mock success
        const newStaff = {
            id: Math.random().toString(36).substr(2, 9),
            ...body,
            status: 'Active',
            lastActive: 'Just now'
        };

        return NextResponse.json(newStaff);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create staff' }, { status: 500 });
    }
}
