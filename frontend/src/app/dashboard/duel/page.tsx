'use client';

import { useEffect, useState } from 'react';

export default function DuelPage() {
  const [comparison, setComparison] = useState<any>(null);

  useEffect(() => {
    fetch('http://localhost:8000/metrics/compare')
      .then(res => res.json())
      .then(data => setComparison(data))
      .catch(() => {});
  }, []);

  if (!comparison) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-400">
        <p>Memuat data perbandingan model...</p>
      </div>
    );
  }

  const rf = comparison.random_forest || {};
  const svm = comparison.svm || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Duel RF vs SVM</h1>
        <p className="text-gray-600 dark:text-gray-400">Perbandingan performa kedua algoritma secara detail</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-lazada-orange"></span> Random Forest
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">Akurasi</div>
              <div className="text-lg font-bold">{rf.accuracy?.toFixed(4) ?? '-'}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">F1 Macro</div>
              <div className="text-lg font-bold">{rf.f1_macro?.toFixed(4) ?? '-'}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">Presisi</div>
              <div className="text-lg font-bold">{rf.precision_macro?.toFixed(4) ?? '-'}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">Recall</div>
              <div className="text-lg font-bold">{rf.recall_macro?.toFixed(4) ?? '-'}</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-lazada-blue"></span> Support Vector Machine
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">Akurasi</div>
              <div className="text-lg font-bold">{svm.accuracy?.toFixed(4) ?? '-'}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">F1 Macro</div>
              <div className="text-lg font-bold">{svm.f1_macro?.toFixed(4) ?? '-'}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">Presisi</div>
              <div className="text-lg font-bold">{svm.precision_macro?.toFixed(4) ?? '-'}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-500 uppercase">Recall</div>
              <div className="text-lg font-bold">{svm.recall_macro?.toFixed(4) ?? '-'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">Kesimpulan Otomatis</h3>
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
          <p className="text-gray-900 dark:text-white">
            Berdasarkan hasil evaluasi, model <strong className="text-lazada-blue">{comparison.winner_name}</strong> 
            adalah pemenang duel ini dengan performa terbaik dalam klasifikasi tingkat kelarisan produk face wash pria.
          </p>
        </div>
      </div>
    </div>
  );
}