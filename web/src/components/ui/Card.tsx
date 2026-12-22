import { cn } from "@/lib/cn";

type CardProps = React.HTMLAttributes<HTMLDivElement> & { as?: "div" | "section" | "article" };

/** White card on the ivory canvas. One radius and one padding scale across the dashboard. */
export function Card({ className, as: Tag = "section", ...props }: CardProps) {
  return <Tag className={cn("rounded-[24px] card-edge p-6", className)} {...props} />;
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-3", className)}>
      <div className="min-w-0">
        <h2 className="text-[17px] font-medium leading-6 tracking-[-0.015em] text-ink-strong">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[13px] leading-5 text-ink-muted">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

/** Large figure with a muted prefix/unit, e.g. "$11.4M" or "4 / 5". */
export function Figure({ prefix, value, unit, className }: { prefix?: string; value: string; unit?: string; className?: string }) {
  return (
    <p className={cn("text-[34px] font-medium leading-10 tracking-[-0.035em] text-ink-strong tabular", className)}>
      {prefix && <span className="mr-1.5 text-ink-subtle">{prefix}</span>}
      {value}
      {unit && <span className="ml-1.5 text-ink-subtle">{unit}</span>}
    </p>
  );
}
