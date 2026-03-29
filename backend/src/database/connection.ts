import pg from 'pg';
import { config } from '../config/env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.database.url,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err: Error) => {
  console.error('Unexpected error on idle client', err);
});

export async function initializeDatabase() {
  try {
    const client = await pool.connect();
    console.log('✓ Database connection established');
    client.release();
  } catch (error) {
    console.error('✗ Failed to connect to database:', error);
    console.error('Make sure PostgreSQL is running and DATABASE_URL is correct in .env');
    process.exit(1);
  }
}

export async function closeDatabase() {
  await pool.end();
  console.log('✓ Database connection closed');
}
