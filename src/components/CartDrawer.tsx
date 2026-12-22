'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, OrderDTO } from '@/types';
import { buildWhatsAppCheckoutUrl, formatRupiah } from '@/lib/format';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderCreated: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'success';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedOrder, setCompletedOrder] = useState<OrderDTO | null>(null);

  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleClose = () => {
    onClose();
    if (step === 'success') {
      setTimeout(() => {
        setStep('cart');
        setCompletedOrder(null);
      }, 300);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          whatsapp,
          address,
          notes: notes.trim() || undefined,
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Gagal menyimpan pesanan. Periksa kembali formulir Anda.');
        return;
      }

      setCompletedOrder(data.order as OrderDTO);
      onClearCart();
      onOrderCreated();
      setCustomerName('');
      setWhatsapp('');
      setAddress('');
      setNotes('');
      setStep('success');
    } catch {
      setErrorMsg('Koneksi terganggu. Silakan coba kirim ulang pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-charcoal/45 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.aside
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            aria-label="Keranjang belanja"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-cream shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-forest/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setStep('cart');
                    }}
                    aria-label="Kembali ke keranjang"
                    className="rounded-full p-1.5 text-forest hover:bg-sage-soft"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2 className="font-serif text-xl font-semibold text-forest">
                  {step === 'cart' && 'Keranjang Belanja'}
                  {step === 'checkout' && 'Data Pengiriman'}
                  {step === 'success' && 'Pesanan Tercatat'}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup keranjang"
                className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal-muted transition-colors hover:bg-sage-soft hover:text-forest"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'cart' && (
                <>
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage">
                        <ShoppingBag className="h-7 w-7" />
                      </span>
                      <p className="mt-4 font-serif text-xl font-medium text-forest">
                        Keranjang masih kosong
                      </p>
                      <p className="mt-1.5 max-w-xs text-sm text-charcoal-muted">
                        Jelajahi koleksi tanaman hias Daun Teduh dan mulai hadirkan
                        ketenangan hijau di rumahmu.
                      </p>
                      <button
                        type="button"
                        onClick={handleClose}
                        className="mt-6 rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-cream hover:bg-forest-700"
                      >
                        Lihat Katalog
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {items.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex gap-3.5 rounded-2xl border border-forest/10 bg-white p-3 shadow-sm"
                        >
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sage-soft">
                            <Image
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-serif text-sm font-semibold text-forest">
                                  {item.product.name}
                                </p>
                                <p className="text-xs text-charcoal-subtle">
                                  {formatRupiah(item.product.price)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.product.id)}
                                aria-label={`Hapus ${item.product.name}`}
                                className="rounded-lg p-1 text-charcoal-subtle transition-colors hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-full border border-forest/15 bg-cream p-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQuantity(item.product.id, item.quantity - 1)
                                  }
                                  aria-label="Kurangi jumlah"
                                  className="flex h-6 w-6 items-center justify-center rounded-full text-forest hover:bg-sage-soft"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-7 text-center text-xs font-bold text-forest">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateQuantity(
                                      item.product.id,
                                      Math.min(item.product.stock, item.quantity + 1)
                                    )
                                  }
                                  disabled={item.quantity >= item.product.stock}
                                  aria-label="Tambah jumlah"
                                  className="flex h-6 w-6 items-center justify-center rounded-full text-forest hover:bg-sage-soft disabled:opacity-40"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>

                              <p className="text-sm font-bold text-forest">
                                {formatRupiah(item.product.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
                  <div className="rounded-2xl bg-sage-soft/70 p-4 text-xs text-forest">
                    <p className="font-semibold">Ringkasan ({items.length} jenis tanaman)</p>
                    <p className="mt-1 text-base font-bold">{formatRupiah(totalAmount)}</p>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-semibold text-forest"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      minLength={2}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Ayu Larasati"
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage-light"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-whatsapp"
                      className="block text-xs font-semibold text-forest"
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="checkout-whatsapp"
                      type="tel"
                      required
                      minLength={9}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage-light"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold text-forest"
                    >
                      Alamat Pengiriman Lengkap *
                    </label>
                    <textarea
                      id="checkout-address"
                      required
                      minLength={10}
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Nama jalan, nomor rumah/apartemen, kecamatan, kota"
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage-light"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-semibold text-forest"
                    >
                      Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Misal: ucapan kartu hadiah, jam terima kurir, dll."
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage-light"
                    />
                  </div>
                </form>
              )}

              {step === 'success' && completedOrder && (
                <div className="space-y-5 py-4 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest-50 text-forest">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">
                      Kode Pesanan
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-forest">
                      {completedOrder.orderCode}
                    </p>
                    <p className="mt-2 text-sm text-charcoal-muted">
                      Terima kasih, <span className="font-semibold text-charcoal">{completedOrder.customerName}</span>!
                      Pesananmu sudah tersimpan di sistem Daun Teduh. Lanjutkan konfirmasi ke
                      WhatsApp untuk info pengiriman & pembayaran.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-forest/10 bg-white p-4 text-left text-xs">
                    <p className="font-semibold text-forest">Rincian Pesanan:</p>
                    <ul className="mt-2 space-y-1.5 text-charcoal-muted">
                      {completedOrder.items.map((item) => (
                        <li key={item.id} className="flex justify-between gap-2">
                          <span>
                            {item.productName} × {item.quantity}
                          </span>
                          <span className="font-semibold text-charcoal">
                            {formatRupiah(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex justify-between border-t border-forest/10 pt-2.5 text-sm font-bold text-forest">
                      <span>Total</span>
                      <span>{formatRupiah(completedOrder.totalAmount)}</span>
                    </div>
                  </div>

                  <a
                    id="whatsapp-confirm-btn"
                    href={buildWhatsAppCheckoutUrl(completedOrder)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-transform hover:brightness-95 active:scale-[0.98]"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Konfirmasi Cepat ke WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="text-xs font-semibold text-sage underline-offset-4 hover:text-forest hover:underline"
                  >
                    Kembali menjelajahi katalog
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            {step === 'cart' && items.length > 0 && (
              <div className="border-t border-forest/10 bg-white/90 px-6 py-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-charcoal-muted">Total Estimasi</span>
                  <span className="font-serif text-xl font-bold text-forest">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-charcoal-subtle">
                  Ongkos kirim dikonfirmasi langsung oleh tim kami via WhatsApp.
                </p>
                <button
                  id="cart-proceed-checkout-btn"
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 w-full rounded-full bg-forest py-3.5 text-sm font-semibold text-cream shadow-botanical transition-all hover:bg-forest-700 active:scale-[0.98]"
                >
                  Lanjut ke Checkout
                </button>
              </div>
            )}

            {step === 'checkout' && (
              <div className="border-t border-forest/10 bg-white/90 px-6 py-5">
                <button
                  id="checkout-submit-btn"
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-terracotta py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-terracotta-hover disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan Pesanan...
                    </>
                  ) : (
                    <span>Simpan Pesanan & Lanjut WhatsApp</span>
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
