'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, Smartphone } from 'lucide-react';
import Link from 'next/link';

const links = [
  { name: 'Kenapa Penting?', href: '#kenapa' },
  { name: 'Duel Algoritma', href: '#duel' },
  { name: 'Alur Penelitian', href: '#timeline' },
  { name: 'Insight', href: '#insight' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 px-6 py-4 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-100 dark:bg-lazada-dark/80' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-r from-lazada-blue to-lazada-pink rounded-xl flex items-center justify-center shadow-lg">
            <ArrowRight className="w-6 h-6 text-white" />
          </div>
          <span className="font-poppins font-bold text-xl text-lazada-blue dark:text-white">FaceWash<span className="text-lazada-orange">Lazada</span></span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          {links.map(link => (
            <Link key={link.name} href={link.href} className="text-gray-600 dark:text-gray-300 hover:text-lazada-blue transition-colors">{link.name}</Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button className="text-gray-600 dark:text-gray-300 hover:text-lazada-blue transition-colors"><Smartphone size={20} /></button>
          <Link href="#dashboard" className="bg-lazada-blue text-white px-5 py-2 rounded-xl font-semibold hover:bg-lazada-orange transition-colors">Mulai Eksplorasi</Link>
        </div>
      </div>
    </nav>
  );
}