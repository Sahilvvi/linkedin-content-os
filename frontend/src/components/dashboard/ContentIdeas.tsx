"use client";

import { motion } from "framer-motion";
import { Lightbulb, Loader2, Sparkles, ArrowRight, Copy, Check } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface ContentIdea {
  title: string;
  hook: string;
  outline: string;
  content_type: string;
  estimated_engagement: string;
}

interface ContentIdeasProps {
  ideas: ContentIdea[];
  ideasLoading: boolean;
  onGenerate: () => void;
  error: string;
}

const typeColors: Record<string, { bg: string; text: string; border: string }> = {
  story: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  listicle: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  opinion: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  "how-to": { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "case-study": { bg: "bg-pink-50", text: "text-pink-700", border: "border-pink-200" },
  personal: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  "data-driven": { bg: "bg-cyan-50", text: "text-cyan-700", border: "border-cyan-200" },
};

export default function ContentIdeas({ ideas, ideasLoading, onGenerate, error }: ContentIdeasProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const copyHook = (hook: string, idx: number) => {
    navigator.clipboard.writeText(hook);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-amber-800 to-orange-900 bg-clip-text text-transparent">
            Content Ideas
          </h1>
          <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">AI-generated content ideas based on your analysis</p>
        </div>
        <Button
          onClick={onGenerate}
          disabled={ideasLoading}
          className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl px-6 shadow-lg shadow-amber-200"
        >
          {ideasLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate Ideas
        </Button>
      </motion.div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
          {error}
        </motion.div>
      )}

      {ideasLoading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-xl shadow-amber-200">
              <Lightbulb className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <p className="text-gray-500 mt-6 text-lg">Generating brilliant content ideas...</p>
        </div>
      ) : ideas.length === 0 ? (
        <AnimatedCard className="p-12 text-center">
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center mb-6">
              <Lightbulb className="w-10 h-10 text-amber-500" />
            </div>
          </motion.div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No ideas generated yet</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Run an analysis first, then generate content ideas tailored to your audience
          </p>
          <Button onClick={onGenerate} className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl px-8">
            <Lightbulb className="w-4 h-4 mr-2" />
            Generate Ideas
          </Button>
        </AnimatedCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ideas.map((idea, i) => {
            const colors = typeColors[idea.content_type] || typeColors.story;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}
                className="rounded-2xl bg-white border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
              >
                {/* Card Header with gradient */}
                <div className={`px-6 py-4 ${colors.bg} border-b ${colors.border}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      idea.estimated_engagement === "high"
                        ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                        : "bg-amber-100 text-amber-700 border border-amber-200"
                    }`}>
                      {idea.estimated_engagement} engagement
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors.bg} ${colors.text} border ${colors.border}`}>
                      {idea.content_type}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{idea.title}</h3>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Hook</p>
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 relative group">
                      <p className="text-sm font-medium text-gray-800 italic pr-8">
                        &ldquo;{idea.hook}&rdquo;
                      </p>
                      <button
                        onClick={() => copyHook(idea.hook, i)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-white border border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Outline</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{idea.outline}</p>
                  </div>

                  <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-sm font-medium text-gray-700 transition-colors border border-gray-100">
                    Use This Idea <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
