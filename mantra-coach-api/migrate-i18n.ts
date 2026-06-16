import { Client, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import * as dotenv from 'dotenv';
dotenv.config();
neonConfig.webSocketConstructor = ws;

async function run() {
  const client = new Client(process.env.DATABASE_URL!);
  await client.connect();
  try {
    console.log('Running migration: Adding content_translations and removing author...');
    
    // 1. Create content_translations table
    await client.query(`
      CREATE TABLE IF NOT EXISTS content_translations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        content_id UUID REFERENCES academy_content(id) ON DELETE CASCADE,
        language_code VARCHAR(10) NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        content_body TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(content_id, language_code)
      );
    `);

    // 2. Remove author column from academy_content
    await client.query(`
      ALTER TABLE academy_content DROP COLUMN IF EXISTS author;
    `);

    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await client.end();
  }
}
run();
