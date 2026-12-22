import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';
import { projects as builtInProjects } from '../data/projects';

const globalForDb = globalThis as unknown as { portfolioPool?: Pool };

/** Returns the shared MySQL pool, or null when the DB_* settings are missing. */
export function getPool(): Pool | null {
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT, DB_SSL } = process.env;
  if (!DB_HOST || !DB_USER || !DB_NAME) return null;

  if (!globalForDb.portfolioPool) {
    globalForDb.portfolioPool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT) || 3306,
      user: DB_USER,
      password: DB_PASSWORD ?? '',
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
      connectTimeout: 8000,
      // Return DATE / TIMESTAMP columns as plain strings ("2026-10-06").
      dateStrings: true,
      charset: 'utf8mb4',
      ssl: DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    });
  }
  return globalForDb.portfolioPool;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP NULL DEFAULT NULL,
    UNIQUE KEY uniq_admin_email (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS images (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mime VARCHAR(50) NOT NULL,
    data MEDIUMBLOB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS gallery_photos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    image_id INT UNSIGNED NULL,
    image_url VARCHAR(500) NULL,
    caption VARCHAR(200) NOT NULL DEFAULT '',
    alt VARCHAR(200) NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_gallery_order (sort_order)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS projects (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(60) NOT NULL,
    tags TEXT NULL,
    image_id INT UNSIGNED NULL,
    image_url VARCHAR(500) NULL,
    image_position VARCHAR(10) NOT NULL DEFAULT 'top',
    role VARCHAR(120) NULL,
    code_url VARCHAR(500) NULL,
    live_url VARCHAR(500) NULL,
    status VARCHAR(20) NULL,
    visible TINYINT(1) NOT NULL DEFAULT 1,
    client VARCHAR(120) NULL,
    details TEXT NULL,
    features TEXT NULL,
    extra_image_ids TEXT NULL,
    project_date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_projects_date (project_date)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE IF NOT EXISTS testimonials (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    quote TEXT NOT NULL,
    name VARCHAR(120) NOT NULL,
    title VARCHAR(160) NOT NULL DEFAULT '',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

/** Columns added after the first release: older databases get them automatically. */
const PROJECT_COLUMNS: [string, string][] = [
  ['status', 'VARCHAR(20) NULL'],
  ['visible', 'TINYINT(1) NOT NULL DEFAULT 1'],
  ['client', 'VARCHAR(120) NULL'],
  ['details', 'TEXT NULL'],
  ['features', 'TEXT NULL'],
  ['extra_image_ids', 'TEXT NULL'],
];

async function addMissingColumns(pool: Pool, table: string, columns: [string, string][]): Promise<string[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
    [table],
  );
  const existing = new Set(rows.map((r) => String(r.name).toLowerCase()));
  const added: string[] = [];
  for (const [name, definition] of columns) {
    if (existing.has(name)) continue;
    await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${name}\` ${definition}`);
    added.push(name);
  }
  return added;
}

/**
 * Runs once, right after the project detail columns are added to an older database:
 * projects you already imported get the built-in overview, features and client (only where empty).
 */
async function backfillProjectDetails(pool: Pool) {
  for (const p of builtInProjects) {
    if (!p.details && !p.features?.length && !p.client) continue;
    await pool.execute(
      `UPDATE projects SET
         client = COALESCE(client, ?),
         details = COALESCE(details, ?),
         features = CASE WHEN features IS NULL OR features = '[]' THEN ? ELSE features END
       WHERE title = ?`,
      [p.client ?? null, p.details ?? null, p.features?.length ? JSON.stringify(p.features) : null, p.title],
    );
  }
}

let schemaReady: Promise<void> | null = null;

/** Creates the tables on first use, so no manual SQL is required. */
export function ensureSchema(pool: Pool): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      for (const sql of SCHEMA) await pool.query(sql);
      const added = await addMissingColumns(pool, 'projects', PROJECT_COLUMNS);
      if (added.includes('details')) await backfillProjectDetails(pool);
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}
