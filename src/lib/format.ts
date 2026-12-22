import type { OrderDTO } from '@/types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateID(isoDate: string): string {
  const date = new Date(isoDate);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DT-${y}${m}${d}-${rand}`;
}

export function buildWhatsAppCheckoutUrl(order: OrderDTO): string {
  const storeNumber = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '6281234567890'
  ).replace(/\D/g, '');

  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.productName} (${item.quantity}x) — ${formatRupiah(
          item.price * item.quantity
        )}`
    )
    .join('\n');

  const lines = [
    'Halo *Daun Teduh* 🌿, saya ingin mengonfirmasi pesanan tanaman hias saya:',
    '',
    `*Kode Pesanan:* ${order.orderCode}`,
    `*Nama:* ${order.customerName}`,
    `*No. WhatsApp:* ${order.whatsapp}`,
    `*Alamat Pengiriman:* ${order.address}`,
    ...(order.notes ? [`*Catatan:* ${order.notes}`] : []),
    '',
    '*Detail Pesanan:*',
    itemLines,
    '',
    `*Total Pembayaran:* ${formatRupiah(order.totalAmount)}`,
    '',
    'Mohon info ongkir & rekening pembayaran ya. Terima kasih! 🙏',
  ];

  return `https://wa.me/${storeNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}
