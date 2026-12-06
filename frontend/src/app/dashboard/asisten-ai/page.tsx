import { ChatbotWidget } from '@/components/ui/chatbot-widget';

export default function AsistenAI() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">Asisten AI</h1>
        <p className="text-gray-600 dark:text-gray-400">Tanya seputar penelitian, model, dan hasil analisis</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-white/10 h-[600px] flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-white/10">
          <h3 className="font-semibold text-gray-900 dark:text-white">Chatbot Asisten</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="max-w-[80%] ml-auto bg-lazada-blue text-white px-4 py-2 rounded-xl rounded-tr-none">
            Halo, saya ingin tahu tentang akurasi model.
          </div>
          <div className="max-w-[80%] bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-xl rounded-tl-none">
            Model Random Forest mencapai akurasi X%, sedangkan SVM mencapai Y%.
          </div>
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-white/10">
          <ChatbotWidget />
        </div>
      </div>
    </div>
  );
}