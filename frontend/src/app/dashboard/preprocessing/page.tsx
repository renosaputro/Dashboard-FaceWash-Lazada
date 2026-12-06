export default function Preprocessing() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Preprocessing Studio</h1>
        <p className="text-gray-600 dark:text-gray-400">Visualisasi langkah preprocessing data</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Langkah Preprocessing</h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Penghapusan duplikasi</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Penanganan missing value</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Deteksi outlier (IQR)</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Encoding kategorikal</li>
            <li className="flex items-center gap-2"><span className="text-green-400">✓</span> StandardScaler (SVM)</li>
          </ul>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Log Preprocessing</h3>
          <div className="h-64 bg-gray-50 dark:bg-gray-900 rounded-xl p-4 font-mono text-xs overflow-y-auto">
            <div className="text-lazada-blue">[INFO] Memuat data dari Excel...</div>
            <div className="text-lazada-blue">[INFO] Parsing harga: Rp 45.000 → 45000</div>
            <div className="text-lazada-orange">[INFO] Parsing terjual: 1,2rb → 1200</div>
            <div className="text-gray-500">[INFO] Menghapus duplikasi: 5 baris</div>
            <div className="text-gray-500">[INFO] Encoding fitur kategorikal</div>
          </div>
        </div>
      </div>
    </div>
  );
}