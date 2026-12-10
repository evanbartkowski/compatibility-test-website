"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X, User } from "lucide-react";
import { useOptionalAuth } from "@/components/auth/AuthProvider";
import { brandConfig } from "@/config/brand";
import { useTheme } from "./theme-provider";

export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <span className="sf-brand-mark" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-mark.png"
        alt=""
        width={size}
        height={size}
        className="brand-symbol rounded-lg"
      />
    </span>
  );
}
const links = [
  { href: "/explore", label: "Discover tests" },
  { href: "/profile", label: "My profile" },
  { href: "/compare", label: "Compare" },
  { href: "/history", label: "History" },
];
export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme, ready: themeReady } = useTheme();
  const { user, loading, openAuthModal } = useOptionalAuth();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    };
    const wider = window.matchMedia("(min-width: 901px)");
    const resize = () => { if (wider.matches) setOpen(false); };
    window.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    wider.addEventListener("change", resize);
    return () => {
      window.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
      wider.removeEventListener("change", resize);
    };
  }, [open]);
  return (
    <header className="site-header" ref={headerRef}>
      <div className="site-shell header-inner">
        <Link
          href="/"
          className="brand-link"
          aria-label={`${brandConfig.name} home`}
        >
          <BrandMark size={30} />
          <span className="sf-brand-wordmark">{brandConfig.name}</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${link.href === "/community" ? "nav-community" : ""}`}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {!loading &&
            (user ? (
              <Link href="/settings" className="header-signin text-link">
                <User size={16} />
                Account
              </Link>
            ) : (
              <button
                className="header-signin nav-link"
                onClick={() => openAuthModal("signin")}
              >
                Sign in
              </button>
            ))}
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            disabled={!themeReady}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {user ? (
            <Link
              href="/profile"
              className="button button-primary button-small header-start"
            >
              My profile
            </Link>
          ) : (
            <button
              type="button"
              className="button button-primary button-small header-start"
              onClick={() => openAuthModal("register")}
            >
              Create account
            </button>
          )}
          <button
            type="button"
            className="icon-button mobile-menu-toggle"
            ref={toggleRef}
            disabled={!themeReady}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          className="mobile-navigation"
          aria-label="Mobile navigation"
        >
          {[...links, { href: "/settings", label: "Account & privacy" }].map(
            (link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ),
          )}
          {!loading && !user && (
            <button
              onClick={() => {
                setOpen(false);
                openAuthModal("signin");
              }}
            >
              Sign in
            </button>
          )}
          {!user && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openAuthModal("register");
              }}
            >
              Create account
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
