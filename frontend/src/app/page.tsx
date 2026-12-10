'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';
import { ActiveTab, DashboardSnapshot, ExplorerFilter, Product } from '@/types/dashboard';
import { Navbar } from '@/components/platform/Navbar';
import { HeroOverview } from '@/components/platform/HeroOverview';
import { ProductExplorer } from '@/components/platform/ProductExplorer';
import { MarketAnalytics } from '@/components/platform/MarketAnalytics';
import { ModelDuel } from '@/components/platform/ModelDuel';
import { PredictionSimulator } from '@/components/platform/PredictionSimulator';
import { ProductModal } from '@/components/platform/ProductModal';
import { AiAssistantDrawer } from '@/components/platform/AiAssistantDrawer';

const DEFAULT_FILTER: ExplorerFilter = {
  query: '',
  brand: 'Semua',
  ingredient: 'Semua',
  skin: 'Semua',
  region: 'Semua',
  tier: 'Semua',
  maxPrice: 500000,
  onlyOfficial: false,
  onlyBundle: false,
  sortBy: 'sold_desc',
};

export default function FaceWashPlatformPage() {
  const [data, setData] = useState<DashboardSnapshot | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [filter, setFilter] = useState<ExplorerFilter>(DEFAULT_FILTER);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [seedProduct, setSeedProduct] = useState<Product | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Sync theme with <html> class & localStorage (default: Gray mode / isDark = false)
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('facewash-theme') : null;
    if (saved === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('facewash-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('facewash-theme', 'gray');
      }
      return next;
    });
  };

  useEffect(() => {
    fetch('/data/snapshot.json')
      .then((res) => res.json())
      .then((json: DashboardSnapshot) => setData(json))
      .catch((err) => console.error('Gagal memuat snapshot:', err));

    fetch('http://localhost:8000/health')
      .then((res) => {
        if (res.ok) setBackendOnline(true);
      })
      .catch(() => setBackendOnline(false));
  }, []);

  const handleQuickExplore = (partial: Partial<ExplorerFilter>) => {
    setFilter({ ...DEFAULT_FILTER, ...partial });
    setActiveTab('eksplorasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulateProduct = (product: Product) => {
    setSeedProduct(product);
    setActiveTab('simulasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#CBD5E1] text-slate-900 dark:bg-[#090E1A] dark:text-slate-100 overflow-x-clip transition-colors duration-300">
      {/* Animated Ambient Background — Cool Slate Gray (default) & Deep Midnight (Dark Mode) */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        {isDark ? (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(14,165,233,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(99,102,241,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(249,115,22,0.10),_transparent_50%)]" />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_#C5CFD9_0%,_#CFD8E3_50%,_#C2CCD8_100%)]" />
        )}
        <div className="absolute inset-0 grid-overlay opacity-70" />
        <div className="absolute top-24 left-[10%] h-80 w-80 rounded-full bg-sky-500/15 dark:bg-cyan-500/15 blur-[110px] animate-blob" />
        <div className="absolute bottom-20 right-[12%] h-96 w-96 rounded-full bg-indigo-500/12 dark:bg-indigo-600/15 blur-[120px] animate-blob-delayed" />
      </div>

      {/* Floating Glass Navbar with Dark Mode Toggle */}
      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        totalProducts={data?.overview.total_products ?? 4080}
        backendOnline={backendOnline}
        onOpenChat={() => setChatOpen(true)}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8 min-h-[78vh]">
        {!data ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-600 flex items-center justify-center animate-bounce shadow-lg">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 animate-pulse">
              Memuat 4.080 data produk Lazada &amp; hasil komparasi ML...
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'beranda' && (
                <HeroOverview
                  data={data}
                  onNavigate={setActiveTab}
                  onQuickExplore={handleQuickExplore}
                  onSelectProduct={setSelectedProduct}
                />
              )}

              {activeTab === 'eksplorasi' && (
                <ProductExplorer
                  data={data}
                  filter={filter}
                  onFilterChange={setFilter}
                  onResetFilter={() => setFilter(DEFAULT_FILTER)}
                  onSelectProduct={setSelectedProduct}
                />
              )}

              {activeTab === 'analitik' && <MarketAnalytics data={data} isDark={isDark} />}

              {activeTab === 'duel' && <ModelDuel data={data} isDark={isDark} />}

              {activeTab === 'simulasi' && (
                <PredictionSimulator data={data} seedProduct={seedProduct} />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-400/45 dark:border-white/10 bg-slate-300/75 dark:bg-slate-950/60 backdrop-blur-md transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-700 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-600 dark:bg-cyan-400" />
            <span className="font-bold text-slate-900 dark:text-slate-200">FaceWashPulse</span>
            <span>&mdash; Platform Eksplorasi Pasar &amp; Komparasi RF vs SVM</span>
          </div>
          <p>Data Mining &bull; Klasifikasi Kelarisan Face Wash Pria Lazada Indonesia</p>
        </div>
      </footer>

      {/* Floating Quick AI Button */}
      {!chatOpen && data && (
        <motion.button
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 z-30 btn-primary-glow h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-sky-600/30"
          aria-label="Buka Asisten AI"
        >
          <Bot className="h-6 w-6" />
        </motion.button>
      )}

      {/* Product Detail Transparency Modal */}
      {data && (
        <ProductModal
          product={selectedProduct}
          medianPrice={data.overview.median_price}
          onClose={() => setSelectedProduct(null)}
          onSimulateProduct={handleSimulateProduct}
        />
      )}

      {/* AI Research Assistant Drawer */}
      {data && (
        <AiAssistantDrawer
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          data={data}
          backendOnline={backendOnline}
        />
      )}
    </div>
  );
}
