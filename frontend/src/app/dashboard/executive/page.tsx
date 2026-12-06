export default function ExecutiveSummary() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Ringkasan Eksekutif</h1>
        <p className="text-gray-600 dark:text-gray-400">Ringkasan utama hasil penelitian untuk stakeholder</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <div className="text-3xl font-bold text-lazada-blue">1,247</div>
          <div className="text-sm text-gray-500 mt-2">Total Produk</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <div className="text-3xl font-bold text-lazada-orange">32</div>
          <div className="text-sm text-gray-500 mt-2">Merek Terdaftar</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <div className="text-3xl font-bold text-lazada-pink">- %</div>
          <div className="text-sm text-gray-500 mt-2">Akurasi Terbaik</div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">Unduh Laporan PDF</h3>
        <button className="btn-gradient py-3">
          Unduh Laporan Penelitian
        </button>
      </div>
    </div>
  );
}