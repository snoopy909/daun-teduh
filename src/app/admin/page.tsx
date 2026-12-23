import type { Metadata } from 'next';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard — ZARAWANA Botanical Studio',
  description: 'Kelola koleksi tanaman hias, stok, harga, dan pesanan pelanggan ZARAWANA.',
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
