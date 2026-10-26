"use client";

import { IconArrowLeft } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { cn } from "cn";
import Link from "next/link";
import { useEffect, useState } from "react";

type NavItem = {
  id: string;
  label: string;
};

function SectionNav({ items, className }: { items: NavItem[]; className?: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const targets: Element[] = items.flatMap((item) => document.getElementById(item.id) ?? []);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = targets.indexOf(entry.target);
          if (idx !== -1) setActive(idx);
        }
      },
      { rootMargin: "-100px 0px -50% 0px", threshold: 0.3 },
    );

    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      className={cn(
        "fixed top-12 left-0 z-40 hidden h-[calc(100svh-3rem)] w-[140px] flex-col justify-between px-4 py-6 tablet:flex",
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-2xs font-medium tracking-widest text-foreground/60 uppercase transition-colors hover:text-foreground"
        >
          <IconArrowLeft size={12} />
          Home
        </Link>

        <ul className="flex flex-col gap-2.5">
          {items.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={cn(
                  "text-2xs tracking-widest text-foreground/30 uppercase transition-colors duration-200 hover:text-foreground/60",
                  active === i && "text-foreground/80",
                )}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <a
        href="#top"
        className="text-2xs tracking-widest text-foreground/30 uppercase transition-colors hover:text-foreground/60"
      >
        ↑ Back to top
      </a>
    </nav>
  );
}

export { SectionNav };
export type { NavItem };
