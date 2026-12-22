import type { Metadata } from 'next';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard — Daun Teduh Botanical Studio',
  description: 'Kelola koleksi tanaman hias, stok, harga, dan pesanan pelanggan Daun Teduh.',
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
