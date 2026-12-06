'use client';

import { useState } from 'react';
import { ArrowRight, Bot } from 'lucide-react';

interface ChatbotWidgetProps {
  onClose?: () => void;
}

export function ChatbotWidget({ onClose }: ChatbotWidgetProps = {}) {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ text: string; type: 'user' | 'bot' }[]>([
    { text: 'Halo! Saya asisten AI untuk penelitian RF vs SVM klasifikasi face wash pria. Ada yang bisa saya bantu?', type: 'bot' },
  ]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { text: input, type: 'user' as const };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { text: data.response, type: 'bot' as const }]);
    } catch {
      setMessages(prev => [...prev, { text: 'Maaf, sistem sedang sibuk. Coba lagi nanti.', type: 'bot' as const }]);
    }
  };

  return (
    <div className="relative w-80">
      <button
        onClick={() => setOpen(!open)}
        className="bg-gradient-to-r from-lazada-blue via-lazada-orange to-lazada-pink text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
      >
        <Bot size={24} className="animate-pulse" />
      </button>

      {open && (
        <div className="absolute bottom-18 right-0 w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-4 border border-gray-200 dark:border-white/20 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-poppins font-semibold text-gray-900 dark:text-white">Asisten AI</h3>
            <button onClick={() => { setOpen(false); onClose?.(); }} className="text-gray-400 hover:text-lazada-blue">
              <ArrowRight size={16} className="rotate-90" />
            </button>
          </div>
          <div className="h-48 overflow-y-auto space-y-3 mb-4 text-sm text-gray-600 dark:text-gray-300">
            {messages.map((msg, i) => (
              <div key={i} className={`max-w-[80%] px-3 py-2 rounded-lg ${
                msg.type === 'user'
                  ? 'ml-auto bg-lazada-blue text-white rounded-tl-none'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-tr-none'
              }`}>
                {msg.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Ketik pesan..."
              className="input-field flex-1"
            />
            <button
              onClick={sendMessage}
              className="bg-lazada-blue text-white px-4 py-2 rounded-xl hover:bg-lazada-orange transition-colors"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}