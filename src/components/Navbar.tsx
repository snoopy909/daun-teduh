'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Leaf,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export default function Navbar({
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchInput = (value: string) => {
    onSearchChange(value);
    if (value.trim().length > 0) {
      const catalogEl = document.getElementById('katalog');
      if (catalogEl && window.scrollY < 260) {
        catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-cream shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Leaf className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-xl font-semibold tracking-tight text-forest">
              Daun Teduh
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-sage sm:block">
              Botanical Studio
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-sm font-medium text-charcoal/80 lg:flex"
        >
          <a
            href="#katalog"
            className="transition-colors hover:text-forest"
          >
            Katalog
          </a>
          <a
            href="#panduan"
            className="transition-colors hover:text-forest"
          >
            Panduan Rawat
          </a>
          <a
            href="#tentang"
            className="transition-colors hover:text-forest"
          >
            Tentang Kami
          </a>
        </nav>

        {/* Search & Actions */}
        <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3 lg:flex-initial">
          {/* Desktop Real-time Search */}
          <div className="relative hidden w-60 md:block xl:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
            <input
              id="navbar-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Cari Monstera, ramah hewan..."
              aria-label="Cari tanaman hias"
              className="w-full rounded-full border border-forest/15 bg-white/80 py-2 pl-10 pr-8 text-sm text-charcoal placeholder:text-charcoal-subtle focus:border-forest/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-light"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-charcoal-subtle hover:bg-sage-soft hover:text-forest"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Admin Link */}
          <Link
            href="/admin"
            id="navbar-admin-link"
            className="hidden items-center gap-1.5 rounded-full border border-forest/15 px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-forest/5 sm:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>

          {/* Cart Button with Spring Badge */}
          <button
            id="navbar-cart-button"
            type="button"
            onClick={onOpenCart}
            aria-label="Buka keranjang belanja"
            className="relative inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-medium text-cream shadow-sm transition-all hover:bg-forest-700 active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Keranjang</span>
            <AnimatePresence mode="popLayout">
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                  className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold text-white"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu navigasi"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-forest/15 text-forest lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-forest/10 bg-cream/95 lg:hidden"
          >
            <div className="space-y-4 px-4 py-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sage" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder="Cari tanaman hias..."
                  className="w-full rounded-full border border-forest/15 bg-white py-2.5 pl-10 pr-8 text-sm text-charcoal focus:border-forest/40 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-subtle"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2 text-sm font-medium text-charcoal">
                <a
                  href="#katalog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 hover:bg-sage-soft hover:text-forest"
                >
                  Katalog Tanaman
                </a>
                <a
                  href="#panduan"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 hover:bg-sage-soft hover:text-forest"
                >
                  Panduan Rawat Pemula
                </a>
                <a
                  href="#tentang"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 hover:bg-sage-soft hover:text-forest"
                >
                  Tentang Kami
                </a>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-forest hover:bg-sage-soft"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Dashboard Admin
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
