import { Search, X, ChevronDown, Check } from "lucide-react";
import type { Category, FocusArea, SortOption } from "@/types/academy";
import { cn, toSlug } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  categories: Category[];
  selectedCategories: string[];
  onCategoryToggle: (id: string) => void;
  focusAreas: FocusArea[];
  selectedFocusAreas: string[];
  onFocusAreaToggle: (id: string) => void;
  selectedType: string;
  onTypeChange: (v: string) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
}

// Fix: The `contentTypes` array was malformed.
// It was missing the `const contentTypes = [` declaration.
// The instruction provided a snippet that showed the error,
// but the fix is to correctly declare the array.
const contentTypes = [
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
  { value: "reading", label: "Reading" },
  { value: "exercise", label: "Exercise" },
  { value: "image", label: "Image" },
];

export default function FilterBar(props: Props) {
  const { t } = useTranslation();

  const contentTypesTranslated = contentTypes.map(ct => ({
    value: ct.value,
    label: t(`content.${ct.value}`)
  }));

  return (
    <div className="rounded-xl bg-card border border-border p-4 shadow-sm space-y-3">
      {/* Search + Sort row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("common.search")}
            value={props.search}
            onChange={(e) => props.onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border" />

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs text-muted-foreground font-medium mr-1">Filters:</span>
        <MultiSelectDropdown
          label={t('common.category')}
          options={props.categories.map((c) => ({ id: c.id, name: c.name }))}
          selected={props.selectedCategories}
          onToggle={props.onCategoryToggle}
          translationKey="categories"
        />
        <MultiSelectDropdown
          label={t('common.focus_areas')}
          options={props.focusAreas.map((f) => ({ id: f.id, name: f.name }))}
          selected={props.selectedFocusAreas}
          onToggle={props.onFocusAreaToggle}
          translationKey="focus_areas"
        />
        <FilterSelect
          value={props.selectedType}
          onChange={props.onTypeChange}
          placeholder={t("content.type")}
          options={contentTypesTranslated}
        />

        {props.hasActiveFilters && (
          <button
            onClick={props.onReset}
            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 rounded-lg transition-colors ml-auto"
          >
            <X className="h-3 w-3" />
            {t("common.reset")}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Single-select dropdown ─── */
function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer"
      style={{ minWidth: 0, width: "auto" }}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

/* ─── Multi-select dropdown ─── */
function MultiSelectDropdown({
  label,
  options,
  selected,
  onToggle,
  translationKey,
}: {
  label: string;
  options: { id: string; name: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  translationKey: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const count = selected.length;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer",
          count > 0
            ? "border-primary/30 bg-primary/5 text-primary"
            : "border-border bg-background text-foreground hover:border-primary/20"
        )}
      >
        {label}
        {count > 0 && (
          <span className="ml-0.5 inline-flex items-center justify-center h-5 min-w-[20px] px-1 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold">
            {count}
          </span>
        )}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 w-60 max-h-72 overflow-y-auto rounded-xl border border-border bg-card shadow-xl py-1.5">
          {options.map((opt) => {
            const isSelected = selected.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onToggle(opt.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors",
                  isSelected
                    ? "text-primary bg-primary/5"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "flex items-center justify-center h-4 w-4 rounded border transition-colors shrink-0",
                    isSelected
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-muted-foreground/30"
                  )}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                </span>
                {t(`${translationKey}.${toSlug(opt.name)}`, opt.name)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
