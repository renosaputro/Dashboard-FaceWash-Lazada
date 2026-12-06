export default function ErrorAnalysis() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Error Analysis</h1>
        <p className="text-gray-600 dark:text-gray-400">Analisis prediksi salah dan confusion matrix</p>
      </div>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
        <div className="h-[400px] bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">Confusion Matrix</div>
      </div>
    </div>
  );
}