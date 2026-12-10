'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  TrendingUp,
  Package,
  BadgePercent,
  Trophy,
  ArrowRight,
  Flame,
  ShieldCheck,
  Sparkles,
  MapPin,
  Sliders,
  Swords,
  BarChart3,
} from 'lucide-react';
import { ActiveTab, DashboardSnapshot, ExplorerFilter, Product } from '@/types/dashboard';

interface HeroOverviewProps {
  data: DashboardSnapshot;
  onNavigate: (tab: ActiveTab) => void;
  onQuickExplore: (partial: Partial<ExplorerFilter>) => void;
  onSelectProduct: (product: Product) => void;
}

function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 900;
    const stepTime = 20;
    const steps = Math.max(1, Math.floor(duration / stepTime));
    const inc = value / steps;
    const timer = setInterval(() => {
      start += inc;
      if (start >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('id-ID')}
      {suffix}
    </span>
  );
}

const formatRp = (val: number) => `Rp${val.toLocaleString('id-ID')}`;

const QUICK_CHIPS: { label: string; filter: Partial<ExplorerFilter> }[] = [
  { label: '🔥 Kelas Terlaris (>250)', filter: { tier: 'Tinggi' } },
  { label: '✅ Official Store', filter: { onlyOfficial: true } },
  { label: '🧪 Salicylic Acid / BHA', filter: { ingredient: 'Salicylic Acid / BHA' } },
  { label: '📦 Paket Bundle Hemat', filter: { onlyBundle: true } },
  { label: '💰 Harga < Rp40.000', filter: { maxPrice: 40000 } },
  { label: '🛡️ Brand Kahf', filter: { brand: 'Kahf' } },
];

export function HeroOverview({
  data,
  onNavigate,
  onQuickExplore,
  onSelectProduct,
}: HeroOverviewProps) {
  const [searchInput, setSearchInput] = useState('');
  const { overview, models, products } = data;
  const topProducts = products.slice(0, 6);
  const bestAcc = Math.max(models.random_forest.accuracy, models.svm.accuracy) * 100;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickExplore({ query: searchInput.trim() });
  };

  return (
    <div className="space-y-10">
      {/* HERO BANNER WITH FACE WASH STUDIO IMAGE */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative overflow-hidden rounded-3xl border border-slate-500/35 dark:border-white/15 shadow-2xl"
      >
        {/* Background Image matching Face Wash Pria Lazada */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.02] transition-transform duration-700"
          style={{ backgroundImage: "url('/assets/hero_facewash.jpg')" }}
        />
        {/* Balanced dark-slate gradient overlay so text is crystal clear while bottles stay visible */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-900/80 to-slate-900/45 dark:from-slate-950/95 dark:via-slate-900/85 dark:to-slate-950/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/30" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 lg:p-12">
          <div className="lg:col-span-8 space-y-5 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-slate-950/60 backdrop-blur-md px-4 py-1.5 text-xs sm:text-sm font-medium text-cyan-300"
            >
              <Sparkles className="h-4 w-4 text-orange-400" />
              <span>Platform Eksplorasi Face Wash Pria Lazada &amp; Transparansi Harga</span>
            </motion.div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              Analisis Pasar &amp; Komparasi{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-orange-400 bg-clip-text text-transparent">
                Random Forest vs SVM
              </span>
            </h1>

            <p className="text-slate-200 text-sm sm:text-base max-w-2xl leading-relaxed">
              Eksplorasi <strong className="text-white">{overview.total_products.toLocaleString('id-ID')} produk face wash pria</strong>{' '}
              nyata di Lazada Indonesia. Bandingkan transparansi harga, performa merek, kandungan aktif, hingga simulasi prediksi kelarisan berbasis Machine Learning.
            </p>

            {/* Interactive Search Bar */}
            <form onSubmit={handleSearchSubmit} className="max-w-2xl pt-1">
              <div className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/20 shadow-2xl focus-within:border-cyan-400/70 transition-colors">
                <div className="flex items-center gap-3 flex-1 px-3 py-2">
                  <Search className="h-5 w-5 text-cyan-400 shrink-0" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Cari produk, brand (Kahf, Garnier, Scora), atau kandungan..."
                    className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary-glow px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shrink-0"
                >
                  <span>Jelajahi</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Quick Filter Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-300 font-medium mr-1">Filter Cepat:</span>
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => onQuickExplore(chip.filter)}
                  className="rounded-full bg-slate-950/65 hover:bg-cyan-500/25 backdrop-blur-md border border-white/15 hover:border-cyan-300/50 px-3.5 py-1.5 text-xs font-medium text-slate-100 hover:text-cyan-200 transition-all hover:-translate-y-0.5"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Floating Mini Insight Card over Banner Image */}
          <div className="hidden lg:flex lg:col-span-4 justify-end">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 }}
              className="w-full max-w-xs rounded-2xl bg-slate-950/75 backdrop-blur-xl border border-white/15 p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                  Ringkasan Riset ML
                </span>
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="space-y-3">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <span className="text-[11px] text-slate-400 block">Algoritma Unggul</span>
                  <span className="text-base font-extrabold text-white flex items-center gap-1.5 mt-0.5">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    {models.winner_name}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <span className="text-[11px] text-slate-400 block">RF Akurasi</span>
                    <span className="text-base font-bold text-orange-400">
                      {(models.random_forest.accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <span className="text-[11px] text-slate-400 block">SVM Akurasi</span>
                    <span className="text-base font-bold text-cyan-400">
                      {(models.svm.accuracy * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onNavigate('duel')}
                className="w-full rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 py-2.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Lihat Arena Duel RF vs SVM</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* KPI STAT CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Produk Terindeks',
            value: overview.total_products,
            sub: `${overview.unique_brands} Brand &bull; ${overview.unique_locations} Lokasi`,
            icon: Package,
            accent:
              'from-sky-500/20 to-blue-500/10 text-sky-700 dark:text-cyan-400 border-sky-500/30 dark:border-cyan-400/25',
          },
          {
            label: 'Total Unit Terjual',
            value: overview.total_sold,
            sub: `Kelas Tinggi: ${(overview.class_distribution['Tinggi'] || 0).toLocaleString('id-ID')} produk`,
            icon: TrendingUp,
            accent:
              'from-emerald-500/20 to-teal-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 dark:border-emerald-400/25',
          },
          {
            label: 'Median Harga Pasar',
            value: overview.median_price,
            prefix: 'Rp',
            sub: `Rata-rata ${formatRp(overview.avg_price)}`,
            icon: BadgePercent,
            accent:
              'from-orange-500/20 to-amber-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30 dark:border-orange-400/25',
          },
          {
            label: `Model Unggul: ${models.winner_name}`,
            value: Number(bestAcc.toFixed(1)),
            suffix: '%',
            isFloat: true,
            sub: `F1-Macro ${(models.random_forest.f1_macro * 100).toFixed(1)}% vs SVM ${(models.svm.f1_macro * 100).toFixed(1)}%`,
            icon: Trophy,
            accent:
              'from-violet-500/20 to-indigo-500/10 text-violet-700 dark:text-violet-400 border-violet-500/30 dark:border-violet-400/25',
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + idx * 0.07 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {stat.label}
                  </p>
                  <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {stat.isFloat ? (
                      <span>{bestAcc.toFixed(2)}%</span>
                    ) : (
                      <AnimatedNumber
                        value={stat.value}
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                      />
                    )}
                  </div>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br border ${stat.accent} shrink-0`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p
                className="mt-3 text-xs text-slate-600 dark:text-slate-400"
                dangerouslySetInnerHTML={{ __html: stat.sub }}
              />
            </motion.div>
          );
        })}
      </section>

      {/* FEATURED BEST-SELLERS SHOWCASE */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 mb-1">
              <Flame className="h-3.5 w-3.5" />
              <span>Produk Pilihan Terlaris</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Top Face Wash Pria di Lazada Indonesia
            </h2>
          </div>
          <button
            onClick={() => onNavigate('eksplorasi')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-900 dark:text-cyan-400 dark:hover:text-cyan-300 transition-colors"
          >
            <span>Lihat Semua {overview.total_products.toLocaleString('id-ID')} Produk</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topProducts.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + idx * 0.05 }}
              onClick={() => onSelectProduct(product)}
              className="glass-card rounded-2xl p-5 cursor-pointer flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600/15 dark:bg-cyan-500/15 border border-sky-600/30 dark:border-cyan-400/25 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:text-cyan-300">
                    {product.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/15 dark:bg-emerald-500/15 border border-emerald-600/30 dark:border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    <Flame className="h-3 w-3" />
                    {product.sold.toLocaleString('id-ID')} terjual
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-cyan-300 transition-colors">
                  {product.name}
                </h3>

                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-slate-300/80 dark:bg-slate-800/90 border border-slate-400/40 dark:border-white/10 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                    {product.ingredient}
                  </span>
                  <span className="rounded-md bg-slate-300/80 dark:bg-slate-800/90 border border-slate-400/40 dark:border-white/10 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300">
                    {product.skin}
                  </span>
                  {product.official && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600/15 dark:bg-indigo-500/20 border border-indigo-600/30 dark:border-indigo-400/30 px-2 py-0.5 text-[11px] text-indigo-800 dark:text-indigo-300">
                      <ShieldCheck className="h-3 w-3" /> Official
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-400/35 dark:border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 block">
                    Harga Listing
                  </span>
                  <span className="text-lg font-extrabold text-orange-700 dark:text-orange-400">
                    {formatRp(product.price)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                    <MapPin className="h-3 w-3 text-sky-700 dark:text-cyan-400" />
                    {product.region}
                  </span>
                  <span className="block text-[11px] text-sky-700 dark:text-cyan-400 font-semibold mt-0.5 group-hover:translate-x-0.5 transition-transform">
                    Detail &amp; Transparansi &rarr;
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* QUICK MODULE BENTO */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            tab: 'analitik' as ActiveTab,
            title: 'Analitik Pasar & Brand Battle',
            desc: 'Bandingkan performa dua merek secara head-to-head, distribusi harga, kandungan aktif, dan wilayah penjual.',
            icon: BarChart3,
            color:
              'text-sky-700 dark:text-cyan-400 bg-sky-500/15 border-sky-500/30 dark:border-cyan-400/25',
          },
          {
            tab: 'duel' as ActiveTab,
            title: 'Arena Duel RF vs SVM',
            desc: 'Evaluasi mendalam akurasi, F1-Macro, ROC-AUC, Confusion Matrix, dan Feature Importance kedua algoritma.',
            icon: Swords,
            color:
              'text-orange-700 dark:text-orange-400 bg-orange-500/15 border-orange-500/30 dark:border-orange-400/25',
          },
          {
            tab: 'simulasi' as ActiveTab,
            title: 'Simulasi Prediksi & What-If',
            desc: 'Atur harga, merek, volume, dan kandungan aktif untuk memprediksi kelas kelarisan produk secara real-time.',
            icon: Sliders,
            color:
              'text-violet-700 dark:text-violet-400 bg-violet-500/15 border-violet-500/30 dark:border-violet-400/25',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.tab}
              onClick={() => onNavigate(card.tab)}
              className="glass-card rounded-2xl p-6 text-left flex flex-col justify-between gap-4 group"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-cyan-300 transition-colors">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-cyan-400">
                <span>Buka Modul</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
