import { Video, Headphones, BookOpen, Dumbbell } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const typeConfig: Record<string, { icon: React.ElementType; label: string }> = {
  video: { icon: Video, label: "Video" },
  audio: { icon: Headphones, label: "Audio" },
  reading: { icon: BookOpen, label: "Reading" },
  exercise: { icon: Dumbbell, label: "Exercise" },
};

export function ContentTypeBadge({ type }: { type: string }) {
  const config = typeConfig[type] ?? typeConfig.reading;
  const Icon = config.icon;

  return (
    <Badge className="gap-1.5 bg-secondary text-secondary-foreground px-3 py-1 text-xs font-semibold rounded-full">
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </Badge>
  );
}
