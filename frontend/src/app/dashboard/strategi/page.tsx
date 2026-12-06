export default function StrategiPenjual() {
  const strategiList = [
    {
      judul: 'Fokus pada Rating Tinggi',
      deskripsi: 'Produk dengan rating 4.5+ cenderung diklasifikasikan sebagai tingkat kelarisan Tinggi. Dorong pelanggan untuk memberikan ulasan positif.',
      ikon: '⭐'
    },
    {
      judul: 'Harga Kompetitif',
      deskripsi: 'Analisis rentang harga yang optimal untuk masing-masing kelas kelarisan. Hindari harga yang terlalu tinggi tanpa nilai tambah.',
      ikon: '💰'
    },
    {
      judul: 'Promosi Produk Terlaris',
      deskripsi: 'Produk dengan jumlah terjual tinggi memiliki peluang lebih besar untuk mencapai tingkat kelarisan Tinggi. Berikan diskon strategis.',
      ikon: '📈'
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Rekomendasi Strategi Penjual</h1>
        <p className="text-gray-600 dark:text-gray-400">Insight berbasis hasil model untuk meningkatkan penjualan face wash pria</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {strategiList.map((s, idx) => (
          <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
            <div className="w-12 h-12 rounded-xl bg-lazada-blue/10 text-lazada-blue flex items-center justify-center mb-4 text-2xl">
              {s.ikon}
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{s.judul}</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{s.deskripsi}</p>
          </div>
        ))}
      </div>
    </div>
  );
}