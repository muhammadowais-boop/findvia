import { cn } from "@/lib/cn";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "dark" | "inverse";
type Size = "sm" | "md";

// Primary action = charcoal. Accent (mustard) is reserved for premium moments.
const variants: Record<Variant, string> = {
  primary: "bg-char-700 text-white hover:bg-char-600",
  accent: "bg-mustard-500 text-char-700 hover:bg-mustard-400",
  secondary: "bg-surface text-ink-strong border border-line hover:border-mist-200 hover:bg-mist-50",
  ghost: "text-ink hover:bg-mist-50",
  dark: "bg-char-700 text-white hover:bg-char-800",
  inverse: "bg-white/10 text-white hover:bg-white/15 border border-white/15",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-[10px]",
  md: "h-10 px-4 text-sm gap-2 rounded-[12px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  icon,
  iconRight,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-all duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-char-300 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 cursor-pointer",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

export function IconButton({
  className,
  label,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:border-mist-200 hover:bg-mist-50 hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-char-300 cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
