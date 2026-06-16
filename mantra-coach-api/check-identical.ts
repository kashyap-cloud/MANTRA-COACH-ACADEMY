import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

async function checkIdentical() {
  const contents = await sql`SELECT id, title FROM academy_content`;
  let totalIdentical = 0;
  let log = "";
  for (const c of contents) {
    const translations = await sql`SELECT language_code, title FROM content_translations WHERE content_id = ${c.id}`;
    const identicalLangs = translations.filter(t => t.title === c.title && t.language_code !== 'en').map(t => t.language_code);
    
    if (identicalLangs.length > 0) {
       log += `Content ${c.id} (${c.title}) has identical translations for: ${identicalLangs.join(', ')}\n`;
       totalIdentical += identicalLangs.length;
    }
  }
  log += `\nTotal fallback/identical translations: ${totalIdentical}\n`;
  fs.writeFileSync('identical-trans-log.txt', log);
  console.log('Done reporting identical translations.');
}

checkIdentical().catch(console.error);
