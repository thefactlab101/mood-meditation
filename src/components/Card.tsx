import { cn } from "@/lib/utils";

export default function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-ink/10 bg-panel p-6 shadow-[var(--shadow)]",
        className
      )}
    >
      {children}
    </div>
  );
}
