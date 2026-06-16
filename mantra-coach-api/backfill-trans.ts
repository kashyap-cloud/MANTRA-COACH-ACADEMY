import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

const LANGUAGES = [
  'en', 'es', 'fr', 'pt', 'de', 'ar', 'hi', 'bn', 'zh', 'ja',
  'id', 'tr', 'vi', 'ko', 'ru', 'it', 'pl', 'th', 'tl'
];

async function translateText(text: string, targetLang: string) {
  if (!text || targetLang === 'en') return text;
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey) return text;

  try {
    const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        q: text,
        target: targetLang,
        format: 'text'
      })
    });
    const data = await response.json();
    return data.data.translations[0].translatedText;
  } catch (err) {
    console.error(`Translation failed for ${targetLang}:`, err);
    return text;
  }
}

async function backfill() {
  const contents = await sql`SELECT id, title, description, content_body FROM academy_content`;
  for (const c of contents) {
    console.log(`Checking ${c.id} (${c.title})...`);
    for (const langCode of LANGUAGES) {
      if (langCode === 'en') continue;
      
      const existing = await sql`SELECT id FROM content_translations WHERE content_id = ${c.id} AND language_code = ${langCode}`;
      if (existing.length === 0) {
        console.log(`Missing ${langCode} translations for ${c.id}. Translating...`);
        const translatedTitle = await translateText(c.title || '', langCode);
        const translatedDesc = await translateText(c.description || '', langCode);
        const translatedBody = await translateText(c.content_body || '', langCode);

        await sql`
          INSERT INTO content_translations (content_id, language_code, title, description, content_body)
          VALUES (${c.id}, ${langCode}, ${translatedTitle}, ${translatedDesc}, ${translatedBody})
        `;
        console.log(`Saved ${langCode} translations for ${c.id}.`);
      }
    }
  }
  console.log('Backfill complete!');
}

backfill().catch(console.error);
