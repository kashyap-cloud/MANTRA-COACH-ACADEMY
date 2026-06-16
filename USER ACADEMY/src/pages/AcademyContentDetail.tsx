import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ContentTypeBadge } from "@/components/academy/ContentTypeBadge";
import { FocusAreaChips } from "@/components/academy/FocusAreaChips";
import { MediaRenderer } from "@/components/academy/MediaRenderer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Calendar, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAcademyContent } from "@/hooks/useAcademyContent";
import { useAcademyStore } from "@/hooks/useAcademyStore";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { convertDriveLink, toSlug } from "@/lib/utils";

const AcademyContentDetail = () => {
  const { content_id } = useParams();
  const navigate = useNavigate();
  const { addRecentView } = useAcademyStore();
  const { t } = useTranslation();

  const { data: content, isLoading, error } = useAcademyContent(content_id);

  useEffect(() => {
    if (content_id && !isLoading && content) {
      addRecentView(content_id);
    }
  }, [content_id, isLoading, content, addRecentView]);

  if (error) {
    toast.error(t("common.error_load"));
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-muted-foreground">{t("common.something_wrong")}</p>
        <Button onClick={() => navigate("/")} variant="outline">
          {t("common.back")}
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 lg:py-12 space-y-8 animate-pulse">
        <div className="h-10 w-24 bg-muted rounded-md" />
        <div className="aspect-video w-full bg-muted rounded-xl" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 bg-muted rounded-md" />
          <div className="h-6 w-1/4 bg-muted rounded-md" />
        </div>
      </div>
    );
  }

  if (!content) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 lg:py-12">
        <Button
          variant="ghost"
          className="mb-8 -ml-2 text-muted-foreground hover:text-foreground"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("common.back")}
        </Button>

        <div className="space-y-8">
          {/* 1. Thumbnail at the top */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl shadow-lg border border-border">
            <img
              src={convertDriveLink(content.thumbnail_url) || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=800&fit=crop"}
              alt={content.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* 2. Category */}
                {content.category && (
                  <span className="text-sm font-semibold text-accent tracking-wider">
                    {t(`categories.${toSlug(content.category.name)}`, content.category.name)}
                  </span>
                )}
                <ContentTypeBadge type={content.content_type} />
              </div>

              {/* 3. Title */}
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
                {content.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              </div>
            </div>

            {/* 4. Focus Areas */}
            {content.focus_areas.length > 0 && (
              <div className="space-y-3">
                <FocusAreaChips areas={content.focus_areas} />
              </div>
            )}

            {/* 5. Description */}
            {content.description && (
              <div className="prose prose-slate max-w-none dark:prose-invert">
                <p className="text-lg leading-relaxed text-foreground/80">
                  {content.description}
                </p>
              </div>
            )}

            {/* 6. Media Player / Content View at the Bottom */}
            <div className="pt-8 border-t border-border">
              <MediaRenderer
                contentType={content.content_type}
                contentLink={content.content_link}
                contentBody={content.content_body}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AcademyContentDetail;
