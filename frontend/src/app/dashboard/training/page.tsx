'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

export default function TrainingLab() {
  const [isTraining, setIsTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<any>(null);

  const handleTrain = async () => {
    setIsTraining(true);
    setProgress(0);
    
    // Simulate training progress
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 10;
      });
    }, 300);

    try {
      // Preprocess first
      await fetch('http://localhost:8000/preprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      // Train models
      const res = await fetch('http://localhost:8000/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_column: 'kelas_kelarisan',
          test_size: 0.2,
          random_state: 42,
          use_smote: true,
        }),
      });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Training Lab</h1>
        <p className="text-gray-600 dark:text-gray-400">Latih dan bandingkan model Random Forest vs SVM</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Training Controls */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">Konfigurasi Pelatihan</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Column</label>
              <select className="input-field" defaultValue="kelas_kelarisan" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Test Size</label>
              <select className="input-field" defaultValue="0.2">
                <option value="0.2">20% (80:20)</option>
                <option value="0.3">30% (70:30)</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded text-lazada-blue" />
              <label className="text-sm text-gray-700 dark:text-gray-300">Gunakan SMOTE (untuk data tidak seimbang)</label>
            </div>
          </div>

          <div className="mt-8">
            <button
              onClick={handleTrain}
              disabled={isTraining}
              className="w-full btn-gradient disabled:opacity-50 disabled:cursor-not-allowed py-3"
            >
              {isTraining ? 'Sedang Melatih...' : 'Mulai Pelatihan Model'}
            </button>
          </div>

          {isTraining && (
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 dark:text-gray-400">Progress</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-lazada-blue to-lazada-orange h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-4">Hasil Pelatihan</h3>
          
          {!results ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400">
              <svg className="w-12 h-12 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <p>Belum ada model yang dilatih</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-lazada-blue/5 border border-lazada-blue/20">
                <h4 className="text-lazada-blue font-semibold text-sm mb-2">Random Forest</h4>
                <div className="text-2xl font-bold">{results.random_forest?.accuracy?.toFixed(4) ?? '-'}</div>
                <p className="text-xs text-gray-500 mt-1">F1 Macro: {results.random_forest?.f1_macro?.toFixed(4) ?? '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-lazada-orange/5 border border-lazada-orange/20">
                <h4 className="text-lazada-orange font-semibold text-sm mb-2">SVM</h4>
                <div className="text-2xl font-bold">{results.svm?.accuracy?.toFixed(4) ?? '-'}</div>
                <p className="text-xs text-gray-500 mt-1">F1 Macro: {results.svm?.f1_macro?.toFixed(4) ?? '-'}</p>
              </div>
              <div className="col-span-2 p-4 rounded-xl bg-green-50 border border-green-100">
                <h4 className="text-green-700 font-semibold text-sm mb-2">Pemenang</h4>
                <div className="text-lg font-bold">{results.winner_name}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}