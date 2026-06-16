import { serve } from '@hono/node-server';
import { Hono, Context } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';

dotenv.config();

const app = new Hono({ strict: false });

// 1. Connectivity Check
if (!process.env.DATABASE_URL) {
  console.error("[CRITICAL] DATABASE_URL is not defined in environment variables!");
}
const sql = neon(process.env.DATABASE_URL || '');

// 2. Global Middleware
app.use('*', cors());
app.use('*', logger());

// 3. Resilient Health Handlers (Minimalist to keep it "hidden")
const ok = (c: Context) => c.text('OK', 200);

app.get('/', ok);
app.get('/coach_api', ok);
app.get('/coach_api/', ok);
app.get('/mantracoach_api', ok);
app.get('/mantracoach_api/', ok);
app.get('/health', ok);

// 4. Unified Route Definition System
const api = new Hono({ strict: false });

// --- AUTH HANDSHAKE ---
api.post('/user/user-info', async (c: Context) => {
  try {
    const { token } = await c.req.json();
    if (!token) return c.json({ error: 'Token required' }, 400);

    const numericId = Math.abs(token.split('-').reduce((a: number, b: string) => a + (parseInt(b, 16) || 0), 0)) % 9007199254740991;

    await sql`CREATE TABLE IF NOT EXISTS users (id BIGINT PRIMARY KEY, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())`;
    await sql`INSERT INTO users (id) VALUES (${numericId}) ON CONFLICT (id) DO NOTHING`;

    return c.json({ user_id: numericId.toString() });
  } catch (err) {
    console.error("[API ERROR] Handshake:", err);
    return c.json({ error: 'Internal Server Error' }, 500);
  }
});

// --- METADATA ---
api.get('/categories', async (c: Context) => {
  try {
    const result = await sql`SELECT id, name FROM categories ORDER BY name ASC`;
    return c.json(result);
  } catch (err) {
    console.error("[API ERROR] Categories:", err);
    return c.json([], 500);
  }
});

api.get('/focus-areas', async (c: Context) => {
  try {
    const result = await sql`SELECT id, name FROM focus_areas ORDER BY name ASC`;
    return c.json(result);
  } catch (err) {
    console.error("[API ERROR] Focus Areas:", err);
    return c.json([], 500);
  }
});

// --- CONTENT ---
api.get('/content', async (c: Context) => {
  try {
    const isPublished = c.req.query('published') === 'true';
    const lang = c.req.query('lang') || 'en';
    
    let query = sql`
      SELECT DISTINCT ON (c.sort_order, c.created_at, c.id) 
             c.id, c.content_type, c.content_link, c.thumbnail_url, c.is_published, c.category_id, c.sort_order, c.created_at,
             json_build_object('id', cat.id, 'name', cat.name) as category,
             COALESCE(t.title, c.title) as title,
             COALESCE(t.description, c.description) as description,
             COALESCE((
               SELECT json_agg(json_build_object('id', fa.id, 'name', fa.name))
               FROM content_focus_areas cfa
               JOIN focus_areas fa ON cfa.focus_area_id = fa.id
               WHERE cfa.content_id = c.id
             ), '[]'::json) as focus_areas
      FROM academy_content c
      LEFT JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN content_translations t ON c.id = t.content_id AND t.language_code = ${lang}
    `;
    
    if (isPublished) query = sql`${query} WHERE c.is_published = true`;
    query = sql`${query} ORDER BY c.sort_order ASC, c.created_at DESC, c.id ASC`;
    
    const res = await query;
    return c.json(res);
  } catch (err) {
    console.error("[API ERROR] Content List:", err);
    return c.json([], 500);
  }
});

api.get('/content/:id', async (c: Context) => {
  try {
    const id = c.req.param('id');
    const lang = c.req.query('lang') || 'en';
    const content = await sql`
      SELECT c.*, 
             json_build_object('id', cat.id, 'name', cat.name) as category,
             COALESCE(t.title, c.title) as title,
             COALESCE(t.description, c.description) as description,
             COALESCE(t.content_body, c.content_body) as content_body
      FROM academy_content c
      LEFT JOIN categories cat ON c.category_id = cat.id
      LEFT JOIN content_translations t ON c.id = t.content_id AND t.language_code = ${lang}
      WHERE c.id = ${id}
    `;
    if (content.length === 0) return c.json({ error: 'Not found' }, 404);
    const focusAreas = await sql`
      SELECT fa.id, fa.name FROM focus_areas fa
      JOIN content_focus_areas cfa ON fa.id = cfa.focus_area_id
      WHERE cfa.content_id = ${id}
    `;
    return c.json({ ...content[0], focus_areas: focusAreas });
  } catch (err) {
    console.error("[API ERROR] Content Detail:", err);
    return c.json({ error: 'Internal Server Error' }, 500);
  }
});

// --- CMS EDITING ---
api.post('/content', async (c: Context) => {
  try {
    const body = await c.req.json();
    const { id, title, description, contentType, contentLink, contentBody, thumbnailUrl, published, category, focusAreas, language, sortOrder, isFeatured } = body;
    const finalId = id || crypto.randomUUID();

    let categoryId = null;
    if (category) {
      const catResult = await sql`INSERT INTO categories (name) VALUES (${category}) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`;
      categoryId = catResult[0].id;
    }

    const contentResult = await sql`
      INSERT INTO academy_content (id, title, description, content_type, content_link, content_body, thumbnail_url, is_published, category_id, language, sort_order, is_featured, updated_at)
      VALUES (${finalId}, ${title}, ${description}, ${contentType.toLowerCase()}, ${contentLink}, ${contentBody}, ${thumbnailUrl}, ${published}, ${categoryId}, ${language || 'English'}, ${sortOrder || 0}, ${isFeatured || false}, NOW())
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title, description = EXCLUDED.description, content_type = EXCLUDED.content_type, content_link = EXCLUDED.content_link, content_body = EXCLUDED.content_body,
        thumbnail_url = EXCLUDED.thumbnail_url, is_published = EXCLUDED.is_published, category_id = EXCLUDED.category_id, language = EXCLUDED.language,
        sort_order = EXCLUDED.sort_order, is_featured = EXCLUDED.is_featured, updated_at = NOW()
      RETURNING id
    `;
    const contentId = contentResult[0].id;

    if (focusAreas && Array.isArray(focusAreas)) {
      await sql`DELETE FROM content_focus_areas WHERE content_id = ${contentId}`;
      for (const areaName of focusAreas) {
        const faResult = await sql`INSERT INTO focus_areas (name) VALUES (${areaName}) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`;
        await sql`INSERT INTO content_focus_areas (content_id, focus_area_id) VALUES (${contentId}, ${faResult[0].id})`;
      }
    }
    return c.json({ success: true, id: contentId });
  } catch (err) {
    console.error("[API ERROR] CMS Content Update:", err);
    return c.json({ error: 'Internal Server Error' }, 500);
  }
});

api.delete('/content/:id', async (c: Context) => {
  try {
    await sql`DELETE FROM academy_content WHERE id = ${c.req.param('id')}`;
    return c.json({ success: true });
  } catch (err) {
    console.error("[API ERROR] Delete Content:", err);
    return c.json({ error: 'Internal Server Error' }, 500);
  }
});

// --- USER PROGRESS ---
api.get('/user/:userId/bookmarks', async (c: Context) => {
  try {
    const result = await sql`SELECT content_id FROM user_bookmarks WHERE user_id = ${c.req.param('userId')}`;
    return c.json(result.map(r => r.content_id));
  } catch (err) { return c.json([]); }
});

api.post('/user/bookmarks', async (c: Context) => {
  try {
    const { userId, contentId, isBookmarked } = await c.req.json();
    if (isBookmarked) await sql`DELETE FROM user_bookmarks WHERE user_id = ${userId} AND content_id = ${contentId}`;
    else await sql`INSERT INTO user_bookmarks (user_id, content_id) VALUES (${userId}, ${contentId}) ON CONFLICT DO NOTHING`;
    return c.json({ success: true });
  } catch (err) { return c.json({ success: false }, 500); }
});

api.get('/user/:userId/recent', async (c: Context) => {
  try {
    const result = await sql`SELECT content_id FROM user_recent_views WHERE user_id = ${c.req.param('userId')} GROUP BY content_id ORDER BY MAX(viewed_at) DESC LIMIT 50`;
    return c.json(result.map(r => r.content_id));
  } catch (err) { return c.json([]); }
});

api.post('/user/recent', async (c: Context) => {
  try {
    const { userId, contentId } = await c.req.json();
    await sql`DELETE FROM user_recent_views WHERE user_id = ${userId} AND content_id = ${contentId}`;
    await sql`INSERT INTO user_recent_views (user_id, content_id, viewed_at) VALUES (${userId}, ${contentId}, NOW())`;
    return c.json({ success: true });
  } catch (err) { return c.json({ success: false }, 500); }
});

// 5. Mount API at both /api, /coach_api/api and /mantracoach_api/api
app.route('/api', api);
app.route('/coach_api/api', api);
app.route('/mantracoach_api/api', api);

// 6. Final Catch-all (to prevent 404s for common variations)
app.notFound((c: Context) => {
  const path = c.req.path;
  console.warn(`[NOT FOUND] ${c.req.method} ${path}`);
  
  // If platform tries to access /coach_api or /mantracoach_api (without slash), return OK
  if (path === '/coach_api' || path === '/coach_api/' || path === '/mantracoach_api' || path === '/mantracoach_api/') return c.text('OK', 200);
  
  return c.text('Not Found', 404);
});

const port = Number(process.env.PORT) || 3000;
console.log(`[START] Mantra Coach API Resilient Cluster (Port: ${port})`);

serve({
  fetch: app.fetch,
  port,
  hostname: '0.0.0.0'
});
