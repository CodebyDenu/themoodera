import mysql from "mysql2/promise";

const globalForMysql = globalThis as unknown as {
  __tmePool?: mysql.Pool;
  __tmeSchemaReady?: boolean;
};

export function isMysqlConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL ||
      (process.env.MYSQL_HOST &&
        process.env.MYSQL_USER &&
        process.env.MYSQL_DATABASE)
  );
}

export function getPool(): mysql.Pool {
  if (!isMysqlConfigured()) {
    throw new Error(
      "MySQL is not configured. Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE (or DATABASE_URL)."
    );
  }

  if (!globalForMysql.__tmePool) {
    if (process.env.DATABASE_URL) {
      globalForMysql.__tmePool = mysql.createPool(process.env.DATABASE_URL);
    } else {
      globalForMysql.__tmePool = mysql.createPool({
        host: process.env.MYSQL_HOST || "127.0.0.1",
        port: Number(process.env.MYSQL_PORT || 3306),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD || "",
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        // Needed for MySQL 8 caching_sha2_password over local non-TLS connections
        allowPublicKeyRetrieval: true,
      });
    }
  }

  return globalForMysql.__tmePool;
}

export async function ensureTables(): Promise<void> {
  if (globalForMysql.__tmeSchemaReady) return;
  const pool = getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      name VARCHAR(120) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      fourthwall_order_id VARCHAR(128) NOT NULL UNIQUE,
      customer_email VARCHAR(255),
      customer_name VARCHAR(255),
      subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      currency VARCHAR(10) NOT NULL DEFAULT 'USD',
      status VARCHAR(64) NOT NULL DEFAULT 'PLACED',
      items_json JSON,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      event_name VARCHAR(64) NOT NULL,
      product_id VARCHAR(128),
      product_slug VARCHAR(255),
      variant_id VARCHAR(128),
      value DECIMAL(10, 2),
      currency VARCHAR(10) DEFAULT 'USD',
      cart_id VARCHAR(128),
      session_id VARCHAR(128),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_event_name_created (event_name, created_at)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS store_settings (
      setting_key VARCHAR(100) PRIMARY KEY,
      setting_value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product_image_overrides (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_slug VARCHAR(255) NOT NULL,
      image_url VARCHAR(1024) NOT NULL,
      alt_text VARCHAR(255),
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_product_slug (product_slug)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      name VARCHAR(120) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      address_line1 VARCHAR(255),
      city VARCHAR(120),
      country VARCHAR(120),
      postal_code VARCHAR(40),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product_reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_slug VARCHAR(255) NOT NULL,
      author_name VARCHAR(120) NOT NULL,
      author_location VARCHAR(120),
      rating INT NOT NULL DEFAULT 5,
      variant_label VARCHAR(160),
      fit_label VARCHAR(64) DEFAULT 'True to Size',
      quality_score INT NOT NULL DEFAULT 5,
      body TEXT NOT NULL,
      verified_buyer TINYINT(1) NOT NULL DEFAULT 1,
      helpful_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_reviews_slug (product_slug, created_at)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL,
      order_number VARCHAR(120),
      subject VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ad_funnel_events (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      session_id VARCHAR(128) NOT NULL,
      traffic_source VARCHAR(32) NOT NULL DEFAULT 'organic',
      has_gclid TINYINT(1) NOT NULL DEFAULT 0,
      utm_source VARCHAR(128),
      utm_medium VARCHAR(128),
      utm_campaign VARCHAR(255),
      utm_content VARCHAR(255),
      utm_term VARCHAR(255),
      event_name VARCHAR(64) NOT NULL,
      page_path VARCHAR(255),
      product_slug VARCHAR(255),
      variant_label VARCHAR(255),
      value DECIMAL(10, 2),
      currency VARCHAR(10) DEFAULT 'GBP',
      device_type VARCHAR(16) DEFAULT 'desktop',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_funnel_source_created (traffic_source, created_at),
      INDEX idx_funnel_session (session_id, created_at)
    )
  `);

  globalForMysql.__tmeSchemaReady = true;
}
