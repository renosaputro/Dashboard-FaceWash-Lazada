'use client';

import { motion } from 'framer-motion';
import {
  Sparkles,
  Compass,
  BarChart3,
  Swords,
  Sliders,
  Bot,
  Menu,
  X,
  Home,
  Sun,
  Moon,
} from 'lucide-react';
import { useState } from 'react';
import { ActiveTab } from '@/types/dashboard';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  totalProducts: number;
  backendOnline: boolean;
  onOpenChat: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'eksplorasi', label: 'Eksplorasi Produk', icon: Compass },
  { id: 'analitik', label: 'Analitik Pasar', icon: BarChart3 },
  { id: 'duel', label: 'Duel RF vs SVM', icon: Swords },
  { id: 'simulasi', label: 'Simulasi Prediksi', icon: Sliders },
];

export function Navbar({
  activeTab,
  onTabChange,
  totalProducts,
  backendOnline,
  onOpenChat,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 pb-2">
      <div className="mx-auto max-w-7xl">
        <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Brand Emblem */}
          <button
            onClick={() => onTabChange('beranda')}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 via-indigo-600 to-orange-500 shadow-lg shadow-sky-600/25 transition-transform duration-300 group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
                  FaceWash<span className="text-sky-700 dark:text-cyan-400">Pulse</span>
                </span>
                <span className="hidden sm:inline-flex items-center rounded-full bg-sky-600/15 dark:bg-cyan-500/15 border border-sky-600/30 dark:border-cyan-400/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-800 dark:text-cyan-300">
                  ML Studio
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 hidden sm:block">
                Eksplorasi Pasar Lazada &bull; RF vs SVM
              </p>
            </div>
          </button>

          {/* Desktop Navigation Pills */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-300/75 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-400/40 dark:border-white/5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-sky-600 via-indigo-600 to-orange-500 dark:from-cyan-500/30 dark:via-indigo-500/30 dark:to-orange-500/25 border border-sky-400/40 dark:border-cyan-400/35 shadow-sm"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 relative z-10 ${
                      isActive ? 'text-white dark:text-cyan-300' : ''
                    }`}
                  />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Status + Theme Toggle + AI Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden xl:flex items-center gap-2 rounded-full bg-slate-300/80 dark:bg-slate-900/90 border border-slate-400/45 dark:border-white/10 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300"
              title={backendOnline ? 'Terhubung ke FastAPI Live Backend' : 'Mode Snapshot Interaktif'}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {totalProducts.toLocaleString('id-ID')}
              </span>
              <span className="text-slate-600 dark:text-slate-400">Produk</span>
            </div>

            {/* Dark Mode Toggle Button (Icon Only) */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={onToggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-400/50 dark:border-white/15 bg-slate-300/80 dark:bg-slate-900/85 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-800 transition-colors"
              title={isDark ? 'Mode Abu-abu' : 'Dark Mode'}
              aria-label="Ganti Tema"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-700" />
              )}
            </motion.button>

            <button
              onClick={onOpenChat}
              className="btn-primary-glow flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg"
            >
              <Bot className="h-4 w-4" />
              <span className="hidden sm:inline">Asisten AI</span>
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-xl border border-slate-400/50 dark:border-white/10 bg-slate-300/80 dark:bg-slate-900/80 p-2 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden mt-2 glass-panel rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-3 gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm'
                      : 'bg-slate-300/75 dark:bg-slate-900/60 text-slate-800 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-sky-700 dark:text-cyan-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </div>
    </header>
  );
}
