import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

const LANGUAGES = [
  'en', 'es', 'fr', 'pt', 'de', 'ar', 'hi', 'bn', 'zh', 'ja',
  'id', 'tr', 'vi', 'ko', 'ru', 'it', 'pl', 'th', 'tl'
];

async function checkMissing() {
  const contents = await sql`SELECT id, title FROM academy_content`;
  let totalMissing = 0;
  let log = "";
  for (const c of contents) {
    const existing = await sql`SELECT language_code FROM content_translations WHERE content_id = ${c.id}`;
    const existingCodes = existing.map(x => x.language_code);
    
    const missing = LANGUAGES.filter(l => l !== 'en' && !existingCodes.includes(l));
    if (missing.length > 0) {
      log += `Content ${c.id} (${c.title}) missing: ${missing.join(', ')}\n`;
      totalMissing += missing.length;
    }
  }
  log += `\nTotal missing translations: ${totalMissing}\n`;
  fs.writeFileSync('missing-trans-log.txt', log);
  console.log('Done reporting.');
}

checkMissing().catch(console.error);
