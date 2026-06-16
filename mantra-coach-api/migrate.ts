import { Client, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import * as dotenv from 'dotenv';

dotenv.config();
neonConfig.webSocketConstructor = ws;

const sql = new Client(process.env.DATABASE_URL!);

async function migrate() {
  await sql.connect();
  try {
    console.log("Adding missing columns to academy_content...");
    
    // Check if columns exist first (idempotent migration)
    await sql.query(`
      ALTER TABLE academy_content 
      ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'English',
      ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS author TEXT,
      ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;
    `);
    
    console.log("Migration successful.");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await sql.end();
  }
}

migrate();
