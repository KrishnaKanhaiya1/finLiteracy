import { pool } from './connection.js';

export class Database {
  private static pool = pool;

  private static normalizeValue(value: unknown) {
    if (value === undefined) return null;
    if (value !== null && typeof value === 'object') {
      return JSON.stringify(value);
    }
    return value;
  }

  static async query(text: string, params?: any[]) {
    const start = Date.now();
    try {
      const res = await this.pool.query(text, params);
      const duration = Date.now() - start;
      if (process.env.NODE_ENV === 'development') {
        console.log('Executed query', { text, duration: `${duration}ms`, rows: res.rowCount });
      }
      return res;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  static async queryOne(text: string, params?: any[]) {
    const res = await this.query(text, params);
    return res.rows[0];
  }

  static async findById(table: string, id: string) {
    return this.queryOne(
      `SELECT * FROM ${table} WHERE id = $1`,
      [id]
    );
  }

  static async create(table: string, data: Record<string, any>) {
    const keys = Object.keys(data);
    const values = Object.values(data).map((value) => this.normalizeValue(value));
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    
    return this.queryOne(
      `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders}) RETURNING *`,
      values
    );
  }

  static async update(table: string, id: string, data: Record<string, any>) {
    const keys = Object.keys(data);
    const values = Object.values(data).map((value) => this.normalizeValue(value));
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');
    
    return this.queryOne(
      `UPDATE ${table} SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $${keys.length + 1} RETURNING *`,
      [...values, id]
    );
  }

  static async delete(table: string, id: string) {
    return this.query(
      `DELETE FROM ${table} WHERE id = $1`,
      [id]
    );
  }
}
