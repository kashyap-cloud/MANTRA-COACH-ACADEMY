// Note: Supabase integration has been removed. 
// Now connecting to the Shared Backend API (Neon-backed).

const API_URL = import.meta.env.VITE_API_URL || "https://platform.mantracare.com/mantracoach_api/api";

export async function checkDbConnection(): Promise<{ success: boolean; error?: string }> {
  try {
    const baseUrl = API_URL.replace(/\/api$/, '');
    const res = await fetch(baseUrl + "/");
    if (res.ok) return { success: true };
    throw new Error("API not reachable");
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export interface ContentItem {
  id: string;
  contentType: string;
  title: string;
  category: string;
  focusAreas: string[];
  contentLink: string;
  contentBody: string;
  thumbnailUrl: string;
  description: string;
  language: string;
  sortOrder: number;
  isFeatured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export const CONTENT_TYPES = ["Video", "Audio", "Reading", "Exercise", "Image"];

// Presets for the CMS
export const CATEGORIES = [
  "Balance",
  "Communication",
  "Empowerment",
  "Performance",
  "Presence",
  "Purpose",
  "Uncategorized",
];

export const FOCUS_AREAS = [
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

export async function getContent(page = 0, pageSize = 20): Promise<ContentItem[]> {
  try {
    const res = await fetch(`${API_URL}/content`);
    const data = await res.json();
    return data.map((item: any) => ({
      id: item.id,
      contentType: item.content_type.charAt(0).toUpperCase() + item.content_type.slice(1),
      title: item.title,
      category: item.category?.name || "Uncategorized",
      focusAreas: [],
      contentLink: item.content_link || "",
      contentBody: item.content_body || "",
      thumbnailUrl: item.thumbnail_url || "",
      description: item.description || "",
      language: item.language || "English",
      sortOrder: item.sort_order || 0,
      isFeatured: !!item.is_featured,
      published: item.is_published,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));
  } catch (err) {
    console.error("Error fetching content:", err);
    return [];
  }
}

export async function getContentById(id: string): Promise<ContentItem | undefined> {
  try {
    const res = await fetch(`${API_URL}/content/${id}`);
    if (!res.ok) return undefined;
    const item = await res.json();
    return {
      id: item.id,
      contentType: item.content_type.charAt(0).toUpperCase() + item.content_type.slice(1),
      title: item.title,
      category: item.category?.name || "Uncategorized",
      focusAreas: item.focus_areas?.map((fa: any) => fa.name) || [],
      contentLink: item.content_link || "",
      contentBody: item.content_body || "",
      thumbnailUrl: item.thumbnail_url || "",
      description: item.description || "",
      language: item.language || "English",
      sortOrder: item.sort_order || 0,
      isFeatured: !!item.is_featured,
      published: item.is_published,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    };
  } catch (err) {
    console.error("Error fetching content by id:", err);
    return undefined;
  }
}

export async function saveContent(item: ContentItem): Promise<void> {
  const res = await fetch(`${API_URL}/content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to save content");
  }
}

export async function deleteContent(id: string): Promise<void> {
  await fetch(`${API_URL}/content/${id}`, { method: 'DELETE' });
}
