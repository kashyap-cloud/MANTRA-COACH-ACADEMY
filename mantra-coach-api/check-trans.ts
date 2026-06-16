import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

const LANGUAGES = [
  'en', 'es', 'fr', 'pt', 'de', 'ar', 'hi', 'bn', 'zh', 'ja',
  'id', 'tr', 'vi', 'ko', 'ru', 'it', 'pl', 'th', 'tl'
];

async function checkMissing() {
  const contents = await sql`SELECT id, title FROM academy_content`;
  let totalMissing = 0;
  for (const c of contents) {
    const existing = await sql`SELECT language_code FROM content_translations WHERE content_id = ${c.id}`;
    const existingCodes = existing.map(x => x.language_code);
    
    const missing = LANGUAGES.filter(l => l !== 'en' && !existingCodes.includes(l));
    if (missing.length > 0) {
      console.log(`Content ${c.id} (${c.title}) missing: ${missing.join(', ')}`);
      totalMissing += missing.length;
    }
  }
  console.log(`Total missing translations: ${totalMissing}`);
}

checkMissing().catch(console.error);
