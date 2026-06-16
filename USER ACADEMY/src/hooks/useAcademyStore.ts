import { useState, useCallback, useMemo, useEffect } from "react";
import type { AcademyContent, SortOption, SidebarTab, Category, FocusArea } from "@/types/academy";
import { academyApi } from "@/lib/api";
import i18n from "@/i18n/i18n";

const BATCH_SIZE = 12;

export function useAcademyStore() {
  const [activeTab, setActiveTab] = useState<SidebarTab>("browse");
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState<string>("");
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [recentViewIds, setRecentViewIds] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  const [allContent, setAllContent] = useState<AcademyContent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Initialize Auth and User Data
  useEffect(() => {
    // Supabase Auth removed. Using mock user session for now.
    const mockUser = { id: "mock-user-123" };
    setUserId(mockUser.id);
    
    // Load User Progress
    const loadProgress = async () => {
      try {
        const [bookmarks, recentViews] = await Promise.all([
          academyApi.getBookmarks(mockUser.id),
          academyApi.getRecentViews(mockUser.id)
        ]);
        setBookmarkedIds(new Set(bookmarks));
        setRecentViewIds(recentViews);
      } catch (err) {
        console.error("Error loading user progress:", err);
      }
    };
    loadProgress();
  }, []);

  // Fetch all metadata and content
  useEffect(() => {
    // Supabase configuration check removed as the dependency is gone.
    // Logic below now relies on academyApi which returns empty or mock data.
    
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [cats, fas, contentData] = await Promise.all([
          academyApi.getCategories(),
          academyApi.getFocusAreas(),
          academyApi.getAllContent(i18n.language.split('-')[0])
        ]);
 
        if (cats.length > 0) setCategories(cats.filter((c: any) => c.name !== "Uncategorized"));
        if (fas.length > 0) setFocusAreas(fas);
 
        const mapped: AcademyContent[] = (contentData || []).map((d: any) => ({
          id: d.id,
          title: d.title,
          description: d.description || "",
          content_type: d.content_type,
          thumbnail_url: d.thumbnail_url,
          content_link: d.content_link,
          content_body: d.content_body,
          category: d.category || { id: "0", name: "Uncategorized" },
          focus_areas: (d.focus_areas || []),
          duration: d.duration || "",
          language: d.language || "English",
          is_featured: !!d.is_featured,
          is_published: d.is_published,
          created_at: d.created_at,
        }));
        setAllContent(mapped);
      } catch (err) {
        console.error("Error fetching Academy data:", err);
      } finally {
        setIsLoading(false);
      }
    };
 
    fetchData();
  }, [i18n.language]);

  // Sync i18n is no longer needed in store as it's the source of truth

  const toggleCategory = useCallback((id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
    setVisibleCount(BATCH_SIZE);
  }, []);

  const toggleFocusArea = useCallback((id: string) => {
    setSelectedFocusAreas((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
    setVisibleCount(BATCH_SIZE);
  }, []);

  const filteredContent = useMemo(() => {
    let items = [...allContent];

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }
    if (selectedCategories.length > 0)
      items = items.filter((c) => selectedCategories.includes(c.category.id));
    if (selectedFocusAreas.length > 0)
      items = items.filter((c) =>
        c.focus_areas.some((f) => selectedFocusAreas.includes(f.id))
      );
    if (selectedType)
      items = items.filter((c) => c.content_type === selectedType);

    // Sort: Newest First (Default)
    items.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    // Secondary sort: Featured items first
    items.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));

    return items;
  }, [allContent, search, selectedCategories, selectedFocusAreas, selectedType, i18n.language]);

  const displayContent = useMemo((): AcademyContent[] => {
    if (activeTab === "bookmarked") {
      return filteredContent.filter((c) => bookmarkedIds.has(c.id));
    }
    if (activeTab === "recently-viewed") {
      // Show recently viewed in order, no duplicates
      return recentViewIds
        .map((id) => allContent.find((c) => c.id === id))
        .filter(Boolean) as AcademyContent[];
    }
    return filteredContent.slice(0, visibleCount);
  }, [activeTab, filteredContent, allContent, bookmarkedIds, recentViewIds, visibleCount]);

  const hasMore = activeTab === "browse" && visibleCount < filteredContent.length;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + BATCH_SIZE);
  }, []);

  const toggleBookmark = useCallback(async (contentId: string) => {
    const isActuallyBookmarked = bookmarkedIds.has(contentId);

    // Optimistic Update
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(contentId)) next.delete(contentId);
      else next.add(contentId);
      return next;
    });

    // Persistent Update
    if (userId) {
      try {
        await academyApi.toggleBookmark(userId, contentId, isActuallyBookmarked);
      } catch (err) {
        console.error("Failed to sync bookmark:", err);
      }
    }
  }, [userId, bookmarkedIds]);

  const addRecentView = useCallback(async (contentId: string) => {
    // Optimistic Update
    setRecentViewIds((prev) => {
      const filtered = prev.filter((id) => id !== contentId);
      return [contentId, ...filtered].slice(0, 50);
    });

    // Persistent Update
    if (userId) {
      try {
        await academyApi.addRecentView(userId, contentId);
      } catch (err) {
        console.error("Failed to sync recent view:", err);
      }
    }
  }, [userId]);

  const resetFilters = useCallback(() => {
    setSearch("");
    setSelectedCategories([]);
    setSelectedFocusAreas([]);
    setSelectedType("");
    setVisibleCount(BATCH_SIZE);
  }, []);

  const hasActiveFilters =
    !!search || selectedCategories.length > 0 || selectedFocusAreas.length > 0 || !!selectedType;

  return {
    activeTab,
    setActiveTab,
    search,
    setSearch,
    selectedCategories,
    toggleCategory,
    selectedFocusAreas,
    toggleFocusArea,
    selectedType,
    setSelectedType,
    displayContent,
    hasMore,
    loadMore,
    toggleBookmark,
    bookmarkedIds,
    addRecentView,
    resetFilters,
    hasActiveFilters,
    categories,
    focusAreas,
    isLoading,
  };
}
