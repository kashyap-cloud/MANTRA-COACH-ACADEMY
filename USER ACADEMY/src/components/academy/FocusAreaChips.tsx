import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { toSlug } from "@/lib/utils";

interface FocusAreaChipsProps {
  areas: { id: string; name: string }[];
}

export function FocusAreaChips({ areas }: FocusAreaChipsProps) {
  const { t } = useTranslation();
  if (!areas.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {areas.map((area) => (
        <Badge
          key={area.id}
          variant="outline"
          className="border-primary/20 text-primary bg-primary/5 rounded-full px-3 py-1 text-xs font-medium"
        >
          {t(`focus_areas.${toSlug(area.name)}`, area.name)}
        </Badge>
      ))}
    </div>
  );
}
