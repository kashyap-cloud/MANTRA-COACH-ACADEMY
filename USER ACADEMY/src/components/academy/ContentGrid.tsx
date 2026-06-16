import { useEffect, useRef, useCallback } from "react";
import type { AcademyContent } from "@/types/academy";
import ContentCard from "./ContentCard";

interface Props {
  items: AcademyContent[];
  bookmarkedIds: Set<string>;
  onBookmark: (id: string) => void;
  onCardClick: (id: string) => void;
  hasMore: boolean;
  onLoadMore: () => void;
}

export default function ContentGrid({
  items,
  bookmarkedIds,
  onBookmark,
  onCardClick,
  hasMore,
  onLoadMore,
}: Props) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting && hasMore) {
        onLoadMore();
      }
    },
    [hasMore, onLoadMore]
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleIntersect]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <p className="text-lg font-medium">No content found</p>
        <p className="text-sm mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {items.map((item, i) => (
          <ContentCard
            key={item.id}
            content={item}
            isBookmarked={bookmarkedIds.has(item.id)}
            onBookmark={onBookmark}
            onClick={onCardClick}
            index={i}
          />
        ))}
      </div>
      {/* Infinite scroll sentinel */}
      {hasMore && <div ref={sentinelRef} className="h-10" />}
    </>
  );
}
