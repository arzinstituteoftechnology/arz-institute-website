import mysql from "mysql2/promise";

// MySQL connection pool. Credentials come from environment variables
// (MYSQL_HOST / MYSQL_PORT / MYSQL_USER / MYSQL_PASSWORD / MYSQL_DATABASE).
// On Vercel set them in Project Settings -> Environment Variables.
// The database itself is created in Hostinger hPanel (MySQL Databases)
// with remote access allowed for the Vercel deployment, or any MySQL host.
let pool: mysql.Pool | null = null;

export function isDbConfigured(): boolean {
  return Boolean(
    process.env.MYSQL_HOST &&
      process.env.MYSQL_USER &&
      process.env.MYSQL_DATABASE,
  );
}

export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD || "",
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 5,
      connectTimeout: 10000,
    });
  }
  return pool;
}

let tableReady = false;

export async function ensureLeadsTable(): Promise<void> {
  if (tableReady) return;
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS leads (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      service VARCHAR(120) NOT NULL,
      message TEXT NULL,
      source VARCHAR(60) NOT NULL DEFAULT 'website',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_leads_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  tableReady = true;
}

let settingsReady = false;

export async function ensureSettingsTable(): Promise<void> {
  if (settingsReady) return;
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      \`key\` VARCHAR(80) PRIMARY KEY,
      value MEDIUMTEXT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  settingsReady = true;
}
