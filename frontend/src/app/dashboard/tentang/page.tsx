export default function Tentang() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Tentang & Keterbatasan</h1>
        <p className="text-gray-600 dark:text-gray-400">Informasi proyek dan batasan studi</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Tentang Proyek</h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
            Dashboard ini merupakan bagian dari penelitian skripsi yang membandingkan algoritma
            Random Forest dan Support Vector Machine untuk klasifikasi tingkat kelarisan produk
            face wash pria di e-commerce Lazada.
          </p>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mt-3">
            Semua teks dalam Bahasa Indonesia. Dilengkapi dengan chatbot AI, simulasi prediksi,
            dan explainability melalui SHAP.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Keterbatasan</h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300 list-disc list-inside">
            <li>Data terbatas pada produk face wash pria di Lazada</li>
            <li>Klasifikasi kelarisan bersifat subjektif berdasarkan ulasan pelanggan</li>
            <li>Hasil prediksi bergantung pada kualitas data input</li>
            <li>Model memerlukan pelatihan ulang berkala</li>
          </ul>
        </div>
      </div>
    </div>
  );
}