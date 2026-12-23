'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit3,
  Leaf,
  Loader2,
  Lock,
  LogOut,
  Package,
  PawPrint,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import type { OrderDTO, OrderStatusType, ProductDTO } from '@/types';
import { formatDateID, formatRupiah } from '@/lib/format';

interface AdminUserInfo {
  email: string;
  name: string;
  role: string;
}

interface ProductFormState {
  name: string;
  latinName: string;
  description: string;
  price: string;
  stock: string;
  imageUrl: string;
  category: 'Indoor' | 'Outdoor';
  lightLevel: 'Low' | 'Medium' | 'Bright';
  watering: string;
  humidity: string;
  soilMix: string;
  difficulty: 'Mudah' | 'Sedang' | 'Menengah';
  potSize: string;
  petFriendly: boolean;
  featured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  latinName: '',
  description: '',
  price: '150000',
  stock: '12',
  imageUrl:
    'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80',
  category: 'Indoor',
  lightLevel: 'Medium',
  watering: '1x seminggu',
  humidity: 'Sedang (45–65%)',
  soilMix: 'Sekam bakar, cocopeat & perlite (2:1:1)',
  difficulty: 'Mudah',
  potSize: 'Pot Terakota 15 cm',
  petFriendly: false,
  featured: false,
};

const STATUS_BADGE: Record<OrderStatusType, string> = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  DIPROSES: 'bg-sky-100 text-sky-800 border-sky-200',
  DIKIRIM: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  SELESAI: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const ORDER_STATUSES: OrderStatusType[] = ['PENDING', 'DIPROSES', 'DIKIRIM', 'SELESAI'];

export default function AdminDashboardClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<AdminUserInfo | null>(null);
  const [storageMode, setStorageMode] = useState<'database' | 'firestore' | 'memory'>('memory');

  // Login form
  const [email, setEmail] = useState('admin@daunteduh.id');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard data
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [formError, setFormError] = useState('');

  const showBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 3200);
  };

  const fetchDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/orders', { cache: 'no-store' }),
      ]);

      if (prodRes.ok) {
        const prodJson = await prodRes.json();
        setProducts(prodJson.products || []);
        if (prodJson.storageMode) setStorageMode(prodJson.storageMode);
      }
      if (ordRes.ok) {
        const ordJson = await ordRes.json();
        setOrders(ordJson.orders || []);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (data.storageMode) setStorageMode(data.storageMode);
        if (data.authenticated && data.user) {
          setUser(data.user);
          await fetchDashboardData();
        }
      } finally {
        setCheckingAuth(false);
      }
    };
    void checkSession();
  }, [fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Login gagal.');
        return;
      }
      setUser(data.user);
      setPassword('');
      await fetchDashboardData();
    } catch {
      setLoginError('Gagal terhubung ke server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setProducts([]);
    setOrders([]);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormState(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: ProductDTO) => {
    setEditingProduct(product);
    setFormState({
      name: product.name,
      latinName: product.latinName,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl,
      category: product.category === 'Outdoor' ? 'Outdoor' : 'Indoor',
      lightLevel:
        product.lightLevel === 'Low' || product.lightLevel === 'Bright'
          ? product.lightLevel
          : 'Medium',
      watering: product.watering,
      humidity: product.humidity,
      soilMix: product.soilMix,
      difficulty:
        product.difficulty === 'Sedang' || product.difficulty === 'Menengah'
          ? product.difficulty
          : 'Mudah',
      potSize: product.potSize,
      petFriendly: product.petFriendly,
      featured: product.featured,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSavingProduct(true);

    const payload = {
      ...formState,
      price: Number(formState.price),
      stock: Number(formState.stock),
    };

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menyimpan data tanaman.');
        return;
      }

      setModalOpen(false);
      showBanner(
        editingProduct
          ? `Perubahan pada "${data.product.name}" berhasil disimpan.`
          : `Tanaman "${data.product.name}" berhasil ditambahkan.`
      );
      await fetchDashboardData();
    } catch {
      setFormError('Terjadi kesalahan jaringan saat menyimpan.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: ProductDTO) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus "${product.name}" dari katalog Daun Teduh?`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/products/${product.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showBanner(`Tanaman "${product.name}" berhasil dihapus.`);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatusType
  ) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? (data.order as OrderDTO) : o))
      );
      showBanner(`Status pesanan ${data.order.orderCode} diperbarui ke ${status}.`);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="flex items-center gap-3 text-forest">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm font-medium">Memeriksa sesi admin...</span>
        </div>
      </div>
    );
  }

  // Login Gate
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl border border-forest/15 bg-white p-8 shadow-botanical-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-cream">
                <Leaf className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-serif text-xl font-semibold text-forest">
                  Daun Teduh Admin
                </h1>
                <p className="text-[11px] uppercase tracking-[0.18em] text-sage">
                  Studio Management
                </p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sage hover:text-forest"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Toko
            </Link>
          </div>

          <p className="mt-6 text-sm text-charcoal-muted">
            Masuk dengan akun kurator untuk mengelola katalog tanaman, stok, harga, dan
            pesanan pelanggan.
          </p>

          {loginError && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-forest"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@daunteduh.id"
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-light"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-forest"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream px-4 py-2.5 text-sm text-charcoal focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-light"
              />
            </div>

            <button
              id="admin-login-submit"
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-forest py-3 text-sm font-semibold text-cream shadow-botanical transition-all hover:bg-forest-700 disabled:opacity-60"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Masuk ke Dashboard
                </>
              )}
            </button>
          </form>

          <div className="mt-6 rounded-2xl bg-sage-soft/60 px-4 py-3 text-[11px] text-forest">
            <p className="font-semibold">Akses Default Lokal:</p>
            <p className="mt-0.5 text-charcoal-muted">
              Email: <code className="font-semibold text-forest">admin@daunteduh.id</code> •
              Password: <code className="font-semibold text-forest">admin123</code>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-cream text-charcoal">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-forest/10 bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-cream"
            >
              <Leaf className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="font-serif text-lg font-semibold text-forest sm:text-xl">
                Dashboard Admin Daun Teduh
              </h1>
              <p className="text-xs text-charcoal-subtle">
                Masuk sebagai {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                storageMode === 'database' || storageMode === 'firestore'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {storageMode === 'database'
                ? 'PostgreSQL Aktif'
                : storageMode === 'firestore'
                ? 'Firestore Enterprise Aktif'
                : 'Mode Fallback Memori'}
            </span>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3.5 py-2 text-xs font-semibold text-forest hover:bg-sage-soft"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lihat Toko</span>
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Feedback Banner */}
        <AnimatePresence>
          {bannerMessage && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-6 flex items-center gap-2 rounded-2xl border border-forest/15 bg-forest px-5 py-3 text-xs font-semibold text-cream shadow-md sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 text-terracotta-light" />
              {bannerMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card">
            <p className="text-xs font-medium text-charcoal-subtle">Total Koleksi</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-forest">
              {products.length}
            </p>
            <p className="mt-1 text-xs text-sage">Varietas tanaman hias</p>
          </div>

          <div className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card">
            <p className="text-xs font-medium text-charcoal-subtle">Total Stok Pot</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-forest">
              {totalStock}
            </p>
            <p className="mt-1 text-xs text-sage">Siap dikirim hari ini</p>
          </div>

          <div className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card">
            <p className="text-xs font-medium text-charcoal-subtle">Pesanan Masuk</p>
            <p className="mt-2 font-serif text-3xl font-semibold text-forest">
              {orders.length}
            </p>
            <p className="mt-1 text-xs text-terracotta">
              {pendingOrdersCount} menunggu konfirmasi
            </p>
          </div>

          <div className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card">
            <p className="text-xs font-medium text-charcoal-subtle">Total Nilai Pesanan</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-forest sm:text-3xl">
              {formatRupiah(totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-sage">Akumulasi order aktif</p>
          </div>
        </div>

        {/* Tabs & Toolbar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-forest/15 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === 'products'
                  ? 'bg-forest text-cream'
                  : 'text-charcoal-muted hover:text-forest'
              }`}
            >
              <Package className="h-4 w-4" />
              Produk ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === 'orders'
                  ? 'bg-forest text-cream'
                  : 'text-charcoal-muted hover:text-forest'
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              Pesanan ({orders.length})
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchDashboardData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-sage-soft"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Segarkan
            </button>

            {activeTab === 'products' && (
              <button
                id="admin-add-product-btn"
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-terracotta-hover sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Tambah Tanaman
              </button>
            )}
          </div>
        </div>

        {/* Products Table */}
        {activeTab === 'products' && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-forest/10 bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-forest/10 bg-sage-soft/50 text-xs font-semibold uppercase tracking-wider text-forest">
                  <tr>
                    <th className="px-5 py-3.5">Tanaman</th>
                    <th className="px-4 py-3.5">Kategori & Cahaya</th>
                    <th className="px-4 py-3.5">Harga</th>
                    <th className="px-4 py-3.5">Stok</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-cream/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sage-soft">
                            <Image
                              src={product.imageUrl}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-serif font-semibold text-forest">
                              {product.name}
                            </p>
                            <p className="text-xs italic text-charcoal-subtle">
                              {product.latinName}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="rounded-full bg-sage-soft px-2.5 py-0.5 font-medium text-forest">
                            {product.category}
                          </span>
                          <span className="rounded-full bg-cream px-2.5 py-0.5 font-medium text-charcoal-muted">
                            {product.lightLevel}
                          </span>
                          {product.petFriendly && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-light px-2.5 py-0.5 font-semibold text-terracotta">
                              <PawPrint className="h-3 w-3" />
                              Pet-Safe
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 font-semibold text-forest">
                        {formatRupiah(product.price)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.stock > 5
                              ? 'bg-emerald-100 text-emerald-800'
                              : product.stock > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {product.stock} pot
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="inline-flex items-center gap-1 rounded-full border border-forest/15 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-sage-soft"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(product)}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders List */}
        {activeTab === 'orders' && (
          <div className="mt-6 space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-forest/20 bg-white p-12 text-center">
                <p className="font-serif text-xl text-forest">Belum ada pesanan masuk</p>
                <p className="mt-1 text-sm text-charcoal-muted">
                  Pesanan yang dibuat pelanggan lewat checkout keranjang akan muncul di sini.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl border border-forest/10 bg-white p-5 shadow-card sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-forest/10 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif text-lg font-bold text-forest">
                          {order.orderCode}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${
                            STATUS_BADGE[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-charcoal-subtle">
                        {formatDateID(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label
                        htmlFor={`status-${order.id}`}
                        className="text-xs font-semibold text-charcoal-muted"
                      >
                        Ubah Status:
                      </label>
                      <select
                        id={`status-${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          void handleUpdateOrderStatus(
                            order.id,
                            e.target.value as OrderStatusType
                          )
                        }
                        className="rounded-full border border-forest/20 bg-cream px-3.5 py-1.5 text-xs font-semibold text-forest focus:border-forest focus:outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-12">
                    <div className="space-y-1 text-xs sm:text-sm md:col-span-6">
                      <p className="font-semibold text-forest">{order.customerName}</p>
                      <p className="text-charcoal-muted">WhatsApp: {order.whatsapp}</p>
                      <p className="text-charcoal-muted">Alamat: {order.address}</p>
                      {order.notes && (
                        <p className="mt-1 rounded-xl bg-cream px-3 py-2 text-xs italic text-charcoal-muted">
                          Catatan: &ldquo;{order.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl bg-cream p-4 text-xs md:col-span-6">
                      <p className="font-semibold text-forest">Item Dipesan:</p>
                      <ul className="mt-2 space-y-1.5 text-charcoal-muted">
                        {order.items.map((item) => (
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
                        <span>{formatRupiah(order.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Create / Edit Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-forest/15 bg-cream p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-forest/10 pb-4">
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  {editingProduct ? 'Edit Tanaman' : 'Tambah Tanaman Baru'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full p-1.5 text-charcoal-muted hover:bg-sage-soft hover:text-forest"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleSaveProduct} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Nama Tanaman *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Contoh: Monstera Adansonii"
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Nama Latin *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.latinName}
                    onChange={(e) =>
                      setFormState({ ...formState, latinName: e.target.value })
                    }
                    placeholder="Contoh: Monstera adansonii"
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Harga (Rupiah) *
                  </label>
                  <input
                    type="number"
                    required
                    min={5000}
                    step={1000}
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">Stok *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-forest">
                    URL Foto (Unsplash) *
                  </label>
                  <input
                    type="url"
                    required
                    value={formState.imageUrl}
                    onChange={(e) =>
                      setFormState({ ...formState, imageUrl: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-forest">
                    Deskripsi *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formState.description}
                    onChange={(e) =>
                      setFormState({ ...formState, description: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Kategori
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        category: e.target.value as 'Indoor' | 'Outdoor',
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  >
                    <option value="Indoor">Indoor</option>
                    <option value="Outdoor">Outdoor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Kebutuhan Cahaya
                  </label>
                  <select
                    value={formState.lightLevel}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        lightLevel: e.target.value as 'Low' | 'Medium' | 'Bright',
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  >
                    <option value="Low">Low (Minim Cahaya)</option>
                    <option value="Medium">Medium (Sedang)</option>
                    <option value="Bright">Bright (Terang)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Frekuensi Siram *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.watering}
                    onChange={(e) =>
                      setFormState({ ...formState, watering: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Tingkat Kemudahan
                  </label>
                  <select
                    value={formState.difficulty}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        difficulty: e.target.value as 'Mudah' | 'Sedang' | 'Menengah',
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  >
                    <option value="Mudah">Mudah (Pemula)</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Menengah">Menengah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Kelembapan *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.humidity}
                    onChange={(e) =>
                      setFormState({ ...formState, humidity: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest">
                    Ukuran Pot *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.potSize}
                    onChange={(e) =>
                      setFormState({ ...formState, potSize: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-forest">
                    Media Tanam *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.soilMix}
                    onChange={(e) =>
                      setFormState({ ...formState, soilMix: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-forest/15 bg-white px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-1 sm:col-span-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-forest">
                    <input
                      type="checkbox"
                      checked={formState.petFriendly}
                      onChange={(e) =>
                        setFormState({ ...formState, petFriendly: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-forest/30 accent-forest"
                    />
                    Pet-Friendly (Aman untuk Kucing/Anjing)
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-forest">
                    <input
                      type="checkbox"
                      checked={formState.featured}
                      onChange={(e) =>
                        setFormState({ ...formState, featured: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-forest/30 accent-forest"
                    />
                    Tampilkan sebagai Pilihan Kurator
                  </label>
                </div>

                <div className="mt-3 flex items-center justify-end gap-3 border-t border-forest/10 pt-4 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-full border border-forest/15 px-5 py-2.5 text-xs font-semibold text-charcoal-muted hover:bg-sage-soft"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-2.5 text-xs font-semibold text-cream hover:bg-forest-700 disabled:opacity-60"
                  >
                    {savingProduct ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <span>{editingProduct ? 'Simpan Perubahan' : 'Tambahkan ke Katalog'}</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
