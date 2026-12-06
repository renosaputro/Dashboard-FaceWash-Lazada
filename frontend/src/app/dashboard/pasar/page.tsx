export default function Pasar() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Pasar Face Wash Pria</h1>
        <p className="text-gray-600 dark:text-gray-400">Statistik dan tren pasar face wash pria di Lazada</p>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 text-center">
          <div className="text-3xl font-bold text-lazada-blue">10+</div>
          <div className="text-sm text-gray-500 mt-2">Kategori Produk</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 text-center">
          <div className="text-3xl font-bold text-lazada-orange">500k+</div>
          <div className="text-sm text-gray-500 mt-2">Total Terjual</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 text-center">
          <div className="text-3xl font-bold text-lazada-pink">4.2★</div>
          <div className="text-sm text-gray-500 mt-2">Rating Rata-rata</div>
        </div>
      </div>
    </div>
  );
}