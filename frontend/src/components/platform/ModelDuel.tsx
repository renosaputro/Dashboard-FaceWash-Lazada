'use client';

import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import { Trophy, Cpu, Clock, Layers, CheckCircle2, Sparkles } from 'lucide-react';
import { DashboardSnapshot, ModelMetrics } from '@/types/dashboard';

interface ModelDuelProps {
  data: DashboardSnapshot;
  isDark: boolean;
}

function ConfusionMatrixCard({
  title,
  accent,
  labels,
  matrix,
}: {
  title: string;
  accent: string;
  labels: string[];
  matrix: number[][];
}) {
  const maxVal = Math.max(1, ...matrix.flat());

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${accent}`} />
          Confusion Matrix — {title}
        </h3>
        <span className="text-[11px] text-slate-600 dark:text-slate-400">
          Baris: Aktual &bull; Kolom: Prediksi
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-center border-separate border-spacing-1.5">
          <thead>
            <tr>
              <th className="p-2 text-[11px] text-slate-600 dark:text-slate-400">Aktual \ Pred</th>
              {labels.map((l) => (
                <th key={l} className="p-2 text-xs font-bold text-sky-800 dark:text-cyan-300">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, rIdx) => (
              <tr key={rIdx}>
                <td className="p-2 text-xs font-bold text-slate-700 dark:text-slate-300 text-left">
                  {labels[rIdx] || rIdx}
                </td>
                {row.map((val, cIdx) => {
                  const intensity = Math.max(0.28, val / maxVal);
                  const isDiag = rIdx === cIdx;
                  const bg = isDiag
                    ? `rgba(5, 150, 105, ${Math.min(0.88, intensity + 0.15)})`
                    : `rgba(225, 29, 72, ${Math.min(0.75, intensity)})`;
                  return (
                    <td
                      key={cIdx}
                      style={{ backgroundColor: bg }}
                      className="rounded-xl py-4 px-3 font-bold text-white text-sm border border-white/15"
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ModelScoreCard({
  metrics,
  isWinner,
  accentGradient,
}: {
  metrics: ModelMetrics;
  isWinner: boolean;
  accentGradient: string;
}) {
  const items = [
    { label: 'Akurasi', val: metrics.accuracy * 100 },
    { label: 'F1-Macro', val: metrics.f1_macro * 100 },
    { label: 'Presisi Macro', val: metrics.precision_macro * 100 },
    { label: 'Recall Macro', val: metrics.recall_macro * 100 },
    { label: 'ROC-AUC', val: metrics.roc_auc * 100 },
    { label: 'CV Mean (5-Fold)', val: metrics.cv_mean * 100 },
  ];

  return (
    <div
      className={`glass-panel rounded-3xl p-6 space-y-5 relative overflow-hidden ${
        isWinner ? 'border-emerald-600/50 dark:border-emerald-400/40' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {metrics.model_name}
            </h3>
            {isWinner && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/15 dark:bg-emerald-500/20 border border-emerald-600/40 dark:border-emerald-400/40 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <Trophy className="h-3.5 w-3.5" /> Pemenang
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-sky-700 dark:text-cyan-400" />
            Waktu latih:{' '}
            <strong className="text-slate-900 dark:text-slate-200">{metrics.training_time}s</strong>
          </p>
        </div>
        <div className="text-right">
          <span className="text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 block">
            Akurasi
          </span>
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {(metrics.accuracy * 100).toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-700 dark:text-slate-300 font-medium">{item.label}</span>
              <span className="font-bold text-slate-900 dark:text-white">{item.val.toFixed(2)}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-400/40 dark:bg-slate-800/90 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, item.val)}%` }}
                transition={{ duration: 0.7 }}
                className={`h-full rounded-full bg-gradient-to-r ${accentGradient}`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-slate-400/35 dark:border-white/10">
        <span className="text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-2">
          Hyperparameter Terbaik (GridSearchCV)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(metrics.best_params || {}).map(([k, v]) => (
            <span
              key={k}
              className="rounded-lg surface-subtle px-2.5 py-1 text-[11px]"
            >
              <strong className="text-sky-800 dark:text-cyan-300">{k}</strong>: {String(v)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ModelDuel({ data, isDark }: ModelDuelProps) {
  const { models, overview } = data;
  const rf = models.random_forest;
  const svm = models.svm;

  const axisColor = isDark ? '#CBD5E1' : '#334155';
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(51,65,85,0.16)';
  const tooltipStyle = isDark
    ? {
        backgroundColor: '#0B1328',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        borderRadius: '12px',
        color: '#F1F5F9',
        fontSize: '12px',
      }
    : {
        backgroundColor: '#E2E8F0',
        border: '1px solid rgba(100, 116, 139, 0.45)',
        borderRadius: '12px',
        color: '#0F172A',
        fontSize: '12px',
      };

  const compareChart = [
    { metric: 'Akurasi', RF: +(rf.accuracy * 100).toFixed(2), SVM: +(svm.accuracy * 100).toFixed(2) },
    { metric: 'F1-Macro', RF: +(rf.f1_macro * 100).toFixed(2), SVM: +(svm.f1_macro * 100).toFixed(2) },
    { metric: 'Presisi', RF: +(rf.precision_macro * 100).toFixed(2), SVM: +(svm.precision_macro * 100).toFixed(2) },
    { metric: 'Recall', RF: +(rf.recall_macro * 100).toFixed(2), SVM: +(svm.recall_macro * 100).toFixed(2) },
    { metric: 'ROC-AUC', RF: +(rf.roc_auc * 100).toFixed(2), SVM: +(svm.roc_auc * 100).toFixed(2) },
    { metric: 'CV Score', RF: +(rf.cv_mean * 100).toFixed(2), SVM: +(svm.cv_mean * 100).toFixed(2) },
  ];

  const fiData = models.feature_importance.map((f) => ({
    feature: f.feature.replace(/_/g, ' '),
    importance: +(f.importance * 100).toFixed(2),
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400">
            Machine Learning Evaluation Arena
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Duel Komparasi Random Forest vs SVM
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Evaluasi menggunakan {overview.train_samples.toLocaleString('id-ID')} data latih (SMOTE) &amp;{' '}
            {overview.test_samples.toLocaleString('id-ID')} data uji (Stratified 80/20 + 5-Fold GridSearchCV).
          </p>
        </div>

        <div className="glass-panel rounded-2xl px-5 py-3.5 border border-emerald-600/40 dark:border-emerald-400/35 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider text-emerald-800 dark:text-emerald-300 font-bold">
              Algoritma Terbaik
            </span>
            <p className="text-base font-extrabold text-slate-900 dark:text-white">
              {models.winner_name}
            </p>
          </div>
        </div>
      </div>

      {/* Side-by-side Score Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ModelScoreCard
          metrics={rf}
          isWinner={models.winner === 'random_forest'}
          accentGradient="from-orange-600 to-amber-500"
        />
        <ModelScoreCard
          metrics={svm}
          isWinner={models.winner === 'svm'}
          accentGradient="from-sky-600 to-indigo-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-sky-700 dark:text-cyan-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Perbandingan Metrik Evaluasi (%)
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareChart} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="metric" stroke={axisColor} fontSize={11} />
                <YAxis stroke={axisColor} fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Bar dataKey="RF" name="Random Forest" fill="#EA580C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="SVM" name="SVM" fill={isDark ? '#22D3EE' : '#0284C7'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-700 dark:text-violet-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Radar Performa Multidimensi
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={compareChart}>
                <PolarGrid stroke={gridColor} />
                <PolarAngleAxis dataKey="metric" stroke={axisColor} fontSize={11} />
                <Radar
                  name="Random Forest"
                  dataKey="RF"
                  stroke="#EA580C"
                  fill="#EA580C"
                  fillOpacity={0.32}
                />
                <Radar
                  name="SVM"
                  dataKey="SVM"
                  stroke={isDark ? '#22D3EE' : '#0284C7'}
                  fill={isDark ? '#22D3EE' : '#0284C7'}
                  fillOpacity={0.28}
                />
                <Legend />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Confusion Matrices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ConfusionMatrixCard
          title="Random Forest"
          accent="bg-orange-500"
          labels={models.class_labels}
          matrix={rf.confusion_matrix}
        />
        <ConfusionMatrixCard
          title="Support Vector Machine (SVM)"
          accent="bg-sky-500"
          labels={models.class_labels}
          matrix={svm.confusion_matrix}
        />
      </div>

      {/* Feature Importance */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Feature Importance — Faktor Penentu Kelarisan (Random Forest)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Kontribusi (%) terhadap keputusan klasifikasi
          </span>
        </div>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fiData} layout="vertical" margin={{ left: 30, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis type="number" stroke={axisColor} fontSize={11} unit="%" />
              <YAxis type="category" dataKey="feature" stroke={axisColor} fontSize={12} width={135} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar
                dataKey="importance"
                name="Kontribusi (%)"
                fill={isDark ? '#34D399' : '#059669'}
                radius={[0, 8, 8, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
