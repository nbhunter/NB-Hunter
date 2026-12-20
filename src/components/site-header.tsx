"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./theme-toggle";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/academics", label: "Academics" },
  { href: "/projects", label: "Projects" },
  { href: "/notes", label: "Writing" },
  { href: "/company", label: "Studio" },
];

export default function SiteHeader({
  brand,
  initials,
  subtitle,
}: {
  brand: string;
  initials: string;
  subtitle: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label={`${brand} — home`}>
          <span className="brand-mark">{initials}</span>
          <span>
            {brand}
            <span className="brand-sub">{subtitle}</span>
          </span>
        </Link>

        <nav className="nav" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} data-active={isActive(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link href="/search" className="icon-btn" aria-label="Search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-3.6-3.6" />
            </svg>
          </Link>
          <ThemeToggle />
          <Link href="/contact" className="btn btn-primary btn-sm btn-header">
            Get in touch
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <nav className="mobile-nav" data-open={open} aria-hidden={!open}>
        <Link href="/" data-active={isActive("/")}>
          Home
        </Link>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} data-active={isActive(l.href)}>
            {l.label}
          </Link>
        ))}
        <Link href="/contact" data-active={isActive("/contact")}>
          Contact
        </Link>
        <Link href="/cv">Curriculum vitae</Link>
      </nav>
    </header>
  );
}
