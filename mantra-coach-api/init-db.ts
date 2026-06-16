import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

async function init() {
  console.log("Starting database initialization...");
  const schemaPath = path.join(process.cwd(), 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  // Split by ';' but be careful of content bodies or strings
  // Our schema is simple enough that splitting by ';' should work as long as no data contains it
  const commands = schema
    .split(';')
    .map(cmd => cmd.trim())
    .filter(cmd => cmd.length > 0);

  for (const cmd of commands) {
    try {
      console.log(`Executing: ${cmd.substring(0, 50)}...`);
      // Use the [cmd] array trick to pass a raw string to the template tag
      await sql([cmd] as any);
      console.log("Success.");
    } catch (err) {
      console.error(`Failed executing command: ${cmd}`);
      console.error(err);
      // Don't exit yet, try to continue
    }
  }

  console.log("Verifying tables...");
  const result = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
  `;
  console.log("Tables in database:", result.map(r => r.table_name).join(', '));
  
  console.log("Done.");
}

init();
