import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Komparasi RF vs SVM - Face Wash Pria Lazada',
  description: 'Dashboard interaktif perbandingan algoritma Random Forest dan SVM untuk klasifikasi tingkat kelarisan produk face wash pria di Lazada',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen selection:bg-lazada-orange selection:text-white">
        {children}
      </body>
    </html>
  );
}