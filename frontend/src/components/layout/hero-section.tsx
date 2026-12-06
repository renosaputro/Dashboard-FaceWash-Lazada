'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Rocket, ShoppingCart, Users, BarChart3, TrendingUp, Bot } from 'lucide-react';

const CARD_DATA = [
	{ title: 'Total Produk', value: '1,247', icon: ShoppingCart, color: 'text-lazada-blue' },
	{ title: 'Merek Terdaftar', value: '32', icon: Users, color: 'text-lazada-orange' },
	{ title: 'Akurasi Random Forest', value: '- %', icon: BarChart3, color: 'text-lazada-orange' },
	{ title: 'Akurasi SVM', value: '- %', icon: TrendingUp, color: 'text-lazada-blue' },
];

const LANDING_IMAGES = [
	{ src: 'https://images.unsplash.com/photo-1620913567325-9c07b3876b2c?w=400&q=80', alt: 'Face wash pria', delay: 0 },
	{ src: 'https://images.unsplash.com/photo-1606589693980-789bb19340b8?w=400&q=80', alt: 'Skincare pria', delay: 0.5 },
	{ src: 'https://images.unsplash.com/photo-1556228578-0d85b5786e98?w=400&q=80', alt: 'Belanja online', delay: 1 },
	{ src: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&q=80', alt: 'AI ML', delay: 1.5 },
	{ src: 'https://images.unsplash.com/photo-1608132377219-799779be94d1?w=400&q=80', alt: 'Produk kecantikan', delay: 2 },
];

interface HeroSectionProps {
	metrics: { rf: string; svm: string };
	onChatbotClick: () => void;
}

export function HeroSection({ metrics, onChatbotClick }: HeroSectionProps) {
	return (
		<section className="relative min-h-[90vh] flex items-center justify-center pt-20 pb-12 px-6">
			<div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
				<div className="space-y-6">
					<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lazada-blue/10 text-lazada-blue font-semibold border border-lazada-blue/20">
						<Rocket size={18} className="animate-spin" />
						Dashboard Machine Learning untuk E-Commerce Lazada
					</div>

					<motion.h1
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8 }}
						className="font-poppins font-bold text-5xl md:text-7xl leading-tight text-gray-900 dark:text-white"
					>
						Komparasi{' '}
						<span className="gradient-text">Random Forest vs SVM</span> untuk Klasifikasi
						<br />
						<span className="gradient-text">Tingkat Kelarisan Produk Face Wash Pria</span>
					</motion.h1>

					<motion.p
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8, delay: 0.2 }}
						className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-lg leading-relaxed"
					>
						Bandingkan performa algoritma Random Forest dan Support Vector Machine (SVM) dalam
						mengklasifikasi tingkat kelarisan produk face wash pria di Lazada. Dilengkapi dengan
						explainability (SHAP), chatbot AI, dan simulasi prediksi real-time.
					</motion.p>

					<div className="flex flex-col sm:flex-row gap-4 pt-4">
						<motion.button
							whileHover={{ scale: 1.05 }}
							className="btn-gradient"
							onClick={() => document.getElementById('dashboard-link')?.scrollIntoView({ behavior: 'smooth' })}
						>
							<ArrowRight size={20} className="mr-2" /> Mulai Eksplorasi
						</motion.button>
						<motion.button whileHover={{ scale: 1.05 }} className="btn-outline" onClick={onChatbotClick}>
							<Bot size={20} className="mr-2" /> Tanya Asisten AI
						</motion.button>
					</div>

					<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
						{CARD_DATA.map((card, idx) => {
							const value = card.title.includes('Akurasi') ? metrics[card.title.includes('Random Forest') ? 'rf' : 'svm'] : card.value;
							return (
								<motion.div
									key={idx}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.3 + idx * 0.1 }}
									className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg p-6"
								>
									<div
										className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
											card.color === 'text-lazada-blue' ? 'bg-lazada-blue/10' : 'bg-lazada-orange/10'
										} ${card.color}`}
									>
										<card.icon size={24} />
									</div>
									<div className="font-poppins font-bold text-2xl text-gray-900 dark:text-white">{value}</div>
									<div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{card.title}</div>
								</motion.div>
							);
						})}
					</div>
				</div>

				<div className="relative h-[500px] w-full">
					{LANDING_IMAGES.map((img, idx) => (
						<motion.img
							key={idx}
							src={img.src}
							alt={img.alt}
							className={`absolute w-64 h-64 rounded-2xl object-cover shadow-2xl border-4 border-white dark:border-gray-800 transition-all duration-300 hover:scale-105 hover:z-20 ${
								idx === 0 ? 'top-0 left-0 rotate-[-5deg]' : ''
							} ${idx === 1 ? 'top-1/4 right-0 rotate-[5deg]' : ''} ${idx === 2 ? 'bottom-1/4 left-0' : ''} ${
								idx === 3 ? 'bottom-0 right-0 rotate-[-3deg]' : ''
							} ${idx === 4 ? 'top-1/3 left-1/4 translate-x-[-50%] rotate-[8deg]' : ''}`}
							style={{ animation: 'float 6s ease-in-out infinite', animationDelay: `${img.delay}s` }}
						/>
					))}
				</div>
			</div>
		</section>
	);
}