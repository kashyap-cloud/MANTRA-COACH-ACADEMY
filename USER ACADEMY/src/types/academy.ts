export type ContentType = "video" | "audio" | "reading" | "exercise" | "image";

export interface Category {
  id: string;
  name: string;
}

export interface FocusArea {
  id: string;
  name: string;
}

export interface AcademyContent {
  id: string;
  title: string;
  description: string;
  content_type: ContentType;
  thumbnail_url: string | null;
  content_link?: string | null;
  content_body?: string | null;
  category: Category;
  focus_areas: FocusArea[];
  language: string;
  author: string;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
}

export interface UserBookmark {
  id: string;
  user_id: string;
  content_id: string;
  created_at: string;
}

export interface UserRecentView {
  id: string;
  user_id: string;
  content_id: string;
  viewed_at: string;
}

export type SortOption = "newest";
export type SidebarTab = "browse" | "bookmarked" | "recently-viewed";
