import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: '94.72.106.77',
  port: parseInt(process.env.DATABASE_PORT || '3306'),
  user: 'ryzon',
  password: 'zain0980',
  database: 'ivex',
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  connectTimeout: 10000,
}); 

export async function query(sql: string, params?: any[]) {
  const start = Date.now();
  try {
    const [rows] = await pool.query(sql, params);
    const duration = Date.now() - start;
    console.log('Executed query', { sql: sql.substring(0, 50), duration, rowCount: Array.isArray(rows) ? rows.length : 0 });
    return { rows: rows as any[] };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

export async function testConnection() {
  try {
    const result = await query('SELECT NOW() as now');
    console.log('Database connection successful:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export { pool };
