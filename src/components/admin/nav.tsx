"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; glyph: string; count?: number };

export default function AdminNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="admin-nav" aria-label="Admin">
      {items.map((item, index) => (
        <div key={item.href} style={{ display: "contents" }}>
          {index === 0 && <span className="admin-nav-label">Overview</span>}
          {index === 1 && <span className="admin-nav-label">Content</span>}
          <Link href={item.href} data-active={isActive(item.href)}>
            <span className="glyph" aria-hidden>{item.glyph}</span>
            {item.label}
            {typeof item.count === "number" && item.count > 0 && <span className="count">{item.count}</span>}
          </Link>
        </div>
      ))}
    </nav>
  );
}
