import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';

dotenv.config({ path: './.env' }); // Assuming we run from mantra-coach-api dir

const sql = neon(process.env.DATABASE_URL);

const CATEGORIES = [
  "Balance",
  "Communication",
  "Empowerment",
  "Performance",
  "Presence",
  "Purpose",
  "Uncategorized",
];

const FOCUS_AREAS = [
  "Appreciation",
  "Authenticity",
  "Centeredness",
  "Collaboration",
  "Communication",
  "Conflict Management",
  "Delegation",
  "Emotional Intelligence",
  "Emotional Regulation",
  "Feedback",
  "Goal Setting",
  "Growth Mindset",
  "Mindfulness",
  "Motivation",
  "Problem Solving",
  "Resilience",
  "Time Management",
  "Values",
  "Vision",
];

async function seed() {
  console.log("Seeding categories...");
  for (const cat of CATEGORIES) {
    await sql`
      INSERT INTO categories (name) VALUES (${cat})
      ON CONFLICT (name) DO NOTHING
    `;
  }
  
  console.log("Seeding focus areas...");
  for (const area of FOCUS_AREAS) {
    await sql`
      INSERT INTO focus_areas (name) VALUES (${area})
      ON CONFLICT (name) DO NOTHING
    `;
  }
  
  console.log("Seeding complete!");
}

seed().catch(console.error);
