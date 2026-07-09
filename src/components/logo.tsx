import { cn } from "@/lib/utils";

const sizes = {
  sm: { text: "text-lg", mark: 20 },
  md: { text: "text-2xl", mark: 26 },
  lg: { text: "text-4xl", mark: 38 },
  xl: { text: "text-6xl", mark: 56 },
} as const;

function LeafMark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M16 29C9 29 3 23 3 16 3 9 9 3 16 3c1.2 4.5 1.6 8.7.6 12.6C15.6 19.5 13 22.7 9 25c3.6-.4 6.8-1.8 9.3-4.2C21 18.2 22.6 14.7 23 10.5c3.6 2.4 6 6.4 6 11 0 4-3.6 7.5-8 7.5"
        fill="var(--color-primary-500)"
      />
      <path
        d="M9 25c4-2.3 6.6-5.5 7.6-9.4C17.6 11.7 17.2 7.5 16 3"
        stroke="var(--color-accent-400)"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function Logo({
  size = "md",
  withMark = true,
  className,
}: {
  size?: keyof typeof sizes;
  withMark?: boolean;
  className?: string;
}) {
  const { text, mark } = sizes[size];
  return (
    <span className={cn("inline-flex items-center gap-2 font-extrabold tracking-tight", text, className)}>
      {withMark && <LeafMark size={mark} />}
      <span>
        <span className="text-primary-600 dark:text-primary-400">Bolemi</span>
        <span className="text-accent-500">Rui</span>
      </span>
    </span>
  );
}

export function LogoMark({ size = 28 }: { size?: number }) {
  return <LeafMark size={size} />;
}
