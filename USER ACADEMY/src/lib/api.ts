// Note: Supabase integration has been removed. 
// Now connecting to the Shared Backend API (Neon-backed).

const API_URL = import.meta.env.VITE_API_URL || "https://platform.mantracare.com/mantracoach_api/api";

export const academyApi = {
    // --- Content ---
    async getCategories() {
        try {
            const res = await fetch(`${API_URL}/categories`);
            return await res.json();
        } catch (err) {
            console.error("Error fetching categories:", err);
            return [];
        }
    },

    async getFocusAreas() {
        try {
            const res = await fetch(`${API_URL}/focus-areas`);
            return await res.json();
        } catch (err) {
            console.error("Error fetching focus areas:", err);
            return [];
        }
    },

    async getAllContent(lang?: string) {
        try {
            const url = `${API_URL}/content?published=true${lang ? `&lang=${lang}` : ''}`;
            const res = await fetch(url);
            return await res.json();
        } catch (err) {
            console.error("Error fetching all content:", err);
            return [];
        }
    },

    async getContentById(id: string, lang?: string) {
        try {
            const url = `${API_URL}/content/${id}${lang ? `?lang=${lang}` : ''}`;
            const res = await fetch(url);
            if (!res.ok) return null;
            return await res.json();
        } catch (err) {
            console.error("Error fetching content detail:", err);
            return null;
        }
    },

    // --- User-Specific (Bookmarks & Recent) ---
    async getBookmarks(userId: string) {
        try {
            const res = await fetch(`${API_URL}/user/${userId}/bookmarks`);
            return await res.json();
        } catch (err) {
            console.error("Error fetching bookmarks:", err);
            return [];
        }
    },

    async toggleBookmark(userId: string, contentId: string, isBookmarked: boolean) {
        try {
            await fetch(`${API_URL}/user/bookmarks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, contentId, isBookmarked })
            });
        } catch (err) {
            console.error("Error toggling bookmark:", err);
        }
    },

    async getRecentViews(userId: string) {
        try {
            const res = await fetch(`${API_URL}/user/${userId}/recent`);
            return await res.json();
        } catch (err) {
            console.error("Error fetching recent views:", err);
            return [];
        }
    },

    async addRecentView(userId: string, contentId: string) {
        try {
            await fetch(`${API_URL}/user/recent`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, contentId })
            });
        } catch (err) {
            console.error("Error adding recent view:", err);
        }
    }
};
