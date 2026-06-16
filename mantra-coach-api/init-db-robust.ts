import { Client, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();
neonConfig.webSocketConstructor = ws;

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

async function init() {
  const client = new Client(DATABASE_URL);
  try {
    console.log("Connecting with Client (WebSocket enabled)...");
    await client.connect();
    console.log("Connected.");

    const schemaPath = path.join(process.cwd(), 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log("Executing schema...");
    // Split schema into individual statements because some drivers don't handle multi-statement queries well
    const commands = schema.split(';').map(s => s.trim()).filter(s => s.length > 0);
    
    for (const cmd of commands) {
        console.log(`Executing: ${cmd.substring(0, 50)}...`);
        await client.query(cmd);
    }
    
    console.log("Schema executed successfully.");

    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log("Tables found:", res.rows.map(r => r.table_name));

  } catch (err) {
    console.error("Initialization failed:", err);
  } finally {
    await client.end();
  }
}

init();
