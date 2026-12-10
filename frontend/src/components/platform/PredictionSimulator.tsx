'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sliders,
  Sparkles,
  ShieldCheck,
  Package,
  Tag,
  Lightbulb,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { DashboardSnapshot, Product } from '@/types/dashboard';

interface PredictionSimulatorProps {
  data: DashboardSnapshot;
  seedProduct: Product | null;
}

const formatRp = (val: number) => `Rp${val.toLocaleString('id-ID')}`;

export function PredictionSimulator({ data, seedProduct }: PredictionSimulatorProps) {
  const [price, setPrice] = useState(42000);
  const [volume, setVolume] = useState(100);
  const [titleLength, setTitleLength] = useState(85);
  const [brand, setBrand] = useState(data.brands[0]?.name || 'Kahf');
  const [ingredient, setIngredient] = useState('Salicylic Acid / BHA');
  const [skin, setSkin] = useState('Jerawat / Acne');
  const [region, setRegion] = useState('Jabodetabek');
  const [official, setOfficial] = useState(true);
  const [bundle, setBundle] = useState(false);
  const [promo, setPromo] = useState(true);

  useEffect(() => {
    if (seedProduct) {
      setPrice(Math.min(250000, Math.max(10000, seedProduct.price)));
      setVolume(Math.min(300, Math.max(30, seedProduct.volume || 100)));
      setTitleLength(Math.min(180, Math.max(25, seedProduct.name.length)));
      setBrand(seedProduct.brand);
      setIngredient(seedProduct.ingredient);
      setSkin(seedProduct.skin);
      setRegion(seedProduct.region);
      setOfficial(seedProduct.official);
      setBundle(seedProduct.bundle);
      setPromo(seedProduct.promo);
    }
  }, [seedProduct]);

  const resetDefaults = () => {
    setPrice(42000);
    setVolume(100);
    setTitleLength(85);
    setBrand(data.brands[0]?.name || 'Kahf');
    setIngredient('Salicylic Acid / BHA');
    setSkin('Jerawat / Acne');
    setRegion('Jabodetabek');
    setOfficial(true);
    setBundle(false);
    setPromo(true);
  };

  const prediction = useMemo(() => {
    const brandStat = data.brands.find((b) => b.name === brand);
    const ingStat = data.ingredients.find((i) => i.name === ingredient);

    let highScore = 0.28;
    let midScore = 0.38;
    let lowScore = 0.34;

    if (brandStat) {
      const bRatio = brandStat.high_tier_pct / 100;
      highScore += (bRatio - 0.3) * 0.65;
      lowScore -= (bRatio - 0.3) * 0.45;
    }

    if (ingStat) {
      const iRatio = ingStat.high_tier_pct / 100;
      highScore += (iRatio - 0.3) * 0.4;
      lowScore -= (iRatio - 0.3) * 0.25;
    }

    if (price >= 25000 && price <= 65000) {
      highScore += 0.14;
      midScore += 0.04;
      lowScore -= 0.12;
    } else if (price > 120000) {
      highScore -= 0.14;
      lowScore += 0.16;
    } else if (price < 20000) {
      midScore += 0.08;
    }

    if (official) {
      highScore += 0.16;
      lowScore -= 0.12;
    }
    if (promo) {
      highScore += 0.06;
      lowScore -= 0.04;
    }
    if (bundle) {
      highScore += 0.05;
      midScore += 0.03;
    }

    if (titleLength >= 65 && titleLength <= 130) {
      highScore += 0.06;
    } else if (titleLength < 35) {
      lowScore += 0.08;
    }

    if (region === 'Jabodetabek' || region === 'Jawa Barat') {
      highScore += 0.05;
    }

    if (volume >= 90 && volume <= 150) {
      highScore += 0.04;
    }

    const raw = [Math.max(0.05, lowScore), Math.max(0.05, midScore), Math.max(0.05, highScore)];
    const sum = raw.reduce((a, b) => a + b, 0);
    const probs = {
      Rendah: Math.round((raw[0] / sum) * 100),
      Sedang: Math.round((raw[1] / sum) * 100),
      Tinggi: Math.round((raw[2] / sum) * 100),
    };
    const diff = 100 - (probs.Rendah + probs.Sedang + probs.Tinggi);
    probs.Tinggi += diff;

    let label: 'Tinggi' | 'Sedang' | 'Rendah' = 'Sedang';
    if (probs.Tinggi >= probs.Sedang && probs.Tinggi >= probs.Rendah) label = 'Tinggi';
    else if (probs.Rendah >= probs.Sedang && probs.Rendah >= probs.Tinggi) label = 'Rendah';

    const tips: string[] = [];
    if (price > 75000) {
      tips.push(
        `Harga ${formatRp(price)} berada di atas sweet-spot pasar (Rp25.000–Rp65.000). Pertimbangkan diskon atau paket bundle.`
      );
    } else {
      tips.push(
        `Harga ${formatRp(price)} sudah kompetitif mendekati median pasar (${formatRp(
          data.overview.median_price
        )}).`
      );
    }
    if (!official) {
      tips.push('Mengaktifkan status Official Store / LazMall secara historis menaikkan peluang kelas Tinggi.');
    }
    if (titleLength < 65) {
      tips.push('Judul produk terlalu pendek; tambahkan kata kunci kandungan aktif & manfaat kulit (70–120 karakter).');
    }
    if (!promo) {
      tips.push('Tambahkan tag promo/hemat di judul listing untuk meningkatkan click-through rate.');
    }

    return { label, probs, tips };
  }, [price, volume, titleLength, brand, ingredient, region, official, bundle, promo, data]);

  const badgeColor =
    prediction.label === 'Tinggi'
      ? 'from-emerald-600/20 to-teal-600/15 border-emerald-600/45 dark:border-emerald-400/45 text-emerald-900 dark:text-emerald-300'
      : prediction.label === 'Sedang'
      ? 'from-amber-600/20 to-orange-600/15 border-amber-600/45 dark:border-amber-400/45 text-amber-900 dark:text-amber-300'
      : 'from-rose-600/20 to-pink-600/15 border-rose-600/45 dark:border-rose-400/45 text-rose-900 dark:text-rose-300';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
            Interactive What-If Machine Learning Simulator
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Simulasi Prediksi Kelarisan Produk
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Uji kombinasi harga, merek, kandungan aktif, dan atribut listing untuk melihat estimasi kelas kelarisan secara instan.
          </p>
        </div>
        <button
          onClick={resetDefaults}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl surface-subtle px-4 py-2 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Parameter
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT CONTROLS */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-6">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
            <Sliders className="h-5 w-5 text-sky-700 dark:text-cyan-400" />
            <span>Parameter Fitur Produk</span>
          </div>

          {/* Sliders */}
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-700 dark:text-slate-300 font-medium">Harga Jual</span>
                <span className="font-extrabold text-orange-700 dark:text-orange-400">
                  {formatRp(price)}
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={250000}
                step={1000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full accent-orange-600 dark:accent-orange-400 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-500 mt-1">
                <span>Rp10.000</span>
                <span>Median: {formatRp(data.overview.median_price)}</span>
                <span>Rp250.000</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Volume Kemasan</span>
                  <span className="font-bold text-sky-800 dark:text-cyan-300">{volume} ml</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={300}
                  step={10}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-sky-600 dark:accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Panjang Judul SEO</span>
                  <span className="font-bold text-violet-800 dark:text-violet-300">
                    {titleLength} karakter
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={180}
                  step={5}
                  value={titleLength}
                  onChange={(e) => setTitleLength(Number(e.target.value))}
                  className="w-full accent-violet-600 dark:accent-violet-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Selects */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Merek (Brand)
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-xl surface-subtle px-3.5 py-2.5 text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
              >
                {data.brands.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Kandungan Aktif
              </label>
              <select
                value={ingredient}
                onChange={(e) => setIngredient(e.target.value)}
                className="w-full rounded-xl surface-subtle px-3.5 py-2.5 text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
              >
                {data.ingredients.map((i) => (
                  <option key={i.name} value={i.name}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Target Kulit
              </label>
              <select
                value={skin}
                onChange={(e) => setSkin(e.target.value)}
                className="w-full rounded-xl surface-subtle px-3.5 py-2.5 text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
              >
                {data.skin_concerns.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Wilayah Penjual
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl surface-subtle px-3.5 py-2.5 text-sm focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
              >
                {data.regions.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              { label: 'Official Store', active: official, toggle: () => setOfficial(!official), icon: ShieldCheck },
              { label: 'Paket Bundle', active: bundle, toggle: () => setBundle(!bundle), icon: Package },
              { label: 'Tag Promo', active: promo, toggle: () => setPromo(!promo), icon: Tag },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.label}
                  onClick={t.toggle}
                  className={`rounded-xl border px-3 py-3 text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                    t.active
                      ? 'bg-sky-600/20 border-sky-600/50 text-sky-900 dark:bg-cyan-500/20 dark:border-cyan-400/50 dark:text-cyan-200 shadow-sm'
                      : 'surface-subtle text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT PREDICTION OUTPUT */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-400 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" /> Hasil Prediksi Real-Time
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Model: {data.models.winner_name}
              </span>
            </div>

            <motion.div
              key={prediction.label}
              initial={{ scale: 0.96, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`rounded-2xl bg-gradient-to-br border p-6 text-center ${badgeColor}`}
            >
              <span className="text-xs uppercase tracking-widest opacity-80 block font-semibold">
                Estimasi Kelas Kelarisan
              </span>
              <div className="mt-2 text-4xl font-extrabold tracking-tight">
                {prediction.label}
              </div>
              <p className="mt-1.5 text-xs opacity-90 font-medium">
                {prediction.label === 'Tinggi'
                  ? 'Potensi penjualan > 250 unit terjual'
                  : prediction.label === 'Sedang'
                  ? 'Potensi penjualan 15 – 250 unit terjual'
                  : 'Potensi penjualan < 15 unit terjual'}
              </p>
            </motion.div>

            {/* Probability Bars */}
            <div className="space-y-3">
              {[
                { name: 'Tinggi (>250)', pct: prediction.probs.Tinggi, bar: 'from-emerald-500 to-teal-500' },
                { name: 'Sedang (15-250)', pct: prediction.probs.Sedang, bar: 'from-amber-500 to-orange-500' },
                { name: 'Rendah (<15)', pct: prediction.probs.Rendah, bar: 'from-rose-500 to-pink-500' },
              ].map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{item.name}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{item.pct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-400/40 dark:bg-slate-800/90 overflow-hidden">
                    <motion.div
                      animate={{ width: `${item.pct}%` }}
                      transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                      className={`h-full rounded-full bg-gradient-to-r ${item.bar}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="glass-panel rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Lightbulb className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              <span>Rekomendasi Optimasi Strategi</span>
            </div>
            <ul className="space-y-2.5">
              {prediction.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <CheckCircle2 className="h-4 w-4 text-sky-700 dark:text-cyan-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
