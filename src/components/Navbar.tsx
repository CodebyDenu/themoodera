"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/CartProvider";
import { ChristmasCountdown } from "@/components/ChristmasCountdown";
import {
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from "@/lib/currency";

interface AnnouncementItem {
  text: string;
  cta: string;
  href: string;
}

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    text: "The Christmas Era is here. Discover your festive mood.",
    cta: "Shop the Christmas Era",
    href: "/collections/the-christmas-era",
  },
];

const NAV_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "The Christmas Era", href: "/collections/the-christmas-era" },
  { label: "The Cozy Edit", href: "/collections/the-cozy-edit" },
  { label: "Our Story", href: "/our-story" },
];

export function Navbar({ cartCount }: { cartCount?: number }) {
  const { totalItems, openDrawer, currency, setCurrency, catalogProducts } =
    useCart();
  const displayCount = typeof cartCount === "number" ? cartCount : totalItems;
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    DEFAULT_ANNOUNCEMENTS
  );
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/settings/announcement")
      .then((r) => r.json())
      .then((data: { items?: AnnouncementItem[] }) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setAnnouncements(data.items);
          setAnnouncementIdx(0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentAnnouncement =
    announcements[announcementIdx % announcements.length] ??
    DEFAULT_ANNOUNCEMENTS[0];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-paper-ivory transition-shadow duration-200 ${
          scrolled ? "border-b border-hairline" : "border-b border-hairline"
        }`}
      >
        {/* Top Announcement Bar */}
        <div className="bg-ink-black text-paper-ivory border-b border-ink-black">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={announcementIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 text-[11px] font-sans font-medium tracking-[0.08em] uppercase text-center"
              >
                <span className="truncate">{currentAnnouncement.text}</span>
                <span className="text-paper-ivory/40 hidden md:inline">|</span>
                <span className="hidden md:inline-flex items-center gap-1.5 text-paper-ivory/90">
                  <span>25% OFF UNTIL DEC 25:</span>
                  <ChristmasCountdown compact />
                </span>
                <span className="text-paper-ivory/40 hidden sm:inline">|</span>
                <Link
                  href={currentAnnouncement.href}
                  className="hidden sm:inline-flex items-center gap-1 underline underline-offset-4 decoration-paper-ivory/60 hover:decoration-paper-ivory transition-colors duration-200"
                >
                  {currentAnnouncement.cta}
                  <ArrowRight className="w-3 h-3" strokeWidth={1.75} />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center py-2.5 sm:py-4 gap-2">
            {/* Left Controls: Mobile Menu + Search */}
            <div className="flex items-center gap-2.5 sm:gap-4">
              <motion.button
                type="button"
                aria-label="Open navigation menu"
                whileTap={{ scale: 0.92 }}
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 -ml-1.5 text-ink-black hover:text-vintage-cherry transition-colors duration-200 cursor-pointer"
              >
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              </motion.button>

              <motion.button
                type="button"
                aria-label="Toggle search"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setSearchOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 p-1.5 -ml-1.5 lg:ml-0 text-ink-black hover:text-vintage-cherry transition-colors duration-200 cursor-pointer"
              >
                {searchOpen ? (
                  <X className="w-[18px] h-[18px]" strokeWidth={1.5} />
                ) : (
                  <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
                )}
                <span className="hidden md:inline text-[11px] font-medium tracking-[0.08em] uppercase">
                  Search
                </span>
              </motion.button>
            </div>

            {/* Center Brand Logo */}
            <div className="flex justify-center">
              <Link
                href="/"
                aria-label="The Mood Era — Home"
                className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vintage-cherry"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <Image
                    src="/brand-assets/logo/themooderalogo.png"
                    alt="The Mood Era"
                    width={176}
                    height={110}
                    priority
                    className="h-14 sm:h-16 w-auto object-contain"
                  />
                </motion.div>
              </Link>
            </div>

            {/* Right Controls: Currency, Account, Bag */}
            <div className="flex items-center justify-end gap-2.5 sm:gap-5">
              <div className="relative inline-flex items-center">
                <select
                  aria-label="Select currency"
                  value={currency}
                  onChange={(e) =>
                    setCurrency(e.target.value as SupportedCurrency)
                  }
                  className="appearance-none bg-transparent pr-4 py-1 text-[12px] font-medium tracking-[0.06em] uppercase text-ink-black hover:text-vintage-cherry cursor-pointer focus:outline-none transition-colors duration-200"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-ink-black pointer-events-none absolute right-0"
                  strokeWidth={1.75}
                />
              </div>

              <Link
                href="/account"
                aria-label="Account"
                className="hidden sm:inline-flex p-1.5 text-ink-black hover:text-vintage-cherry transition-colors duration-200"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </Link>

              <motion.button
                type="button"
                aria-label="Open shopping bag"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                onClick={openDrawer}
                className="relative inline-flex items-center justify-center p-1.5 -mr-1.5 text-ink-black hover:text-vintage-cherry transition-colors duration-200 cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
                {displayCount > 0 && (
                  <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-ink-black text-paper-ivory text-[10px] font-sans font-medium leading-none flex items-center justify-center tabular-nums">
                    {displayCount}
                  </span>
                )}
              </motion.button>
            </div>
          </div>

          {/* Desktop Centered Navigation Row */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-9 pb-3.5 pt-0.5"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {NAV_LINKS.map((item) => {
              const isHovered = hoveredNav === item.label;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onMouseEnter={() => setHoveredNav(item.label)}
                  className="relative py-1 text-[12px] font-sans font-medium tracking-[0.09em] uppercase text-ink-black hover:text-vintage-cherry transition-colors duration-200"
                >
                  {item.label}
                  {isHovered && (
                    <motion.span
                      layoutId="nav-underline"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-0 right-0 bottom-0 h-[1px] bg-vintage-cherry"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Slide-down Editorial Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-hairline bg-paper-ivory"
            >
              <div className="max-w-3xl mx-auto px-4 sm:px-8 py-6">
                <div className="flex items-center gap-3 border-b border-ink-black pb-2.5">
                  <Search className="w-4 h-4 text-ink-black/60" strokeWidth={1.5} />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search holiday crewnecks, embroidered sweatshirts..."
                    autoFocus
                    className="w-full bg-transparent text-[14px] font-sans text-ink-black placeholder:text-ink-black/45 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="text-[11px] font-medium tracking-[0.08em] uppercase text-ink-black/70 hover:text-vintage-cherry transition-colors duration-200 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-ink-black/50">
                    Collection:
                  </span>
                  {catalogProducts
                    .filter((item) =>
                      item.name.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .slice(0, 4)
                    .map((item) => (
                      <Link
                        key={item.slug}
                        href={`/products/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="text-[12px] text-ink-black/80 hover:text-vintage-cherry underline underline-offset-4 decoration-hairline hover:decoration-vintage-cherry transition-colors duration-200"
                      >
                        {item.name}
                      </Link>
                    ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-ink-black/40"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 w-full max-w-sm bg-paper-ivory border-r border-hairline flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-hairline">
                  <Image
                    src="/brand-assets/logo/themooderalogo.png"
                    alt="The Mood Era"
                    width={112}
                    height={70}
                    className="h-10 w-auto object-contain"
                  />
                  <motion.button
                    type="button"
                    aria-label="Close navigation menu"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-ink-black hover:text-vintage-cherry transition-colors duration-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
                  </motion.button>
                </div>

                <nav className="mt-4 divide-y divide-hairline">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.06 + idx * 0.045,
                        duration: 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between py-4 font-serif text-2xl text-ink-black hover:text-vintage-cherry transition-colors duration-200"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="w-4 h-4 opacity-50" strokeWidth={1.5} />
                      </Link>
                    </motion.div>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-hairline space-y-3">
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2 text-[13px] font-sans font-medium text-ink-black hover:text-vintage-cherry"
                >
                  <span>My Account</span>
                  <User className="w-4 h-4" strokeWidth={1.5} />
                </Link>
                <Button
                  href="/shop"
                  variant="primary"
                  className="w-full"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Shop All Pieces
                </Button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
