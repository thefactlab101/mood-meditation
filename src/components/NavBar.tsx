"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/check-in", label: "Check-in" },
  { href: "/tracker", label: "Tracker" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 w-full border-b border-ink/10 bg-panel/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="flex items-center gap-2 text-base font-semibold text-ink">
          <span className="h-8 w-8 rounded-full bg-gradient-to-br from-accent to-accent-2" />
          Mood Meditation
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-semibold text-ink/70 transition",
                pathname === link.href
                  ? "bg-accent/10 text-accent"
                  : "hover:bg-ink/5 hover:text-ink"
              )}
            >
              {link.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
