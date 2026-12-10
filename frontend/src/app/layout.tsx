import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FaceWash Pulse — Platform Eksplorasi Pasar & Komparasi RF vs SVM',
  description:
    'Platform analitik dinamis untuk eksplorasi 4.080 produk face wash pria Lazada Indonesia, transparansi harga, dan komparasi model Machine Learning Random Forest vs SVM.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="scroll-smooth" suppressHydrationWarning>
      <body className="min-h-screen bg-[#CBD5E1] text-slate-900 dark:bg-[#090E1A] dark:text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-900 dark:selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
