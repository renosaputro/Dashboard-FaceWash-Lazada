'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, AlertCircle } from 'lucide-react';
import { DashboardSnapshot } from '@/types/dashboard';

interface AiAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  data: DashboardSnapshot;
  backendOnline: boolean;
}

interface Message {
  role: 'assistant' | 'user';
  text: string;
  via?: 'gemini' | 'fallback';
}

const QUICK_QUESTIONS = [
  'Model mana yang lebih unggul antara RF dan SVM?',
  'Brand apa yang paling laris di Lazada?',
  'Berapa kisaran harga paling ideal?',
  'Fitur apa yang paling mempengaruhi kelarisan?',
];

export function AiAssistantDrawer({
  open,
  onClose,
  data,
}: AiAssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Halo! Saya Asisten Riset AI (Gemini) untuk FaceWashPulse. Dataset memuat ${data.overview.total_products.toLocaleString(
        'id-ID'
      )} produk Lazada dengan model unggul ${data.models.winner_name}. Silakan tanyakan apa saja seputar data pasar atau perbandingan RF vs SVM!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeEngine, setActiveEngine] = useState<string>('Gemini API');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const contextSummary = useMemo(() => {
    const rf = data.models.random_forest;
    const svm = data.models.svm;
    const topBrands = data.brands
      .filter((b) => b.name !== 'Lainnya')
      .slice(0, 5)
      .map((b) => `${b.name} (${b.total_sold} terjual, median Rp${b.median_price})`)
      .join(', ');
    const topFi = data.models.feature_importance
      .slice(0, 5)
      .map((f) => `${f.feature}: ${(f.importance * 100).toFixed(1)}%`)
      .join(', ');

    return [
      `Total Produk: ${data.overview.total_products}, Total Terjual: ${data.overview.total_sold}.`,
      `Harga Median: Rp${data.overview.median_price}, Rata-rata: Rp${data.overview.avg_price}.`,
      `Distribusi Kelas: Tinggi=${data.overview.class_distribution['Tinggi'] || 0}, Sedang=${data.overview.class_distribution['Sedang'] || 0}, Rendah=${data.overview.class_distribution['Rendah'] || 0}.`,
      `Model Pemenang: ${data.models.winner_name}.`,
      `Random Forest -> Akurasi: ${(rf.accuracy * 100).toFixed(2)}%, F1-Macro: ${(rf.f1_macro * 100).toFixed(2)}%, Presisi: ${(rf.precision_macro * 100).toFixed(2)}%, Recall: ${(rf.recall_macro * 100).toFixed(2)}%, ROC-AUC: ${(rf.roc_auc * 100).toFixed(2)}%, Waktu: ${rf.training_time}s.`,
      `SVM -> Akurasi: ${(svm.accuracy * 100).toFixed(2)}%, F1-Macro: ${(svm.f1_macro * 100).toFixed(2)}%, Presisi: ${(svm.precision_macro * 100).toFixed(2)}%, Recall: ${(svm.recall_macro * 100).toFixed(2)}%, ROC-AUC: ${(svm.roc_auc * 100).toFixed(2)}%, Waktu: ${svm.training_time}s.`,
      `Top 5 Brand: ${topBrands}.`,
      `Top 5 Feature Importance RF: ${topFi}.`,
    ].join('\n');
  }, [data]);

  const buildLocalFallback = (q: string): string => {
    const low = q.toLowerCase();
    const rf = data.models.random_forest;
    const svm = data.models.svm;
    const topBrand = data.brands.find((b) => b.name !== 'Lainnya') || data.brands[0];

    if (low.includes('model') || low.includes('unggul') || low.includes('rf') || low.includes('svm')) {
      return `${data.models.winner_name} unggul dengan Akurasi ${(rf.accuracy * 100).toFixed(2)}% dan F1-Macro ${(rf.f1_macro * 100).toFixed(2)}% dibanding SVM (${(svm.accuracy * 100).toFixed(2)}% / ${(svm.f1_macro * 100).toFixed(2)}%).`;
    }
    if (low.includes('brand') || low.includes('merek') || low.includes('laris')) {
      const top3 = data.brands
        .filter((b) => b.name !== 'Lainnya')
        .slice(0, 3)
        .map((b, i) => `${i + 1}. ${b.name} (${b.total_sold.toLocaleString('id-ID')} terjual)`)
        .join('\n');
      return `Top 3 merek paling laris:\n${top3}`;
    }
    if (low.includes('harga') || low.includes('ideal')) {
      return `Median harga pasar adalah Rp${data.overview.median_price.toLocaleString('id-ID')} dengan sweet spot penjualan di Rp25.000 – Rp65.000.`;
    }
    return `Dataset berisi ${data.overview.total_products.toLocaleString('id-ID')} produk dengan brand terkuat ${topBrand?.name} dan model terbaik ${data.models.winner_name}.`;
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const historyPayload = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    setStatusNotice(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          contextSummary,
        }),
      });
      const json = await res.json();

      if (res.ok && json.response) {
        setActiveEngine(`Gemini (${json.model || 'Flash'})`);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: json.response, via: 'gemini' },
        ]);
        setLoading(false);
        return;
      }

      setStatusNotice(
        json.error ||
          'Gemini API tidak merespons. Periksa kembali GEMINI_API_KEY di backend/.env atau frontend/.env.local.'
      );
    } catch {
      setStatusNotice('Koneksi ke /api/chat gagal. Menggunakan jawaban ringkas lokal.');
    }

    setMessages((prev) => [
      ...prev,
      { role: 'assistant', text: buildLocalFallback(trimmed), via: 'fallback' },
    ]);
    setLoading(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 dark:bg-slate-950/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-md h-full glass-panel border-l border-slate-500/35 dark:border-cyan-400/20 flex flex-col"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-400/40 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-indigo-600 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                    Asisten Riset AI <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Powered by {activeEngine}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-xl p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Optional API status notice */}
            {statusNotice && (
              <div className="mx-4 mt-3 rounded-xl bg-amber-500/15 border border-amber-500/35 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{statusNotice}</span>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white'
                        : 'surface-subtle'
                    }`}
                  >
                    {m.role === 'assistant'
                      ? m.text.replace(/^\s*\*\s+/gm, '• ').replace(/\*/g, '')
                      : m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs text-sky-700 dark:text-cyan-300 animate-pulse">
                  Gemini sedang berpikir...
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="px-5 pb-3 flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="rounded-full surface-subtle hover:border-sky-600 dark:hover:border-cyan-400/40 px-3 py-1 text-[11px] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-4 border-t border-slate-400/40 dark:border-white/10 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanyakan ke Gemini AI tentang data atau RF vs SVM..."
                className="flex-1 rounded-xl surface-subtle px-3.5 py-2.5 text-sm placeholder-slate-500 dark:placeholder-slate-400 focus:border-sky-600 dark:focus:border-cyan-400/60 focus:outline-none"
              />
              <button
                type="submit"
                className="btn-primary-glow rounded-xl px-4 py-2.5 text-white flex items-center justify-center"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
