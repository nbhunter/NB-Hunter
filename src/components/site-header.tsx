"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./theme-toggle";

const LINKS = [
  { href: "/about", label: "About", n: "01" },
  { href: "/academics", label: "Academics", n: "02" },
  { href: "/projects", label: "Projects", n: "03" },
  { href: "/notes", label: "Writing", n: "04" },
  { href: "/tools", label: "Tools", n: "05" },
  { href: "/company", label: "Studio", n: "06" },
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
    <header className="masthead">
      <div className="container masthead-inner">
        <Link href="/" className="brand" aria-label={`${brand} — home`}>
          <span className="brand-mark">{initials}</span>
          <span>
            <span className="brand-name">{brand}</span>
            <span className="brand-sub">{subtitle}</span>
          </span>
        </Link>

        <nav className="nav" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} data-active={isActive(l.href)}>
              <i>{l.n}</i>
              {l.label}
            </Link>
          ))}
          <Link href="/cv" data-active={isActive("/cv")}>
            <i>07</i>
            CV
          </Link>
        </nav>

        <div className="masthead-actions">
          <Link href="/search" className="icon-btn" aria-label="Search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="11" cy="11" r="6.6" />
              <path d="m20 20-3.7-3.7" />
            </svg>
          </Link>
          <ThemeToggle />
          <Link href="/contact" className="btn btn-primary btn-sm btn-header">
            Get in touch
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M5 12h13M12 5l7 7-7 7" />
            </svg>
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <nav className="mobile-nav" data-open={open} aria-hidden={!open}>
        <Link href="/" data-active={isActive("/")}>
          Home <span>00</span>
        </Link>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} data-active={isActive(l.href)}>
            {l.label} <span>{l.n}</span>
          </Link>
        ))}
        <Link href="/cv" data-active={isActive("/cv")}>
          Curriculum vitae <span>07</span>
        </Link>
        <Link href="/contact" data-active={isActive("/contact")}>
          Contact <span>08</span>
        </Link>
        <div className="mobile-nav-actions">
          <Link href="/search" className="btn btn-ghost btn-sm">
            Search
          </Link>
          <Link href="/contact" className="btn btn-primary btn-sm">
            Get in touch
          </Link>
        </div>
      </nav>
    </header>
  );
}
