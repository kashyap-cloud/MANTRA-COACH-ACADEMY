import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

async function test() {
  try {
    console.log("Creating test table...");
    await (sql as any).unsafe("CREATE TABLE IF NOT EXISTS integration_test (id serial PRIMARY KEY)");
    console.log("Test table created.");
    const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log("Current tables:", tables);
  } catch (err) {
    console.error("Test failed:", err);
  }
}

test();
