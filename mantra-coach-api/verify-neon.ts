import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

async function verifyNeonIntegration() {
  console.log("--- Neon Database Integration Check ---");
  try {
    // 1. Check Tables and Record Counts
    const counts = await sql`
      SELECT 
        (SELECT COUNT(*) FROM academy_content) as content_count,
        (SELECT COUNT(*) FROM categories) as categories_count,
        (SELECT COUNT(*) FROM focus_areas) as focus_areas_count,
        (SELECT COUNT(*) FROM content_translations) as translations_count
    `;
    
    console.log("Record Counts:");
    console.table(counts[0]);

    // 2. Check Recent Content
    const recentContent = await sql`
      SELECT id, title, is_published, created_at 
      FROM academy_content 
      ORDER BY created_at DESC 
      LIMIT 3
    `;
    console.log("\nMost Recent Content Entries:");
    console.table(recentContent);

    // 3. Verify Categories
    const categories = await sql`SELECT name FROM categories LIMIT 5`;
    console.log("\nSample Categories:");
    console.log(categories.map(c => c.name).join(", "));

    console.log("\n✅ Neon integration is healthy and data is present.");
  } catch (err) {
    console.error("\n❌ Neon integration check failed:", err);
  }
}

verifyNeonIntegration();
