export default function Explainability() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Explainability (SHAP)</h1>
        <p className="text-gray-600 dark:text-gray-400">Feature importance dan interpretasi model</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Feature Importance</h3>
          <div className="h-[300px] bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">Feature Importance Chart</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">SHAP Summary</h3>
          <div className="h-[300px] bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400">SHAP Plot</div>
        </div>
      </div>
    </div>
  );
}