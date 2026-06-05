import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
});

export const db = {
    query: (text: string, params?: any[]) => pool.query(text, params),
    connect: () => pool.connect(),
};
