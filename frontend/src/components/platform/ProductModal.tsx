'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  Package,
  Tag,
  MapPin,
  Flame,
  TrendingDown,
  TrendingUp,
  Sliders,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Product } from '@/types/dashboard';

interface ProductModalProps {
  product: Product | null;
  medianPrice: number;
  onClose: () => void;
  onSimulateProduct: (product: Product) => void;
}

const formatRp = (val: number) => `Rp${val.toLocaleString('id-ID')}`;

export function ProductModal({
  product,
  medianPrice,
  onClose,
  onSimulateProduct,
}: ProductModalProps) {
  if (!product) return null;

  const diffPct = Math.round(((product.price - medianPrice) / medianPrice) * 100);
  const isCheaper = diffPct <= 0;

  const tierStyle =
    product.tier === 'Tinggi'
      ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/35 dark:border-emerald-400/35'
      : product.tier === 'Sedang'
      ? 'bg-amber-600/15 text-amber-800 dark:text-amber-300 border-amber-600/35 dark:border-amber-400/35'
      : 'bg-rose-600/15 text-rose-800 dark:text-rose-300 border-rose-600/35 dark:border-rose-400/35';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/65 dark:bg-slate-950/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 18 }}
          className="relative z-10 w-full max-w-2xl glass-panel rounded-3xl p-6 sm:p-8 border border-slate-500/35 dark:border-cyan-400/25 shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute right-5 top-5 rounded-xl bg-slate-300/80 dark:bg-slate-900/90 border border-slate-400/50 dark:border-white/10 p-2 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Header Badges */}
          <div className="flex flex-wrap items-center gap-2 pr-10">
            <span className="rounded-lg bg-sky-600/15 dark:bg-cyan-500/20 border border-sky-600/30 dark:border-cyan-400/30 px-3 py-1 text-xs font-bold text-sky-800 dark:text-cyan-300">
              {product.brand}
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${tierStyle}`}>
              Kelas Kelarisan: {product.tier}
            </span>
            {product.official && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600/15 dark:bg-indigo-500/20 border border-indigo-600/30 dark:border-indigo-400/30 px-2.5 py-1 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Official Store
              </span>
            )}
          </div>

          <h2 className="mt-4 text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
            {product.name}
          </h2>

          {/* Price Transparency Card */}
          <div className="mt-6 rounded-2xl surface-subtle p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> Transparansi Harga Pasar
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isCheaper
                    ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                    : 'bg-orange-600/15 text-orange-800 dark:text-orange-300'
                }`}
              >
                {isCheaper ? (
                  <TrendingDown className="h-3.5 w-3.5" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5" />
                )}
                {Math.abs(diffPct)}% {isCheaper ? 'lebih hemat' : 'di atas'} median pasar
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-200/80 dark:bg-slate-900/90 p-3 border border-slate-400/35 dark:border-white/5">
                <span className="text-[11px] text-slate-600 dark:text-slate-400 block">Harga Produk</span>
                <span className="text-lg font-extrabold text-orange-700 dark:text-orange-400">
                  {formatRp(product.price)}
                </span>
              </div>
              <div className="rounded-xl bg-slate-200/80 dark:bg-slate-900/90 p-3 border border-slate-400/35 dark:border-white/5">
                <span className="text-[11px] text-slate-600 dark:text-slate-400 block">Median Pasar</span>
                <span className="text-lg font-bold text-slate-800 dark:text-slate-200">
                  {formatRp(medianPrice)}
                </span>
              </div>
              <div className="rounded-xl bg-slate-200/80 dark:bg-slate-900/90 p-3 border border-slate-400/35 dark:border-white/5">
                <span className="text-[11px] text-slate-600 dark:text-slate-400 block">Total Terjual</span>
                <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <Flame className="h-4 w-4" />
                  {product.sold.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* Extracted ML Features */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Kandungan Utama', value: product.ingredient, icon: Sparkles },
              { label: 'Target Kulit', value: product.skin, icon: CheckCircle2 },
              { label: 'Volume Kemasan', value: `${product.volume} ml`, icon: Package },
              { label: 'Wilayah Penjual', value: product.region, icon: MapPin },
              { label: 'Lokasi Asli', value: product.location, icon: MapPin },
              {
                label: 'Atribut Listing',
                value: [
                  product.bundle ? 'Bundle' : 'Single',
                  product.promo ? 'Tag Promo' : 'Reguler',
                ].join(' • '),
                icon: Tag,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl surface-subtle p-3"
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <Icon className="h-3.5 w-3.5 text-sky-700 dark:text-cyan-400" />
                    <span>{item.label}</span>
                  </div>
                  <div
                    className="mt-1 text-sm font-semibold text-slate-900 dark:text-white truncate"
                    title={item.value}
                  >
                    {item.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-end">
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-400/50 dark:border-white/15 bg-slate-300/80 dark:bg-slate-900/80 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-800"
            >
              Tutup
            </button>
            <button
              onClick={() => {
                onSimulateProduct(product);
                onClose();
              }}
              className="btn-primary-glow flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Sliders className="h-4 w-4" />
              <span>Uji di Simulasi What-If</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
