import { useQuery } from "@tanstack/react-query";
import { academyApi } from "@/lib/api";
import { useAcademyStore } from "@/hooks/useAcademyStore";
import { useTranslation } from "react-i18next";

export interface AcademyContentDetail {
  id: string;
  title: string;
  description: string | null;
  content_type: string;
  content_link: string | null;
  content_body: string | null;
  thumbnail_url: string | null;
  language: string | null;
  category: { name: string } | null;
  focus_areas: { id: string; name: string }[];
}

export function useAcademyContent(contentId: string | undefined) {
  const store = useAcademyStore();
  const { i18n } = useTranslation();

  return useQuery({
    queryKey: ["academy-content", contentId, i18n.language.split('-')[0]],
    enabled: !!contentId,
    queryFn: async (): Promise<AcademyContentDetail | null> => {
      if (!contentId) return null;
 
      // 1. Check local store first for "Instant Load"
      const storeItem = store.displayContent.find(i => i.id === contentId);
 
      try {
        // Fetch full detail (including body) from API with preferred language
        const rawData = await academyApi.getContentById(contentId, i18n.language.split('-')[0]);
        const data = rawData as any;

        if (data) {
          return {
            id: data.id,
            title: data.title,
            description: data.description,
            content_type: data.content_type,
            content_link: data.content_link,
            content_body: data.content_body,
            thumbnail_url: data.thumbnail_url,
            language: data.language,
            category: data.category,
            focus_areas: data.focus_areas || [],
          };
        }
      } catch (err) {
        console.warn("Supabase fetch failed in hook, falling back to store/mock:", err);
      }

      // 2. Fallback to store item if API fails
      if (storeItem) {
        return {
          id: storeItem.id,
          title: storeItem.title,
          description: storeItem.description,
          content_type: storeItem.content_type,
          content_link: storeItem.content_link,
          content_body: storeItem.content_body || "Content loading...",
          thumbnail_url: storeItem.thumbnail_url,
          language: storeItem.language,
          category: { name: storeItem.category.name },
          focus_areas: storeItem.focus_areas,
        };
      }
 
      return null;
    },
    staleTime: 1000 * 60 * 5,
  });
}
