import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-primary-100 text-primary-800 dark:bg-primary-100 dark:text-primary-900",
  accent: "bg-accent-100 text-accent-800",
  earth: "bg-earth-100 text-earth-800",
  danger: "bg-danger-50 text-danger-600",
  neutral: "bg-surface-muted text-foreground/70",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: { tone?: keyof typeof tones } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

export function statusTone(status: string): keyof typeof tones {
  switch (status) {
    case "active":
      return "primary";
    case "sold":
      return "accent";
    case "deceased":
    case "culled":
      return "danger";
    default:
      return "neutral";
  }
}
