'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Droplets,
  Leaf,
  MapPin,
  MessageCircleHeart,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Wind,
} from 'lucide-react';

interface EditorialSectionsProps {
  onOpenChatbot: () => void;
}

const CARE_PILLARS = [
  {
    icon: Sun,
    title: 'Kenali Arah Cahaya',
    tip: 'Jendela menghadap timur memberi sinar pagi lembut—favorit hampir semua tanaman indoor. Untuk sudut redup, pilih ZZ Plant, Lidah Mertua, atau Sirih Gading.',
  },
  {
    icon: Droplets,
    title: 'Aturan Uji Jari 2 cm',
    tip: 'Celupkan ujung jari 2–3 cm ke media tanam sebelum menyiram. Jika masih lembap, tunda 2 hari. Sebagian besar tanaman lebih tahan sedikit kering dibanding becek.',
  },
  {
    icon: Wind,
    title: 'Ramah Ruangan Ber-AC',
    tip: 'Hindari meletakkan pot tepat di bawah hembusan AC. Lap permukaan daun dengan kain lembap setiap pekan agar pori-pori daun tetap bernapas optimal.',
  },
  {
    icon: Sparkles,
    title: 'Media Tanam Porous',
    tip: 'Semua pot Daun Teduh menggunakan racikan sekam bakar, perlite, dan cocopeat berpori agar air mengalir tuntas tanpa menggenangi akar.',
  },
];

const ADVANTAGES = [
  {
    icon: Leaf,
    title: 'Kurasi Sehat dari Nursery',
    desc: 'Setiap tanaman melewati pengecekan akar, daun, dan bebas hama sebelum berangkat dari studio kami.',
  },
  {
    icon: PackageCheck,
    title: 'Kemasan Anti-Patah',
    desc: 'Dikemas dengan penyangga kardus khusus & pelindung media tanam agar tiba segar seperti baru dipetik.',
  },
  {
    icon: BookOpen,
    title: 'Kartu Rawat Personal',
    desc: 'Setiap pengiriman disertai kartu instruksi perawatan ringkas sesuai karakter tanaman pilihanmu.',
  },
  {
    icon: ShieldCheck,
    title: 'Garansi Segar & AI 24/7',
    desc: 'Garansi penggantian 7 hari bila tanaman bermasalah saat tiba, plus Asisten Tanaman AI kapan saja.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Nadia Pramesti',
    city: 'Jakarta Selatan',
    plant: 'Monstera Deliciosa & Lidah Mertua',
    quote:
      'Baru pertama kali beli tanaman online dan kaget packing-nya rapi sekali! Daunnya utuh mengilap, plus fitur Asisten AI-nya membantu banget waktu aku bingung taruh pot di kamar ber-AC.',
  },
  {
    name: 'Raka Mahendra',
    city: 'Bandung',
    plant: 'Calathea Orbifolia & Palem Parlor',
    quote:
      'Sebagai pemilik dua kucing, filter "Ramah Hewan" di Daun Teduh bikin tenang saat belanja. Sekarang ruang tamu jauh lebih teduh dan estetik tanpa rasa khawatir.',
  },
  {
    name: 'Dina Kusuma',
    city: 'Yogyakarta',
    plant: 'ZZ Plant & Philodendron Birkin',
    quote:
      'Panduan cahaya & frekuensi siram di setiap kartu tanaman sangat ramah pemula. Sudah 3 bulan di meja kerja dan sekarang muncul tunas daun baru terus!',
  },
];

export default function EditorialSections({ onOpenChatbot }: EditorialSectionsProps) {
  return (
    <>
      {/* 1. Panduan Rawat Pemula */}
      <section
        id="panduan"
        className="border-y border-forest/10 bg-sage-soft/50 py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sage">
                Panduan Rawat Pemula
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                Merawat tanaman tak perlu rumit
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-muted sm:text-base">
                Empat kebiasaan sederhana ini sudah cukup untuk menjaga tanaman hias
                tetap subur bertahun-tahun—bahkan bagi Anda yang baru pertama kali
                memiliki pot di rumah.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenChatbot}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-forest/20 bg-white px-5 py-2.5 text-xs font-semibold text-forest transition-colors hover:bg-forest hover:text-cream sm:text-sm"
            >
              <MessageCircleHeart className="h-4 w-4 text-terracotta" />
              Konsultasi Kondisi Ruangmu
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CARE_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="rounded-3xl border border-forest/10 bg-cream p-6 shadow-card"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-cream">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-forest">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted">
                    {item.tip}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Tentang Kami */}
      <section id="tentang" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-forest/10 shadow-botanical-lg">
              <Image
                src="https://images.unsplash.com/photo-1470058869958-2a77ade41c02?auto=format&fit=crop&w=1200&q=80"
                alt="Studio botani Daun Teduh dengan koleksi tanaman tropis"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sage">
              Tentang Daun Teduh
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-forest sm:text-4xl">
              Menghadirkan keteduhan botani ke tengah ritme kota.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-charcoal-muted sm:text-base">
              Lahir dari kecintaan kami pada arsitektur ruang yang tenang dan iklim
              tropis Nusantara, <strong>Daun Teduh</strong> bekerja sama langsung dengan
              petani tanaman hias lokal di Lembang dan Bogor.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
              Kami percaya merawat tanaman bukan sekadar dekorasi, melainkan jeda kecil
              setiap hari untuk bernapas lebih pelan. Karena itu setiap pot kami kirim
              beserta media tanam yang tepat, informasi perawatan transparan, dan
              pendampingan AI agar tanaman Anda benar-benar tumbuh bersama rumah Anda.
            </p>

            {/* Keunggulan Toko */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ADVANTAGES.map((adv) => {
                const Icon = adv.icon;
                return (
                  <div
                    key={adv.title}
                    className="flex items-start gap-3 rounded-2xl border border-forest/10 bg-white/80 p-4"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-forest">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-forest">{adv.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal-muted">
                        {adv.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Testimoni Pelanggan */}
      <section className="border-t border-forest/10 bg-white/60 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sage">
              Cerita dari Rumah Mereka
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Dipercaya Para Pecinta Ruang Hijau
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item, idx) => (
              <motion.blockquote
                key={item.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex flex-col justify-between rounded-3xl border border-forest/10 bg-cream p-6 shadow-card"
              >
                <div>
                  <div className="flex items-center gap-1 text-terracotta">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star key={starIdx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <footer className="mt-6 border-t border-forest/10 pt-4">
                  <p className="font-serif text-base font-semibold text-forest">
                    {item.name}
                  </p>
                  <p className="text-xs text-charcoal-subtle">
                    {item.city} • {item.plant}
                  </p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Footer */}
      <footer className="bg-forest text-cream">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/15 text-cream">
                  <Leaf className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-serif text-xl font-semibold">Daun Teduh</p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-sage-light">
                    Botanical Studio
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-sage-light/90">
                Ruang hidup yang bernapas. Kurasi tanaman hias tropis modern dengan
                panduan perawatan ramah pemula dan Asisten Tanaman AI.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-xs text-sage-light">
                <MapPin className="h-4 w-4 text-terracotta-light" />
                Kemang Selatan, Jakarta & Nursery Lembang, Bandung
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-light">
                Navigasi
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
                <li>
                  <a href="#katalog" className="hover:text-white">
                    Katalog Tanaman
                  </a>
                </li>
                <li>
                  <a href="#panduan" className="hover:text-white">
                    Panduan Rawat Pemula
                  </a>
                </li>
                <li>
                  <a href="#tentang" className="hover:text-white">
                    Tentang Kami
                  </a>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-white">
                    Dashboard Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-light">
                Butuh Bantuan Memilih?
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-sage-light/90">
                Bingung memilih tanaman untuk sudut kamar minim cahaya atau rumah dengan
                hewan peliharaan? Tanyakan langsung pada Asisten AI kami.
              </p>
              <button
                type="button"
                onClick={onOpenChatbot}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-terracotta-hover"
              >
                <MessageCircleHeart className="h-4 w-4" />
                Mulai Chat Asisten Tanaman
              </button>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-cream/15 pt-6 text-xs text-sage-light/80 sm:flex-row">
            <p>© {new Date().getFullYear()} Daun Teduh Botanical Studio. Seluruh hak cipta dilindungi.</p>
            <p>Dirancang dengan ketenangan untuk ruang hidup yang bernapas.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
