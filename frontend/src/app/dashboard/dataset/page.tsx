export default function DatasetExplorer() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Dataset Explorer</h1>
        <p className="text-gray-600 dark:text-gray-400">Jelajahi dataset face wash pria dari Lazada</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white">Data Tabel</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-white/10">
                <th className="p-3 text-sm font-medium text-gray-600 dark:text-gray-300">Produk</th>
                <th className="p-3 text-sm font-medium text-gray-600 dark:text-gray-300">Merek</th>
                <th className="p-3 text-sm font-medium text-gray-600 dark:text-gray-300">Harga</th>
                <th className="p-3 text-sm font-medium text-gray-600 dark:text-gray-300">Rating</th>
                <th className="p-3 text-sm font-medium text-gray-600 dark:text-gray-300">Terjual</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-white/5">
                <td className="p-3 text-gray-900 dark:text-white">Face Wash Pria A</td>
                <td className="p-3 text-gray-600 dark:text-gray-400">Merek X</td>
                <td className="p-3 text-gray-900 dark:text-white">Rp 45.000</td>
                <td className="p-3 text-gray-900 dark:text-white">4.5</td>
                <td className="p-3 text-gray-600 dark:text-gray-400">1,2 rb</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}