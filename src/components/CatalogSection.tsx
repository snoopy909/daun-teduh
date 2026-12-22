'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  Droplets,
  Eye,
  PawPrint,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { FilterCategory, ProductDTO, SortOption } from '@/types';
import { formatRupiah } from '@/lib/format';

interface CatalogSectionProps {
  products: ProductDTO[];
  searchQuery: string;
  onClearSearch: () => void;
  onSelectProduct: (product: ProductDTO) => void;
  onQuickAdd: (product: ProductDTO) => void;
}

const CATEGORIES: FilterCategory[] = [
  'Semua',
  'Indoor',
  'Outdoor',
  'Minim Cahaya',
  'Ramah Hewan',
  'Pemula',
];

function getLightLabel(level: string): string {
  if (level === 'Low') return 'Cahaya Minim';
  if (level === 'Bright') return 'Cahaya Terang';
  return 'Cahaya Sedang';
}

function getShortWatering(watering: string): string {
  const lower = watering.toLowerCase();
  if (lower.includes('10–14') || lower.includes('10-14')) return '1x / 2 mgg';
  if (lower.includes('2 minggu')) return '1x / 2 mgg';
  if (lower.includes('1–2x') || lower.includes('1-2x')) return '1–2x / mgg';
  if (lower.includes('2x')) return '2x / mgg';
  if (lower.includes('1x')) return '1x / mgg';
  return watering.slice(0, 12);
}

export default function CatalogSection({
  products,
  searchQuery,
  onClearSearch,
  onSelectProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const highestPrice = useMemo(() => {
    const max = products.reduce((acc, p) => Math.max(acc, p.price), 400000);
    return Math.ceil(max / 50000) * 50000;
  }, [products]);

  const [activeCategory, setActiveCategory] = useState<FilterCategory>('Semua');
  const [maxPrice, setMaxPrice] = useState<number>(highestPrice);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const effectiveMaxPrice = Math.min(maxPrice, highestPrice);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (activeCategory === 'Indoor' && p.category !== 'Indoor') return false;
      if (activeCategory === 'Outdoor' && p.category !== 'Outdoor') return false;
      if (activeCategory === 'Minim Cahaya' && p.lightLevel !== 'Low') return false;
      if (activeCategory === 'Ramah Hewan' && !p.petFriendly) return false;
      if (activeCategory === 'Pemula' && p.difficulty !== 'Mudah') return false;

      if (p.price > effectiveMaxPrice) return false;

      if (q) {
        const hay = `${p.name} ${p.latinName} ${p.description} ${p.category} ${
          p.petFriendly ? 'ramah hewan kucing anjing pet friendly' : ''
        } ${p.lightLevel === 'Low' ? 'minim cahaya indoor ac' : ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'id'));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, activeCategory, effectiveMaxPrice, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setActiveCategory('Semua');
    setMaxPrice(highestPrice);
    setSortBy('featured');
    onClearSearch();
  };

  return (
    <section id="katalog" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      {/* Section Heading */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sage">
            Koleksi Kurasi Studio
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-forest sm:text-4xl">
            Temukan Tanaman untuk Ruang Anda
          </h2>
          <p className="mt-2.5 max-w-xl text-sm text-charcoal-muted sm:text-base">
            Setiap tanaman dipilih langsung dari nursery terbaik lengkap dengan panduan
            cahaya, frekuensi siram, dan kecocokan bagi hewan peliharaan.
          </p>
        </div>

        <p className="text-sm font-medium text-sage">
          Menampilkan <span className="font-semibold text-forest">{filteredProducts.length}</span>{' '}
          dari {products.length} koleksi
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mt-8 space-y-5 rounded-3xl border border-forest/10 bg-white/75 p-4 shadow-card backdrop-blur-sm sm:p-5">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive
                    ? 'text-cream'
                    : 'text-charcoal-muted hover:bg-sage-soft hover:text-forest'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-forest"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {category === 'Ramah Hewan' && <PawPrint className="h-3.5 w-3.5" />}
                  {category}
                </span>
              </button>
            );
          })}
        </div>

        {/* Budget Slider & Sort */}
        <div className="flex flex-col gap-4 border-t border-forest/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:max-w-sm">
            <div className="flex items-center justify-between text-xs font-medium text-charcoal-muted">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-sage" />
                Harga Maksimal
              </span>
              <span className="font-semibold text-forest">
                {formatRupiah(effectiveMaxPrice)}
              </span>
            </div>
            <input
              id="catalog-max-price"
              type="range"
              min={100000}
              max={highestPrice}
              step={15000}
              value={effectiveMaxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              aria-label="Filter harga maksimal"
              className="botanical-slider w-full"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-xs font-medium text-forest">
                Kata kunci: &ldquo;{searchQuery}&rdquo;
              </span>
            )}

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-sage" />
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Urutkan katalog"
                className="rounded-full border border-forest/15 bg-cream py-2 pl-9 pr-4 text-xs font-semibold text-forest focus:border-forest focus:outline-none sm:text-sm"
              >
                <option value="featured">Pilihan Kurator</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
                <option value="name-asc">Nama A–Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 rounded-3xl border border-dashed border-forest/20 bg-white/60 px-6 py-16 text-center"
        >
          <p className="font-serif text-2xl font-medium text-forest">
            Belum ada tanaman yang cocok dengan filter ini
          </p>
          <p className="mt-2 text-sm text-charcoal-muted">
            Coba longgarkan batas harga maksimal atau pilih kategori lainnya.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-forest-700"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Semua Filter
          </button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => {
              const outOfStock = product.stock <= 0;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min((index % 3) * 0.07, 0.21),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-botanical-lg"
                >
                  {/* Image Container */}
                  <div
                    onClick={() => onSelectProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectProduct(product);
                      }
                    }}
                    className="relative aspect-[4/4.3] w-full cursor-pointer overflow-hidden bg-sage-soft"
                  >
                    <Image
                      src={product.imageUrl}
                      alt={`${product.name} (${product.latinName})`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Top Badges */}
                    <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
                      <span className="rounded-full bg-cream/90 px-3 py-1 text-[11px] font-semibold text-forest backdrop-blur-sm">
                        {product.category}
                      </span>
                      {product.petFriendly && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-terracotta px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                          <PawPrint className="h-3 w-3" />
                          Pet-Friendly
                        </span>
                      )}
                    </div>

                    {outOfStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-charcoal/40 backdrop-blur-[2px]">
                        <span className="rounded-full bg-cream px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-charcoal">
                          Stok Habis
                        </span>
                      </div>
                    )}

                    {/* Slide-Up Quick Add Bar */}
                    {!outOfStock && (
                      <div className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-2 transition-all duration-300 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickAdd(product);
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-cream shadow-md transition-colors hover:bg-forest-700 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Tambah Cepat
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          aria-label={`Lihat detail ${product.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-cream/95 text-forest shadow-md transition-colors hover:bg-white"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left font-serif text-xl font-semibold text-forest transition-colors hover:text-sage-dark"
                        >
                          {product.name}
                        </button>
                        <p className="mt-0.5 text-xs italic text-charcoal-subtle">
                          {product.latinName}
                        </p>
                      </div>
                      <p className="shrink-0 font-sans text-base font-bold text-forest">
                        {formatRupiah(product.price)}
                      </p>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-charcoal-muted sm:text-sm">
                      {product.description}
                    </p>

                    {/* Beginner-Friendly Visual Care Indicators */}
                    <div className="mt-auto pt-4">
                      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-cream p-2.5 text-[11px]">
                        <div className="flex flex-col items-center rounded-xl bg-white/80 px-1.5 py-2 text-center">
                          <Sun className="h-3.5 w-3.5 text-terracotta" />
                          <span className="mt-1 font-semibold text-charcoal">
                            {product.lightLevel}
                          </span>
                          <span className="text-[10px] text-charcoal-subtle">
                            {getLightLabel(product.lightLevel).replace('Cahaya ', '')}
                          </span>
                        </div>

                        <div className="flex flex-col items-center rounded-xl bg-white/80 px-1.5 py-2 text-center">
                          <Droplets className="h-3.5 w-3.5 text-sage" />
                          <span className="mt-1 line-clamp-1 font-semibold text-charcoal">
                            {getShortWatering(product.watering)}
                          </span>
                          <span className="text-[10px] text-charcoal-subtle">Siram</span>
                        </div>

                        <div className="flex flex-col items-center rounded-xl bg-white/80 px-1.5 py-2 text-center">
                          <Sparkles className="h-3.5 w-3.5 text-forest" />
                          <span className="mt-1 font-semibold text-charcoal">
                            {product.difficulty}
                          </span>
                          <span className="text-[10px] text-charcoal-subtle">Rawat</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
