/**
 * PostgreSQL database connection pool
 * Uses the DATABASE_URL environment variable set in docker-compose.yml
 * Inside Docker: postgres://blush_user:blush_pass@db:5432/blush_beauty
 *   ("db" is the Docker Compose service name — not localhost)
 */

const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Test connection on startup
pool.connect()
  .then(() => console.log('✅ Connected to PostgreSQL'))
  .catch((err) => console.error('❌ DB connection error:', err.message));

module.exports = pool;
