'use client';

import { useState } from 'react';

export default function WhatIfSimulator() {
  const [harga, setHarga] = useState(50000);
  const [rating, setRating] = useState(4.0);
  const [terjual, setTerjual] = useState(100);

  const getKelas = () => {
    if (rating >= 4.5 && terjual > 500) return 'Tinggi';
    if (rating >= 3.5 && terjual > 100) return 'Sedang';
    return 'Rendah';
  };

  const getColor = (kelas: string) => {
    if (kelas === 'Tinggi') return 'bg-green-100 text-green-600 border-green-200';
    if (kelas === 'Sedang') return 'bg-yellow-100 text-yellow-600 border-yellow-200';
    return 'bg-blue-100 text-blue-600 border-blue-200';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">What-If Simulator</h1>
        <p className="text-gray-600 dark:text-gray-400">Ubah parameter dengan slider untuk melihat prediksi real-time</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="font-medium text-gray-900 dark:text-white">Harga Produk</label>
                <span className="text-lazada-blue font-semibold">Rp {harga.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="200000"
                step="1000"
                value={harga}
                onChange={e => setHarga(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-lazada-blue"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="font-medium text-gray-900 dark:text-white">Rating</label>
                <span className="text-lazada-blue font-semibold">{rating.toFixed(1)} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="0.1"
                value={rating}
                onChange={e => setRating(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-lazada-blue"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="font-medium text-gray-900 dark:text-white">Terjual</label>
                <span className="text-lazada-blue font-semibold">{terjual.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2000"
                step="10"
                value={terjual}
                onChange={e => setTerjual(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-lazada-blue"
              />
            </div>
          </div>

          <div className="text-center py-10">
            <div className={`inline-block px-6 py-3 rounded-xl font-bold text-lg border-2 ${getColor(getKelas())} shadow-lg`}>
              {getKelas()}
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-300">Tingkat kelarisan produk yang diprediksi</p>
          </div>
        </div>
      </div>
    </div>
  );
}