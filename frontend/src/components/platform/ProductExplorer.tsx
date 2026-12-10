'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Flame,
  ShieldCheck,
  Package,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Tag,
} from 'lucide-react';
import { DashboardSnapshot, ExplorerFilter, Product } from '@/types/dashboard';

interface ProductExplorerProps {
  data: DashboardSnapshot;
  filter: ExplorerFilter;
  onFilterChange: (next: ExplorerFilter) => void;
  onResetFilter: () => void;
  onSelectProduct: (product: Product) => void;
}

const PAGE_SIZE = 12;
const formatRp = (val: number) => `Rp${val.toLocaleString('id-ID')}`;

export function ProductExplorer({
  data,
  filter,
  onFilterChange,
  onResetFilter,
  onSelectProduct,
}: ProductExplorerProps) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [filter]);

  const filtered = useMemo(() => {
    const q = filter.query.toLowerCase().trim();
    const list = data.products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.ingredient} ${p.skin} ${p.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filter.brand !== 'Semua' && p.brand !== filter.brand) return false;
      if (filter.ingredient !== 'Semua' && p.ingredient !== filter.ingredient) return false;
      if (filter.skin !== 'Semua' && p.skin !== filter.skin) return false;
      if (filter.region !== 'Semua' && p.region !== filter.region) return false;
      if (filter.tier !== 'Semua' && p.tier !== filter.tier) return false;
      if (p.price > filter.maxPrice) return false;
      if (filter.onlyOfficial && !p.official) return false;
      if (filter.onlyBundle && !p.bundle) return false;
      return true;
    });

    if (filter.sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (filter.sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => b.sold - a.sold);
  }, [data.products, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const update = (partial: Partial<ExplorerFilter>) =>
    onFilterChange({ ...filter, ...partial });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
            Katalog Real-Time Lazada
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Eksplorasi Produk &amp; Transparansi Harga
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Menampilkan{' '}
            <strong className="text-sky-800 dark:text-cyan-300">
              {filtered.length.toLocaleString('id-ID')}
            </strong>{' '}
            dari {data.overview.total_products.toLocaleString('id-ID')} produk face wash pria
          </p>
        </div>
        <button
          onClick={onResetFilter}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-slate-400/50 dark:border-white/15 bg-slate-300/80 dark:bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Semua Filter
        </button>
      </div>

      {/* Filter Control Panel */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-6 relative">
            <Search className="h-4 w-4 text-sky-700 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="Cari nama produk, merek, kandungan, atau kota..."
              className="w-full rounded-xl surface-subtle pl-10 pr-4 py-2.5 text-sm placeholder-slate-500 dark:placeholder-slate-400 focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={filter.sortBy}
              onChange={(e) => update({ sortBy: e.target.value as ExplorerFilter['sortBy'] })}
              className="w-full rounded-xl surface-subtle px-3.5 py-2.5 text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
            >
              <option value="sold_desc">Urutkan: Terlaris</option>
              <option value="price_asc">Urutkan: Harga Termurah</option>
              <option value="price_desc">Urutkan: Harga Termahal</option>
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <button
              onClick={() => update({ onlyOfficial: !filter.onlyOfficial })}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                filter.onlyOfficial
                  ? 'bg-indigo-600/20 border-indigo-600/50 text-indigo-900 dark:text-indigo-200'
                  : 'surface-subtle text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Official
            </button>
            <button
              onClick={() => update({ onlyBundle: !filter.onlyBundle })}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                filter.onlyBundle
                  ? 'bg-orange-600/20 border-orange-600/50 text-orange-900 dark:text-orange-200'
                  : 'surface-subtle text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Package className="h-3.5 w-3.5" /> Bundle
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={filter.brand}
            onChange={(e) => update({ brand: e.target.value })}
            className="rounded-xl surface-subtle px-3 py-2 text-xs sm:text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
          >
            <option value="Semua">Semua Brand ({data.brands.length})</option>
            {data.brands.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name} ({b.count})
              </option>
            ))}
          </select>

          <select
            value={filter.ingredient}
            onChange={(e) => update({ ingredient: e.target.value })}
            className="rounded-xl surface-subtle px-3 py-2 text-xs sm:text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
          >
            <option value="Semua">Semua Kandungan</option>
            {data.ingredients.map((i) => (
              <option key={i.name} value={i.name}>
                {i.name} ({i.count})
              </option>
            ))}
          </select>

          <select
            value={filter.skin}
            onChange={(e) => update({ skin: e.target.value })}
            className="rounded-xl surface-subtle px-3 py-2 text-xs sm:text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
          >
            <option value="Semua">Semua Target Kulit</option>
            {data.skin_concerns.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name} ({s.count})
              </option>
            ))}
          </select>

          <select
            value={filter.region}
            onChange={(e) => update({ region: e.target.value })}
            className="rounded-xl surface-subtle px-3 py-2 text-xs sm:text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
          >
            <option value="Semua">Semua Wilayah</option>
            {data.regions.map((r) => (
              <option key={r.name} value={r.name}>
                {r.name} ({r.count})
              </option>
            ))}
          </select>

          <div className="rounded-xl surface-subtle px-3 py-2 flex flex-col justify-center">
            <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <SlidersHorizontal className="h-3 w-3 text-sky-700 dark:text-cyan-400" /> Maks Harga
              </span>
              <span className="font-bold text-orange-700 dark:text-orange-400">
                {formatRp(filter.maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min={15000}
              max={500000}
              step={5000}
              value={Math.min(filter.maxPrice, 500000)}
              onChange={(e) => update({ maxPrice: Number(e.target.value) })}
              className="mt-1 w-full accent-sky-600 dark:accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Tier Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">
            Kelas Kelarisan:
          </span>
          {['Semua', 'Tinggi', 'Sedang', 'Rendah'].map((tier) => {
            const active = filter.tier === tier;
            return (
              <button
                key={tier}
                onClick={() => update({ tier })}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 dark:bg-cyan-500/25 dark:border-cyan-400/50 dark:text-cyan-200 shadow-sm'
                    : 'surface-subtle text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {tier === 'Semua'
                  ? 'Semua Kelas'
                  : tier === 'Tinggi'
                  ? '🔥 Tinggi (>250)'
                  : tier === 'Sedang'
                  ? '⚡ Sedang (15-250)'
                  : '📉 Rendah (<15)'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      {paginated.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            Tidak ada produk yang cocok
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Coba longgarkan filter harga, merek, atau kata kunci pencarian Anda.
          </p>
          <button
            onClick={onResetFilter}
            className="btn-primary-glow rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginated.map((product, idx) => {
            const tierBadge =
              product.tier === 'Tinggi'
                ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border-emerald-600/30 dark:border-emerald-400/30'
                : product.tier === 'Sedang'
                ? 'bg-amber-600/15 text-amber-800 dark:text-amber-300 border-amber-600/30 dark:border-amber-400/30'
                : 'bg-rose-600/15 text-rose-800 dark:text-rose-300 border-rose-600/30 dark:border-rose-400/30';

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                onClick={() => onSelectProduct(product)}
                className="glass-card rounded-2xl p-5 cursor-pointer flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-sky-600/15 dark:bg-cyan-500/15 border border-sky-600/30 dark:border-cyan-400/25 px-2.5 py-0.5 text-xs font-semibold text-sky-800 dark:text-cyan-300">
                      {product.brand}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierBadge}`}>
                      {product.tier}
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
                      {product.volume} ml
                    </span>
                    {product.official && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600/15 dark:bg-indigo-500/20 border border-indigo-600/30 dark:border-indigo-400/30 px-2 py-0.5 text-[11px] text-indigo-800 dark:text-indigo-300">
                        <ShieldCheck className="h-3 w-3" /> Official
                      </span>
                    )}
                    {product.bundle && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-orange-600/15 dark:bg-orange-500/20 border border-orange-600/30 dark:border-orange-400/30 px-2 py-0.5 text-[11px] text-orange-800 dark:text-orange-300">
                        <Tag className="h-3 w-3" /> Bundle
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-400/35 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-extrabold text-orange-700 dark:text-orange-400 block leading-none">
                      {formatRp(product.price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                      <MapPin className="h-3 w-3 text-sky-700 dark:text-cyan-400" />
                      {product.region}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <Flame className="h-3.5 w-3.5" />
                      {product.sold.toLocaleString('id-ID')}
                    </span>
                    <span className="block text-[10px] text-slate-600 dark:text-slate-400">
                      unit terjual
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between glass-panel rounded-2xl px-4 py-3">
          <span className="text-xs text-slate-600 dark:text-slate-400">
            Halaman <strong className="text-slate-900 dark:text-white">{page}</strong> dari{' '}
            <strong className="text-slate-900 dark:text-white">{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl surface-subtle px-3 py-1.5 text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl surface-subtle px-3 py-1.5 text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              Berikutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
