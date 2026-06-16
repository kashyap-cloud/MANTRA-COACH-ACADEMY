import { Bookmark, Play, Headphones, BookOpen, Dumbbell, Image as ImageIcon } from "lucide-react";
import type { AcademyContent, ContentType } from "@/types/academy";
import { cn, convertDriveLink, toSlug } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface Props {
  content: AcademyContent;
  isBookmarked: boolean;
  onBookmark: (id: string) => void;
  onClick: (id: string) => void;
  index: number;
}

export default function ContentCard({ content, isBookmarked, onBookmark, onClick, index }: Props) {
  const { t } = useTranslation();

  const typeConfig: Record<ContentType, { icon: React.ElementType; label: string; colorClass: string }> = {
    video: { icon: Play, label: t("content.video"), colorClass: "bg-badge-video" },
    audio: { icon: Headphones, label: t("content.audio"), colorClass: "bg-badge-audio" },
    reading: { icon: BookOpen, label: t("content.reading"), colorClass: "bg-badge-reading" },
    exercise: { icon: Dumbbell, label: t("content.exercise"), colorClass: "bg-badge-exercise" },
    image: { icon: ImageIcon, label: t("content.image"), colorClass: "bg-badge-image" },
  };

  const config = typeConfig[content.content_type];
  const Icon = config.icon;

  return (
    <div
      className="group bg-card rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200 flex flex-col overflow-hidden cursor-pointer animate-fade-in"
      style={{ animationDelay: `${(index % 4) * 75}ms` }}
      onClick={() => onClick(content.id)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={convertDriveLink(content.thumbnail_url)}
          alt={content.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <span
          className={cn(
            "absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white shadow-sm",
            config.colorClass
          )}
        >
          <Icon className="h-3 w-3" />
          {config.label}
        </span>

        {/* Featured Ribbon */}
        {content.is_featured && (
          <div className="absolute top-0 right-10 z-10">
            <div className="bg-primary text-[9px] font-bold text-white px-2 py-0.5 rounded-b-sm shadow-sm animate-pulse">
              FEATURED
            </div>
          </div>
        )}

        {/* Bookmark */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBookmark(content.id);
          }}
          className={cn(
            "absolute top-3 right-3 p-1.5 rounded-full transition-all duration-150 shadow-sm",
            isBookmarked
              ? "bg-primary text-primary-foreground"
              : "bg-card/90 text-muted-foreground hover:bg-card hover:text-primary"
          )}
          aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
        >
          <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-1.5">
        <span className="text-[11px] font-semibold text-accent tracking-wide">{t(`categories.${toSlug(content.category.name)}`, content.category.name)}</span>
        <h3 className="text-sm font-semibold text-foreground line-clamp-2 leading-snug">
          {content.title}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {content.description}
        </p>

        {/* Focus areas */}
        <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
          {content.focus_areas.slice(0, 2).map((fa) => (
            <span
              key={fa.id}
              className="text-[11px] px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-medium"
            >
              {t(`focus_areas.${toSlug(fa.name)}`, fa.name)}
            </span>
          ))}
          {content.focus_areas.length > 2 && (
            <span className="text-[11px] px-2 py-0.5 text-muted-foreground font-medium">
              +{content.focus_areas.length - 2}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
