import Link from 'next/link';

export default function DashboardHome() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-poppins font-bold text-3xl text-gray-900 dark:text-white mb-2">Selamat Datang</h1>
        <p className="text-gray-600 dark:text-gray-400">Dashboard Komparasi Random Forest vs SVM untuk Klasifikasi Face Wash Pria</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Link href="/dashboard/training" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 hover:shadow-xl transition-all group">
          <div className="w-14 h-14 bg-lazada-blue/10 text-lazada-blue rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Training Lab</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Latih model RF dan SVM dengan hyperparameter kustom</p>
        </Link>

        <Link href="/dashboard/duel" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 hover:shadow-xl transition-all group">
          <div className="w-14 h-14 bg-lazada-orange/10 text-lazada-orange rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Duel RF vs SVM</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Bandingkan metrik kedua algoritma secara detail</p>
        </Link>

        <Link href="/dashboard/asisten-ai" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 hover:shadow-xl transition-all group">
          <div className="w-14 h-14 bg-lazada-pink/10 text-lazada-pink rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Asisten AI</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Tanya seputar penelitian dan hasil model</p>
        </Link>
      </div>
    </div>
  );
}