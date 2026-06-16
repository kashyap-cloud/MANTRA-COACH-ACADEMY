import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

async function debug() {
  try {
    console.log("Connected to:", process.env.DATABASE_URL?.split('@')[1]);
    
    const db = await sql`SELECT current_database(), current_user, current_schema()`;
    console.log("Context:", db);

    const tables = await sql`
      SELECT table_schema, table_name 
      FROM information_schema.tables 
      WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
    `;
    console.log("All non-system tables:", tables);

    console.log("Attempting to create a table explicitly...");
    await sql`CREATE TABLE IF NOT EXISTS public.final_test (id serial PRIMARY KEY, created_at timestamp default now())`;
    console.log("Table 'final_test' created (or already exists).");

    const after = await sql`SELECT table_name FROM information_schema.tables WHERE table_name = 'final_test'`;
    console.log("Verification check:", after);

  } catch (err) {
    console.error("Debug failed:", err);
  }
}

debug();
