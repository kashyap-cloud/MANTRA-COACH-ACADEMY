import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

async function checkBranch() {
  try {
    const res = await sql`SELECT current_setting('neon.branch_name', true)`;
    console.log("Neon Branch Name:", res);
  } catch (err) {
    console.log("Could not get branch name (not on Neon or restricted):", err.message);
  }
}

checkBranch();
