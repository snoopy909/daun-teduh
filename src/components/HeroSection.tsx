'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, Droplets, MessageCircleHeart, Sun } from 'lucide-react';

interface HeroSectionProps {
  onOpenChatbot: () => void;
  totalPlants: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function HeroSection({
  onOpenChatbot,
  totalPlants,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 54]);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-forest/10 bg-cream"
    >
      {/* Subtle organic warmth accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sage-light/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-terracotta-light/40 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-24">
        {/* Editorial Left Copy */}
        <motion.div
          style={{ y: textParallaxY }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-6"
        >
          <motion.p
            variants={itemVariants}
            className="text-xs font-semibold uppercase tracking-[0.26em] text-sage"
          >
            Daun Teduh • Botanical Studio
          </motion.p>

          <motion.h1
            variants={itemVariants}
            className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-forest sm:text-5xl lg:text-[3.75rem]"
          >
            Ruang hidup yang{' '}
            <span className="italic font-normal text-sage-dark">bernapas.</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-xl text-base leading-relaxed text-charcoal-muted sm:text-lg"
          >
            Kurasi tanaman hias tropis siap rawat untuk rumah, kamar ber-AC, hingga
            sudut kerja Anda. Dilengkapi panduan perawatan visual yang ramah pemula
            serta Asisten Tanaman AI untuk menemani setiap pertumbuhan daun baru.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <a
              id="hero-explore-btn"
              href="#katalog"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-cream shadow-botanical transition-all hover:bg-forest-700 hover:shadow-botanical-lg active:scale-[0.98]"
            >
              <span>Jelajahi Koleksi</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <button
              id="hero-chatbot-btn"
              type="button"
              onClick={onOpenChatbot}
              className="inline-flex items-center gap-2 rounded-full border border-terracotta/35 bg-white/80 px-6 py-3.5 text-sm font-semibold text-terracotta shadow-sm transition-all hover:border-terracotta hover:bg-terracotta hover:text-white active:scale-[0.98]"
            >
              <MessageCircleHeart className="h-4 w-4" />
              <span>Tanya Asisten Tanaman</span>
            </button>
          </motion.div>

          {/* Quiet Editorial Metrics */}
          <motion.div
            variants={itemVariants}
            className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-forest/10 pt-7"
          >
            <div>
              <p className="font-serif text-2xl font-semibold text-forest sm:text-3xl">
                {totalPlants}+
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">
                Varietas terkurasi sehat
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl font-semibold text-forest sm:text-3xl">
                7 Hari
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">
                Garansi segar saat tiba
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl font-semibold text-forest sm:text-3xl">
                24/7
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">
                Konsultasi AI Botani
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Floating Parallax Plant Visual */}
        <motion.div
          style={{ y: parallaxY }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="relative mx-auto max-w-md lg:max-w-lg"
          >
            {/* Arch Botanical Frame */}
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] rounded-t-[9rem] border border-forest/10 bg-sage-light/40 shadow-botanical-lg">
              <Image
                src="https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=900&q=80"
                alt="Monstera Deliciosa dalam pot studio Daun Teduh"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 520px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-800/35 via-transparent to-transparent" />
            </div>

            {/* Subtle Floating Care Tag */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className="absolute -left-3 bottom-8 rounded-2xl border border-forest/10 bg-cream/95 px-4 py-3 shadow-botanical backdrop-blur-md sm:-left-8"
            >
              <p className="font-serif text-sm font-semibold text-forest">
                Monstera Deliciosa
              </p>
              <div className="mt-1.5 flex items-center gap-3 text-[11px] font-medium text-charcoal-muted">
                <span className="inline-flex items-center gap-1">
                  <Sun className="h-3.5 w-3.5 text-terracotta" />
                  Cahaya Sedang
                </span>
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-sage" />
                  1x Seminggu
                </span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
