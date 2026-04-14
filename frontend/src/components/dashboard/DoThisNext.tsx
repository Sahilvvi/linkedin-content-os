"use client";

import { motion } from "framer-motion";
import { Target, Loader2, Sparkles, Clock, Copy, Check, ArrowRight, Zap } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface NextPostSuggestion {
  hook: string;
  content_idea: string;
  structure: string;
  reasoning: string;
  best_time_to_post: string;
}

interface DoThisNextProps {
  nextPost: NextPostSuggestion | null;
  nextPostLoading: boolean;
  onGetSuggestion: () => void;
  error: string;
}

export default function DoThisNext({ nextPost, nextPostLoading, onGetSuggestion, error }: DoThisNextProps) {
  const [copiedHook, setCopiedHook] = useState(false);

  const copyHook = () => {
    if (nextPost) {
      navigator.clipboard.writeText(nextPost.hook);
      setCopiedHook(true);
      setTimeout(() => setCopiedHook(false), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-emerald-800 to-teal-900 bg-clip-text text-transparent">
            Do This Next
          </h1>
          <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Your single best next post, powered by AI</p>
        </div>
        <Button
          onClick={onGetSuggestion}
          disabled={nextPostLoading}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl px-6 shadow-lg shadow-emerald-200"
        >
          {nextPostLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Target className="w-4 h-4 mr-2" />}
          Get Suggestion
        </Button>
      </motion.div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
          {error}
        </motion.div>
      )}

      {nextPostLoading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-xl shadow-emerald-200">
              <Target className="w-10 h-10 text-white" />
            </div>
          </motion.div>
          <p className="text-gray-500 mt-6 text-lg">Crafting your perfect next post...</p>
        </div>
      ) : !nextPost ? (
        <AnimatedCard className="p-12 text-center">
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mb-6">
              <Target className="w-10 h-10 text-emerald-500" />
            </div>
          </motion.div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No suggestion yet</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Run an analysis first, then get your AI-powered next post recommendation
          </p>
          <Button onClick={onGetSuggestion} className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl px-8">
            <Sparkles className="w-4 h-4 mr-2" />
            Get Suggestion
          </Button>
        </AnimatedCard>
      ) : (
        <div className="space-y-6">
          {/* Main Suggestion Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="rounded-2xl overflow-hidden shadow-xl border border-emerald-100">
              {/* Gradient Header */}
              <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-5 sm:p-8 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdi0ySDEweiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNhKSIvPjwvc3ZnPg==')] opacity-50" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-semibold tracking-wider uppercase opacity-90">Your Next Post</span>
                  </div>
                  <h2 className="text-xl font-bold leading-relaxed">{nextPost.content_idea}</h2>
                </div>
              </div>

              <div className="bg-white p-5 sm:p-8 space-y-6 sm:space-y-8">
                {/* Opening Hook */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500" />
                      Opening Hook (Copy & Paste)
                    </h4>
                    <button
                      onClick={copyHook}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-xs font-medium text-gray-600 transition-colors border border-gray-200"
                    >
                      {copiedHook ? <><Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                    </button>
                  </div>
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-5">
                    <p className="text-lg font-semibold text-gray-800 italic leading-relaxed">
                      &ldquo;{nextPost.hook}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Post Structure */}
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-blue-500" />
                    Post Structure
                  </h4>
                  <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{nextPost.structure}</p>
                  </div>
                </div>

                {/* Why This Will Work */}
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-500" />
                    Why This Will Work
                  </h4>
                  <div className="bg-purple-50/50 rounded-xl p-5 border border-purple-100">
                    <p className="text-sm text-gray-700 leading-relaxed">{nextPost.reasoning}</p>
                  </div>
                </div>

                {/* Best Time */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl px-4 sm:px-5 py-3 sm:py-4 border border-blue-100">
                  <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-600 uppercase">Best Time to Post</p>
                    <p className="text-sm font-medium text-gray-800">{nextPost.best_time_to_post}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
