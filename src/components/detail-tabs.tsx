import Link from "next/link";
import { cn } from "@/lib/utils";

export function DetailTabs({
  base,
  active,
  tabs,
}: {
  base: string;
  active: string;
  tabs: { key: string; label: string }[];
}) {
  return (
    <div className="border-b border-border">
      <nav className="-mb-px flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.key === tabs[0].key ? base : `${base}?tab=${t.key}`}
            className={cn(
              "whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              active === t.key
                ? "border-primary-600 text-primary-700"
                : "border-transparent text-foreground/50 hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
