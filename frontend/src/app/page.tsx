'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/navbar';
import { HeroSection } from '@/components/layout/hero-section';
import { ChatbotWidget } from '@/components/ui/chatbot-widget';

export default function LandingPage() {
  const [metrics, setMetrics] = useState({ rf: '- %', svm: '- %' });
  const [chatbotOpen, setChatbotOpen] = useState(false);

  useEffect(() => {
    fetch('http://localhost:8000/models/status')
      .then(res => res.json())
      .then(data => {
        if (data.random_forest_trained) {
          fetch('http://localhost:8000/metrics/compare')
            .then(res => res.json())
            .then(comp => {
              setMetrics({
                rf: (comp.random_forest?.accuracy ?? 0) * 100 + ' %',
                svm: (comp.svm?.accuracy ?? 0) * 100 + ' %',
              });
            });
        }
      }).catch(() => {});
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-white dark:bg-lazada-dark transition-colors duration-300">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-lazada-cream via-white to-lazada-gray dark:from-lazada-dark dark:via-gray-900 dark:to-black"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-lazada-blue/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-lazada-orange/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-lazada-pink/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>

      <Navbar />

      <HeroSection metrics={metrics} onChatbotClick={() => setChatbotOpen(true)} />

      <footer className="py-12 px-6 bg-lazada-gray dark:bg-gray-900 border-t border-gray-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-lazada-blue rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
            </div>
            <span className="font-poppins font-bold text-gray-900 dark:text-white">FaceWash Lazada</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">© 2024 Dashboard Komparasi RF vs SVM. Dibuat untuk penelitian skripsi.</p>
          <div className="flex gap-4">
            <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-lazada-blue transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg></a>
            <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-lazada-blue transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.8M7 13L5.8 5m0 0L5 8m0 0a3 3 0 106 0 6 6 0 11-6 6zm0 0a3 3 0 106 0 6 6 0 11-6 6zm0 7a3 3 0 106 0 6 6 0 11-6 6z"/></svg></a>
            <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-lazada-blue transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg></a>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-8 right-8 z-50">
        <button
          onClick={() => setChatbotOpen(!chatbotOpen)}
          className="bg-gradient-to-r from-lazada-blue via-lazada-orange to-lazada-pink text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
        >
          <svg className="w-7 h-7 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
        </button>
        {chatbotOpen && <ChatbotWidget onClose={() => setChatbotOpen(false)} />}
      </div>
    </div>
  );
}