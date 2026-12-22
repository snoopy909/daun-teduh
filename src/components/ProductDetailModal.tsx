'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Droplets,
  Layers,
  MessageCircleHeart,
  Minus,
  Package,
  PawPrint,
  Plus,
  ShoppingBag,
  Sparkles,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import type { ProductDTO } from '@/types';
import { formatRupiah } from '@/lib/format';

interface ProductDetailModalProps {
  product: ProductDTO | null;
  onClose: () => void;
  onAddToCart: (product: ProductDTO, quantity: number) => void;
  onAskAssistant: (prompt: string) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onAskAssistant,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="product-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/55 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-product-title"
            className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-forest/15 bg-cream shadow-2xl md:grid-cols-12 md:overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail tanaman"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 text-forest shadow-md transition-colors hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left Image */}
            <div className="relative aspect-[4/3] bg-sage-soft md:col-span-5 md:aspect-auto md:min-h-[540px]">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold text-forest">
                  {product.category}
                </span>
                {product.petFriendly && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-terracotta px-3 py-1 text-xs font-semibold text-white">
                    <PawPrint className="h-3.5 w-3.5" />
                    Pet-Friendly
                  </span>
                )}
              </div>
            </div>

            {/* Right Info */}
            <div className="flex flex-col p-6 sm:p-8 md:col-span-7 md:max-h-[92vh] md:overflow-y-auto">
              <div className="pr-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">
                  {product.potSize}
                </p>
                <h3
                  id="modal-product-title"
                  className="mt-1 font-serif text-3xl font-semibold text-forest"
                >
                  {product.name}
                </h3>
                <p className="mt-0.5 font-serif text-sm italic text-charcoal-subtle">
                  {product.latinName}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-forest/10 py-3.5">
                <p className="text-2xl font-bold text-forest">
                  {formatRupiah(product.price)}
                </p>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
                      product.stock > 0
                        ? 'bg-sage-soft text-forest'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    <Package className="h-3.5 w-3.5" />
                    {product.stock > 0 ? `Stok Tersedia: ${product.stock}` : 'Stok Habis'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-charcoal-muted ring-1 ring-forest/10">
                    <Sparkles className="h-3 w-3 text-terracotta" />
                    Rawat {product.difficulty}
                  </span>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
                {product.description}
              </p>

              {/* Complete Care Guide Grid */}
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-forest">
                  Panduan Perawatan Lengkap
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-forest/10">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terracotta-light text-terracotta">
                      <Sun className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-subtle">
                        Cahaya
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-charcoal">
                        {product.lightLevel === 'Low'
                          ? 'Low — Teduh / cahaya tak langsung'
                          : product.lightLevel === 'Medium'
                          ? 'Medium — Terang tak langsung'
                          : 'Bright — Sinar matahari melimpah'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-forest/10">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sage-dark">
                      <Droplets className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-subtle">
                        Penyiraman
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-charcoal">
                        {product.watering}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-forest/10">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest">
                      <Wind className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-subtle">
                        Kelembapan
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-charcoal">
                        {product.humidity}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-forest/10">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream-200 text-forest">
                      <Layers className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-subtle">
                        Media Tanam
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-charcoal">
                        {product.soilMix}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-full border border-forest/15 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Kurangi jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage-soft disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-forest">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                      }
                      disabled={quantity >= product.stock}
                      aria-label="Tambah jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage-soft disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => {
                      onAddToCart(product, quantity);
                      onClose();
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-cream shadow-botanical transition-all hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {product.stock > 0
                        ? `Tambah ke Keranjang • ${formatRupiah(product.price * quantity)}`
                        : 'Stok Sedang Habis'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskAssistant(
                      `Bagaimana tips merawat ${product.name} agar tumbuh subur di rumah saya?`
                    );
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-terracotta/30 bg-terracotta-light/40 px-4 py-2.5 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white"
                >
                  <MessageCircleHeart className="h-4 w-4" />
                  Tanya Asisten AI tentang {product.name}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
