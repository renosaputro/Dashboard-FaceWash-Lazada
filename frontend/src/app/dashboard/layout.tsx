'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, BarChart3, Search, Brain, Settings, FileText,
  Users, Shield, Play, Bot, FileTypePdf, HelpCircle, Info, ArrowRight,
  Zap, TrendingUp, PieChart, Clock, Folder
} from 'lucide-react';

const navGroups = [
  { label: 'Mulai', items: [
    { name: 'Beranda', href: '/dashboard', icon: LayoutDashboard, key: '1' },
    { name: 'Ringkasan Eksekutif', href: '/dashboard/executive', icon: FileText, key: '2' },
  ]},
  { label: 'Data', items: [
    { name: 'Dataset Explorer', href: '/dashboard/dataset', icon: Search, key: '3' },
    { name: 'EDA', href: '/dashboard/eda', icon: BarChart3, key: '4' },
    { name: 'Pasar Face Wash Pria', href: '/dashboard/pasar', icon: Users, key: '5' },
    { name: 'Brand Battle', href: '/dashboard/brand-battle', icon: Shield, key: '6' },
    { name: 'Kandungan & Jenis Kulit', href: '/dashboard/kandungan', icon: Zap, key: '7' },
    { name: 'Preprocessing Studio', href: '/dashboard/preprocessing', icon: Settings, key: '8' },
  ]},
  { label: 'Model', items: [
    { name: 'Training Lab', href: '/dashboard/training', icon: Play, key: '9' },
    { name: 'Duel RF vs SVM', href: '/dashboard/duel', icon: TrendingUp, key: '10' },
    { name: 'Explainability', href: '/dashboard/explainability', icon: Brain, key: '11' },
    { name: 'Error Analysis', href: '/dashboard/error-analysis', icon: PieChart, key: '12' },
  ]},
  { label: 'Aksi', items: [
    { name: 'Simulasi Prediksi', href: '/dashboard/simulasi', icon: Folder, key: '13' },
    { name: 'What-If Simulator', href: '/dashboard/what-if', icon: Clock, key: '14' },
    { name: 'Rekomendasi Strategi', href: '/dashboard/strategi', icon: HelpCircle, key: '15' },
    { name: 'Asisten AI', href: '/dashboard/asisten-ai', icon: Bot, key: '16' },
  ]},
  { label: 'Referensi', items: [
    { name: 'Metodologi', href: '/dashboard/metodologi', icon: Info, key: '17' },
    { name: 'Glosarium & FAQ', href: '/dashboard/glosarium', icon: FileTypePdf, key: '18' },
    { name: 'Tentang & Keterbatasan', href: '/dashboard/tentang', icon: ArrowRight, key: '19' },
  ]},
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-lazada-dark dark:text-white">
      <motion.aside
        initial={{ width: 0 }}
        animate={{ width: sidebarOpen ? 280 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed z-40 h-full overflow-hidden border-r border-gray-200 bg-white shadow-2xl transition-all duration-300 lg:relative dark:border-white/10 dark:bg-lazada-dark"
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-r from-lazada-blue to-lazada-pink">
              <ArrowRight className="h-4 w-4 text-white" />
            </div>
            <span className="font-poppins text-lg font-bold text-lazada-blue dark:text-white">
              FaceWash<span className="text-lazada-orange">Lazada</span>
            </span>
          </div>
        </div>

        <nav className="h-[calc(100%-9rem)] space-y-2 overflow-y-auto p-4">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-4">
              <h3 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {group.label}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <motion.a
                      key={item.key}
                      href={item.href}
                      whileHover={{ scale: 0.98 }}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-gray-600 transition-all duration-200 dark:text-gray-400 ${
                        isActive
                          ? 'bg-gradient-to-r from-lazada-blue to-lazada-orange text-white shadow-md'
                          : 'hover:bg-gray-100 hover:text-lazada-blue dark:hover:bg-white/10'
                      }`}
                    >
                      <item.icon size={18} />
                      <span className={isActive ? 'font-semibold' : 'font-normal'}>{item.name}</span>
                    </motion.a>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-gray-200 p-4 dark:border-white/10">
          <button
            onClick={() => setSidebarOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-100 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
          >
            Tutup Sidebar
          </button>
        </div>
      </motion.aside>

      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed left-4 top-4 z-50 rounded-lg bg-lazada-blue p-3 text-white shadow-lg"
          aria-label="Buka sidebar"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      )}

      <main className="h-full flex-1 overflow-y-auto p-8 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-7xl"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}