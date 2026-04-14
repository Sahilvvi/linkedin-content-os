"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  hover?: boolean;
  glass?: boolean;
}

export function AnimatedCard({ children, className = "", delay = 0, hover = true, glass = false }: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={hover ? { y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" } : undefined}
      className={`rounded-2xl border transition-all duration-300 ${
        glass
          ? "bg-white/70 backdrop-blur-xl border-white/20 shadow-lg"
          : "bg-white border-gray-100 shadow-sm hover:shadow-xl"
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  trendUp?: boolean;
  gradient: string;
  delay?: number;
}

export function StatsCard({ title, value, icon, trend, trendUp, gradient, delay = 0 }: StatsCardProps) {
  return (
    <AnimatedCard delay={delay} className="overflow-hidden">
      <div className="p-4 sm:p-6 relative">
        <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 ${gradient}`} />
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${gradient} text-white shadow-lg`}>
            {icon}
          </div>
          {trend && (
            <span className={`text-xs font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full ${
              trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
            }`}>
              {trendUp ? "+" : ""}{trend}
            </span>
          )}
        </div>
        <p className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
        <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">{title}</p>
      </div>
    </AnimatedCard>
  );
}

interface FlipCardProps {
  front: ReactNode;
  back: ReactNode;
  className?: string;
  delay?: number;
}

export function FlipCard({ front, back, className = "", delay = 0 }: FlipCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      className={`group perspective-1000 ${className}`}
    >
      <div className="relative w-full h-full transition-transform duration-700 transform-style-3d group-hover:rotate-y-180">
        <div className="absolute inset-0 backface-hidden rounded-2xl bg-white border border-gray-100 shadow-sm p-6">
          {front}
        </div>
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg p-6">
          {back}
        </div>
      </div>
    </motion.div>
  );
}
