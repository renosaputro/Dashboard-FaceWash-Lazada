export default function Metodologi() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Metodologi Penelitian</h1>
        <p className="text-gray-600 dark:text-gray-400">Pendekatan ilmiah yang digunakan dalam studi perbandingan RF vs SVM</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Random Forest</h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300 list-disc list-inside">
            <li>Ensemble learning dengan banyak pohon keputusan</li>
            <li>Bootstrap aggregating (bagging)</li>
            <li>Random feature selection pada setiap split</li>
            <li>Hyperparameter: n_estimators, max_depth, dll.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Support Vector Machine</h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300 list-disc list-inside">
            <li>Mencari hyperplane optimal untuk pemisahan kelas</li>
            <li>Kernel trick (RBF, linear)</li>
            <li>Margin maksimimum antara kelas</li>
            <li>Hyperparameter: C, kernel, gamma</li>
          </ul>
        </div>

        <div className="col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Evaluasi Model</h3>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <div className="text-lg font-bold text-lazada-blue">Akurasi</div>
              <div className="text-xs text-gray-500">Proporsi prediksi benar</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <div className="text-lg font-bold text-lazada-orange">Presisi</div>
              <div className="text-xs text-gray-500">Ketepatan prediksi positif</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <div className="text-lg font-bold text-lazada-pink">Recall</div>
              <div className="text-xs text-gray-500">Ketepatan menemukan positif</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <div className="text-lg font-bold text-gray-600">F1-Score</div>
              <div className="text-xs text-gray-500">Harmonik presisi & recall</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}