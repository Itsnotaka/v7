"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "cn";

const links = [
  { href: "/v3", label: "Index", match: (path: string) => path === "/v3" },
  { href: "/v3/project", label: "Projects", match: (path: string) => path.startsWith("/v3/project") },
  { href: "/v3/photos", label: "Photos", match: (path: string) => path.startsWith("/v3/photo") },
  { href: "/v3/writing", label: "Writing", match: (path: string) => path.startsWith("/v3/writing") },
] as const;

export function PagesNavList({ pathname }: { pathname: string | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-v3-line bg-v3-canvas/85 backdrop-blur-md">
      <nav
        aria-label="Site"
        className="mx-auto flex h-14 w-full max-w-3xl items-center gap-1 overflow-x-auto px-3 [scrollbar-width:none]"
      >
        {links.map((link) => {
          const active = pathname !== null && link.match(pathname);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-lg/6 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ui-accent",
                active ? "bg-v3-fill font-medium text-v3-fg" : "text-v3-muted hover:text-v3-fg",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

export function PagesNav() {
  return <PagesNavList pathname={usePathname()} />;
}
