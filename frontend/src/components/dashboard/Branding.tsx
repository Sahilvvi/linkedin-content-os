"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, Hash, Clock, UserCheck, TrendingUp, Sparkles, CheckCircle, ChevronRight, BarChart3 } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const bestTimesData = [
  { day: "Mon", morning: 65, afternoon: 45, evening: 30 },
  { day: "Tue", morning: 85, afternoon: 60, evening: 35 },
  { day: "Wed", morning: 90, afternoon: 55, evening: 40 },
  { day: "Thu", morning: 80, afternoon: 50, evening: 30 },
  { day: "Fri", morning: 55, afternoon: 40, evening: 25 },
  { day: "Sat", morning: 30, afternoon: 20, evening: 15 },
  { day: "Sun", morning: 35, afternoon: 25, evening: 20 },
];

const hashtagCategories = [
  {
    category: "High Reach",
    tags: ["#LinkedIn", "#PersonalBranding", "#CareerGrowth", "#Networking", "#Leadership"],
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
  },
  {
    category: "Engagement Boosters",
    tags: ["#OpenToWork", "#Hiring", "#TechCommunity", "#StartupLife", "#Innovation"],
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50",
    textColor: "text-purple-700",
  },
  {
    category: "Niche Specific",
    tags: ["#SaaS", "#AI", "#Marketing", "#Sales", "#ProductManagement"],
    color: "from-emerald-500 to-emerald-600",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-700",
  },
];

const profileChecklist = [
  { item: "Professional headshot (not a selfie)", done: false },
  { item: "Headline uses keywords + value prop (not just job title)", done: false },
  { item: "Banner image with personal brand or CTA", done: false },
  { item: "About section tells your story (not a resume)", done: false },
  { item: "Featured section showcases best content", done: false },
  { item: "Custom LinkedIn URL (no random numbers)", done: false },
  { item: "At least 500+ connections", done: false },
  { item: "Creator mode enabled", done: false },
  { item: "3-5 relevant topics followed", done: false },
  { item: "Experience section includes media/links", done: false },
];

const brandingTips = [
  {
    title: "The 80/20 Content Rule",
    description: "80% value-driven content (tips, insights, stories) and 20% promotional content. This ratio builds trust.",
    icon: BarChart3,
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    title: "Engagement Before Posting",
    description: "Spend 15 minutes engaging with others' posts BEFORE you publish yours. This primes the algorithm.",
    icon: TrendingUp,
    gradient: "from-purple-500 to-violet-600",
  },
  {
    title: "The 5-3-1 Weekly Formula",
    description: "5 comments on others' posts, 3 original posts, 1 deep-dive or carousel per week for optimal growth.",
    icon: Sparkles,
    gradient: "from-amber-500 to-orange-600",
  },
  {
    title: "Hook Writing Formula",
    description: "Use: Number + Emotion + Specificity. Example: 'I lost 3 clients in one week. Here's what I learned.'",
    icon: Award,
    gradient: "from-emerald-500 to-teal-600",
  },
];

export default function Branding() {
  const [checklist, setChecklist] = useState(profileChecklist.map((item) => ({ ...item })));

  const toggleCheck = (index: number) => {
    const updated = [...checklist];
    updated[index].done = !updated[index].done;
    setChecklist(updated);
  };

  const completedCount = checklist.filter((item) => item.done).length;
  const completionPercent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-indigo-800 to-purple-900 bg-clip-text text-transparent">
          LinkedIn Branding
        </h1>
        <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Everything you need to build a powerful LinkedIn presence</p>
      </motion.div>

      {/* Profile Optimization Score */}
      <AnimatedCard delay={0.1} className="p-4 sm:p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Profile Optimization</h3>
              <p className="text-sm text-gray-500">Complete these steps for a stronger profile</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-indigo-600">{completionPercent}%</p>
            <p className="text-xs text-gray-500">{completedCount}/{checklist.length} complete</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/60 rounded-full h-3 mb-6 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionPercent}%` }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
          />
        </div>

        {/* Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {checklist.map((item, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              onClick={() => toggleCheck(i)}
              className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                item.done ? "bg-white/80" : "bg-white/40 hover:bg-white/60"
              }`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                item.done ? "bg-emerald-500 border-emerald-500" : "border-gray-300"
              }`}>
                {item.done && <CheckCircle className="w-4 h-4 text-white" />}
              </div>
              <span className={`text-sm ${item.done ? "text-gray-400 line-through" : "text-gray-700"}`}>
                {item.item}
              </span>
            </motion.button>
          ))}
        </div>
      </AnimatedCard>

      {/* Best Times to Post */}
      <AnimatedCard delay={0.2} className="p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Best Times to Post</h3>
            <p className="text-sm text-gray-500">Optimal posting schedule based on LinkedIn data</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={bestTimesData} barCategoryGap="20%">
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} label={{ value: "Engagement Score", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#9CA3AF" } }} />
            <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", border: "none", borderRadius: "12px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }} />
            <Bar dataKey="morning" name="Morning (8-10 AM)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            <Bar dataKey="afternoon" name="Afternoon (12-2 PM)" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="evening" name="Evening (5-7 PM)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>

        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-6 mt-4">
          <div className="flex items-center gap-2 text-xs text-gray-600"><div className="w-3 h-3 rounded-full bg-amber-500" /> Morning (8-10 AM)</div>
          <div className="flex items-center gap-2 text-xs text-gray-600"><div className="w-3 h-3 rounded-full bg-purple-500" /> Afternoon (12-2 PM)</div>
          <div className="flex items-center gap-2 text-xs text-gray-600"><div className="w-3 h-3 rounded-full bg-blue-500" /> Evening (5-7 PM)</div>
        </div>
      </AnimatedCard>

      {/* Hashtag Strategy */}
      <AnimatedCard delay={0.3} className="p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
            <Hash className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Hashtag Strategy</h3>
            <p className="text-sm text-gray-500">Use 3-5 hashtags per post for optimal reach</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {hashtagCategories.map((cat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className={`${cat.bgColor} rounded-xl p-5 border`}
            >
              <h4 className={`font-semibold ${cat.textColor} mb-3`}>{cat.category}</h4>
              <div className="flex flex-wrap gap-2">
                {cat.tags.map((tag) => (
                  <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium bg-white/80 text-gray-700 border border-gray-200/50">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </AnimatedCard>

      {/* Branding Tips Carousel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {brandingTips.map((tip, i) => (
          <AnimatedCard key={i} delay={0.4 + i * 0.1} className="p-6 group cursor-pointer">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tip.gradient} flex items-center justify-center shadow-lg flex-shrink-0 group-hover:scale-110 transition-transform`}>
                <tip.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  {tip.title}
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">{tip.description}</p>
              </div>
            </div>
          </AnimatedCard>
        ))}
      </div>
    </div>
  );
}
