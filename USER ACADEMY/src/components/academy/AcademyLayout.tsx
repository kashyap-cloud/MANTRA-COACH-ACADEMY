import AcademySidebar from "./AcademySidebar";
import FilterBar from "./FilterBar";
import ContentGrid from "./ContentGrid";
import { useAcademyStore } from "@/hooks/useAcademyStore";
import { useNavigate } from "react-router-dom";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useTranslation } from "react-i18next";

export default function AcademyLayout() {
  const store = useAcademyStore();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const tabTitles: Record<string, string> = {
    browse: t("common.browse"),
    bookmarked: t("common.bookmarked"),
    "recently-viewed": t("common.recently_viewed"),
  };

  const handleCardClick = (id: string) => {
    store.addRecentView(id);
    navigate(`/academy/content/${id}`);
  };

  return (
    <div className="flex min-h-screen w-full">
      <AcademySidebar activeTab={store.activeTab} onTabChange={store.setActiveTab} />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between lg:ml-0 ml-12">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {tabTitles[store.activeTab]}
          </h1>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <FilterBar
            search={store.search}
            onSearchChange={store.setSearch}
            categories={store.categories}
            selectedCategories={store.selectedCategories}
            onCategoryToggle={store.toggleCategory}
            focusAreas={store.focusAreas}
            selectedFocusAreas={store.selectedFocusAreas}
            onFocusAreaToggle={store.toggleFocusArea}
            selectedType={store.selectedType}
            onTypeChange={store.setSelectedType}
            hasActiveFilters={store.hasActiveFilters}
            onReset={store.resetFilters}
          />
        </div>

        {store.isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="mt-4 text-muted-foreground">{t("common.loading")}</p>
          </div>
        ) : (
          <ContentGrid
            items={store.displayContent}
            bookmarkedIds={store.bookmarkedIds}
            onBookmark={store.toggleBookmark}
            onCardClick={handleCardClick}
            hasMore={store.hasMore}
            onLoadMore={store.loadMore}
          />
        )}
      </main>
    </div>
  );
}
