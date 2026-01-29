import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || '94.72.106.77',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  user: process.env.MYSQL_USER || 'ryzon',
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE || 'ivex',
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

export async function runMigrations() {
  const columns = [
    { name: 'access_token', type: 'TEXT' },
    { name: 'duid', type: 'VARCHAR(255)' },
    { name: 'idfa', type: 'VARCHAR(255)' },
    { name: 'token_name', type: 'VARCHAR(255)' },
    { name: 'snuid', type: 'VARCHAR(255)' },
    { name: 'email', type: 'VARCHAR(255)' },
    { name: 'device_token', type: 'TEXT' },
    { name: 'is_active', type: 'BOOLEAN DEFAULT TRUE' },
  ];

  for (const column of columns) {
    try {
      const [rows] = await pool.query(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'ivex' AND TABLE_NAME = 'socket_status' AND COLUMN_NAME = ?`,
        [column.name]
      );
      
      if (Array.isArray(rows) && rows.length === 0) {
        await pool.query(`ALTER TABLE socket_status ADD COLUMN ${column.name} ${column.type} DEFAULT NULL`);
        console.log(`Column ${column.name} added to socket_status table`);
      } else {
        console.log(`Column ${column.name} already exists`);
      }
    } catch (error: any) {
      console.error(`Error handling column ${column.name}:`, error.message);
    }
  }
}

export async function testConnection() {
  try {
    const result = await query('SELECT NOW() as now');
    console.log('Database connection successful:', result.rows[0]);
    await runMigrations();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export { pool };
