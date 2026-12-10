'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { Swords, TrendingUp, MapPin, FlaskConical, BadgePercent } from 'lucide-react';
import { DashboardSnapshot } from '@/types/dashboard';

interface MarketAnalyticsProps {
  data: DashboardSnapshot;
  isDark: boolean;
}

const CHART_COLORS = ['#0284C7', '#4F46E5', '#EA580C', '#059669', '#7C3AED', '#E11D48'];
const formatRp = (val: number) => `Rp${val.toLocaleString('id-ID')}`;

export function MarketAnalytics({ data, isDark }: MarketAnalyticsProps) {
  const namedBrands = data.brands.filter((b) => b.name !== 'Lainnya');
  const [brandA, setBrandA] = useState(namedBrands[0]?.name || 'Kahf');
  const [brandB, setBrandB] = useState(namedBrands[1]?.name || 'Garnier');

  const statA = data.brands.find((b) => b.name === brandA) || namedBrands[0];
  const statB = data.brands.find((b) => b.name === brandB) || namedBrands[1];

  const topBrands = namedBrands.slice(0, 10);
  const topIngredients = data.ingredients
    .filter((i) => i.name !== 'Umum / Tidak Disebutkan')
    .slice(0, 8);

  const axisColor = isDark ? '#CBD5E1' : '#334155';
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(51,65,85,0.16)';
  const tooltipStyle = isDark
    ? {
        backgroundColor: '#0B1328',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        borderRadius: '12px',
        color: '#F1F5F9',
        fontSize: '12px',
      }
    : {
        backgroundColor: '#E2E8F0',
        border: '1px solid rgba(100, 116, 139, 0.45)',
        borderRadius: '12px',
        color: '#0F172A',
        fontSize: '12px',
      };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
          Exploratory Data Analysis &amp; Market Intelligence
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
          Analitik Pasar &amp; Brand Battle
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Visualisasi distribusi harga, kekuatan merek, kandungan aktif, dan sebaran geografis penjual Lazada.
        </p>
      </div>

      {/* BRAND BATTLE HEAD-TO-HEAD */}
      {statA && statB && (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-3xl p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600/15 dark:bg-orange-500/20 border border-orange-600/30 dark:border-orange-400/30 text-orange-700 dark:text-orange-400">
                <Swords className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Brand Battle Head-to-Head
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Pilih dua merek untuk perbandingan langsung
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={brandA}
                onChange={(e) => setBrandA(e.target.value)}
                className="rounded-xl bg-slate-300/80 dark:bg-slate-950/90 border border-sky-600/50 dark:border-cyan-400/40 px-3.5 py-2 text-sm font-semibold text-sky-900 dark:text-cyan-300 focus:outline-none"
              >
                {namedBrands.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
              <span className="text-xs font-extrabold text-orange-700 dark:text-orange-400 px-1">
                VS
              </span>
              <select
                value={brandB}
                onChange={(e) => setBrandB(e.target.value)}
                className="rounded-xl bg-slate-300/80 dark:bg-slate-950/90 border border-orange-600/50 dark:border-orange-400/40 px-3.5 py-2 text-sm font-semibold text-orange-900 dark:text-orange-300 focus:outline-none"
              >
                {namedBrands.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Unit Terjual',
                valA: statA.total_sold,
                valB: statB.total_sold,
                fmt: (v: number) => v.toLocaleString('id-ID'),
              },
              {
                label: 'Jumlah Listing Produk',
                valA: statA.count,
                valB: statB.count,
                fmt: (v: number) => `${v} SKU`,
              },
              {
                label: 'Median Harga',
                valA: statA.median_price,
                valB: statB.median_price,
                fmt: (v: number) => formatRp(v),
              },
              {
                label: 'Rasio Kelas Tinggi',
                valA: statA.high_tier_pct,
                valB: statB.high_tier_pct,
                fmt: (v: number) => `${v}%`,
              },
            ].map((m) => {
              const total = Math.max(1, m.valA + m.valB);
              const pctA = Math.round((m.valA / total) * 100);
              return (
                <div key={m.label} className="rounded-2xl surface-subtle p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {m.label}
                  </p>
                  <div className="flex items-end justify-between text-sm font-bold">
                    <span className="text-sky-800 dark:text-cyan-300">{m.fmt(m.valA)}</span>
                    <span className="text-orange-700 dark:text-orange-300">{m.fmt(m.valB)}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-orange-500/45 overflow-hidden flex">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pctA}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full bg-gradient-to-r from-sky-600 to-indigo-600 dark:from-cyan-400 dark:to-indigo-400"
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-500">
                    <span>{statA.name}</span>
                    <span>{statB.name}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-sky-700 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Top 10 Brand Berdasarkan Total Terjual
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topBrands} layout="vertical" margin={{ left: 16, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={axisColor} fontSize={11} />
                <YAxis type="category" dataKey="name" stroke={axisColor} fontSize={12} width={88} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="total_sold"
                  name="Total Terjual"
                  fill={isDark ? '#22D3EE' : '#0284C7'}
                  radius={[0, 8, 8, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BadgePercent className="h-5 w-5 text-orange-700 dark:text-orange-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Distribusi Harga &amp; Volume Produk
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.price_buckets} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EA580C" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#EA580C" stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="range" stroke={axisColor} fontSize={11} />
                <YAxis stroke={axisColor} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Jumlah Produk"
                  stroke="#EA580C"
                  strokeWidth={2.5}
                  fill="url(#priceGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-violet-700 dark:text-violet-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Performa Kandungan Aktif (Total Terjual)
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topIngredients} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={axisColor} fontSize={11} />
                <YAxis type="category" dataKey="name" stroke={axisColor} fontSize={11} width={118} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="total_sold"
                  name="Total Terjual"
                  fill={isDark ? '#818CF8' : '#4F46E5'}
                  radius={[0, 8, 8, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Sebaran Wilayah Penjual
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.regions}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {data.regions.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2.5">
              {data.regions.map((r, idx) => (
                <div key={r.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <span className="text-slate-800 dark:text-slate-200 font-medium">{r.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-slate-300">
                    {r.count.toLocaleString('id-ID')} SKU
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
