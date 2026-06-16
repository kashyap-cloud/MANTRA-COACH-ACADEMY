-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Focus Areas Table
CREATE TABLE IF NOT EXISTS focus_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Academy Content Table
CREATE TABLE IF NOT EXISTS academy_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    content_type TEXT NOT NULL,
    content_link TEXT,
    content_body TEXT,
    thumbnail_url TEXT,
    duration TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Junction table for Focus Areas
CREATE TABLE IF NOT EXISTS content_focus_areas (
    content_id UUID REFERENCES academy_content(id) ON DELETE CASCADE,
    focus_area_id UUID REFERENCES focus_areas(id) ON DELETE CASCADE,
    PRIMARY KEY (content_id, focus_area_id)
);

-- 5. User Data (Bookmarks)
CREATE TABLE IF NOT EXISTS user_bookmarks (
    user_id TEXT NOT NULL,
    content_id UUID REFERENCES academy_content(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (user_id, content_id)
);

-- 6. User Data (Recent Views)
CREATE TABLE IF NOT EXISTS user_recent_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    content_id UUID REFERENCES academy_content(id) ON DELETE CASCADE,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_content_category ON academy_content(category_id);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_user ON user_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_user_recent_user ON user_recent_views(user_id);
