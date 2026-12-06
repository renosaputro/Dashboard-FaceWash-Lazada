'use client';

import { useState } from 'react';

const defaultFeatures: Record<string, string> = {
  'harga': '50000',
  'rating': '4.0',
  'terjual': '100',
};

export default function SimulasiPrediksi() {
  const [modelChoice, setModelChoice] = useState('random_forest');
  const [features, setFeatures] = useState(defaultFeatures);
  const [prediction, setPrediction] = useState<{ prediction: number; probabilities: number[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_name: modelChoice, features }),
      });
      const data = await res.json();
      setPrediction(data);
    } catch {
      alert('Gagal melakukan prediksi');
    } finally {
      setLoading(false);
    }
  };

  const kelasMap: Record<string, string> = { '0': 'Rendah', '1': 'Sedang', '2': 'Tinggi' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Simulasi Prediksi</h1>
        <p className="text-gray-600 dark:text-gray-400">Masukkan fitur produk untuk prediksi tingkat kelarisan</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Input Fitur Produk</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
              <select
                value={modelChoice}
                onChange={e => setModelChoice(e.target.value)}
                className="input-field"
              >
                <option value="random_forest">Random Forest</option>
                <option value="svm">SVM</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga (Rp)</label>
              <input
                type="number"
                value={features.harga}
                onChange={e => setFeatures({ ...features, harga: e.target.value })}
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={features.rating}
                onChange={e => setFeatures({ ...features, rating: e.target.value })}
                className="input-field"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Terjual</label>
              <input
                type="number"
                value={features.terjual}
                onChange={e => setFeatures({ ...features, terjual: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <button
            onClick={handlePredict}
            disabled={loading}
            className="w-full btn-gradient py-3 disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Prediksi Sekarang'}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Hasil Prediksi</h3>
          
          {!prediction ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400">
              <p>Belum ada prediksi</p>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                prediction.prediction === 2 ? 'bg-green-100 text-green-600' :
                prediction.prediction === 1 ? 'bg-yellow-100 text-yellow-600' :
                'bg-blue-100 text-blue-600'
              }`}>
                <span className="text-2xl font-bold">{kelasMap[prediction.prediction.toString()]}</span>
              </div>
              <p className="text-gray-600 dark:text-gray-300">Model: {modelChoice.replace('_', ' ').toUpperCase()}</p>
              <div className="mt-6 space-y-2">
                {prediction.probabilities.map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-20 text-sm">{kelasMap[i.toString()]}</span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 h-2 rounded-full">
                      <div className={`bg-lazada-blue h-2 rounded-full transition-all duration-500`} style={{ width: `${p * 100}%` }} />
                    </div>
                    <span className="w-10 text-sm text-right">{ (p * 100).toFixed(1) }%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}