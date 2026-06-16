interface MediaRendererProps {
  contentType: string;
  contentLink: string | null;
  contentBody: string | null;
}

export function MediaRenderer({ contentType, contentLink, contentBody }: MediaRendererProps) {
  switch (contentType) {
    case "video":
      const isYouTube = contentLink?.includes("youtube") || contentLink?.includes("youtu.be");
      const isWistia = contentLink?.includes("wistia.com") || contentLink?.includes("wi.st");
      
      let videoSrc = contentLink;
      if (isYouTube && contentLink) {
        videoSrc = contentLink.replace("watch?v=", "embed/");
      } else if (isWistia && contentLink) {
        // Handle Wistia IDs. Links are often https://mantracare.wistia.com/medias/xxxxx
        const wistiaId = contentLink.split('/').pop();
        videoSrc = `https://fast.wistia.net/embed/iframe/${wistiaId}`;
      }

      return (
        <div className="space-y-8 w-full">
          {contentBody && (
            <div
              className="prose prose-slate max-w-none dark:prose-invert text-foreground/90 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: contentBody }}
            />
          )}
          <div className="relative w-full overflow-hidden rounded-lg bg-foreground/5 aspect-video border border-border/50 shadow-sm">
            {contentLink ? (
              isYouTube || isWistia ? (
                <iframe
                  src={videoSrc || ""}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Video player"
                />
              ) : (
                <video
                  src={contentLink}
                  controls
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No video available
              </div>
            )}
          </div>
        </div>
      );

    case "audio":
      return (
        <div className="w-full space-y-8">
          {contentBody && (
            <div
              className="prose prose-slate max-w-none dark:prose-invert text-foreground/90 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: contentBody }}
            />
          )}
          <div className="w-full rounded-lg bg-primary/5 p-6 md:p-8 border border-primary/20">
            {contentLink ? (
              <audio src={contentLink} controls className="w-full" />
            ) : (
              <p className="text-center text-muted-foreground">No audio available</p>
            )}
          </div>
        </div>
      );

    case "reading":
      return (
        <article className="prose prose-lg max-w-none rounded-lg bg-card p-6 md:p-8 shadow-card border border-border/50 leading-relaxed text-card-foreground">
          {contentBody ? (
            <div dangerouslySetInnerHTML={{ __html: contentBody }} />
          ) : (
            <p className="text-muted-foreground">No content available</p>
          )}
        </article>
      );

    case "exercise":
      return (
        <div className="rounded-lg border-2 border-dashed border-secondary/40 bg-secondary/5 p-6 md:p-8">
          {contentBody ? (
            <div
              className="prose max-w-none text-card-foreground"
              dangerouslySetInnerHTML={{ __html: contentBody }}
            />
          ) : (
            <p className="text-center text-muted-foreground">No exercise content available</p>
          )}
        </div>
      );

    case "image":
      return (
        <div className="w-full space-y-8">
          {contentBody && (
            <div
              className="prose prose-slate max-w-none dark:prose-invert text-foreground/90 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: contentBody }}
            />
          )}
          <div className="w-full overflow-hidden rounded-xl border border-border shadow-md">
            {contentLink ? (
              <img 
                src={contentLink} 
                alt="Content" 
                className="w-full h-auto object-contain max-h-[70vh] bg-muted"
              />
            ) : (
              <div className="flex h-64 items-center justify-center text-muted-foreground bg-muted">
                No image available
              </div>
            )}
          </div>
        </div>
      );

    default:
      return null;
  }
}
