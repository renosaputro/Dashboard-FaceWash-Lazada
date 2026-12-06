export default function Glosarium() {
  const glosariumList = [
    { istilah: 'Random Forest', definisi: 'Algoritma ensemble yang membangun banyak pohon keputusan dan menggabungkan hasilnya.' },
    { istilah: 'SVM', definisi: 'Support Vector Machine, algoritma yang mencari hyperplane optimal untuk memisahkan kelas data.' },
    { istilah: 'Kelarisan', definisi: 'Tingkat kepuasan atau kualitas produk yang dirasakan konsumen (Rendah/Sedang/Tinggi).' },
    { istilah: 'Preprocessing', definisi: 'Proses membersiapkan data mentah sebelum digunakan untuk pelatihan model.' },
    { istilah: 'SMOTE', definisi: 'Teknik oversampling untuk mengatasi data kelas yang tidak seimbang.' },
    { istilah: 'SHAP', definisi: 'SHapley Additive exPlanations untuk menjelaskan kontribusi setiap fitur pada prediksi.' },
    { ististah: 'ROC-AUC', definisi: 'Metrik evaluasi ukuran kemampuan model membedakan antar kelas.' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Glosarium & FAQ</h1>
        <p className="text-gray-600 dark:text-gray-400">Istilah-istilah penting dalam penelitian machine learning</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 overflow-hidden">
        {glosariumList.map((item, idx) => (
          <div key={idx} className="border-b border-gray-100 dark:border-white/5 last:border-0">
            <div className="p-4">
              <h4 className="font-semibold text-gray-900 dark:text-white">{item.istilah}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{item.definisi}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}