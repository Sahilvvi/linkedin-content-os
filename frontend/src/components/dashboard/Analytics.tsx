"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { BarChart3, TrendingUp, Loader2, RefreshCw, Sparkles, Target, Zap, ThumbsUp, MessageSquare, Share2, Award } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";
import { Button } from "@/components/ui/button";

interface Post {
  id: string;
  content: string;
  likes: number;
  comments: number;
  shares: number;
  postDate: string | null;
  createdAt: string;
}

interface AnalysisResult {
  winning_patterns: string[];
  losing_patterns: string[];
  top_performing_posts: string[];
  hook_styles: string[];
  content_types: { type: string; performance: string }[];
  recommendations: string[];
  engagement_summary: {
    avg_likes: number;
    avg_comments: number;
    total_posts: number;
  };
}

interface AnalyticsProps {
  posts: Post[];
  analysis: AnalysisResult | null;
  analysisLoading: boolean;
  onAnalyze: () => void;
  error: string;
}

const COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#06B6D4"];

export default function Analytics({ posts, analysis, analysisLoading, onAnalyze, error }: AnalyticsProps) {
  const [selectedMetric, setSelectedMetric] = useState<"all" | "likes" | "comments" | "shares">("all");

  const postData = posts.slice(0, 10).map((p, i) => ({
    name: `Post ${i + 1}`,
    likes: p.likes,
    comments: p.comments,
    shares: p.shares,
    total: p.likes + p.comments + p.shares,
  })).reverse();

  const radarData = analysis ? [
    { subject: "Hook Quality", A: 85 },
    { subject: "Engagement", A: analysis.engagement_summary.avg_likes > 200 ? 90 : 60 },
    { subject: "Consistency", A: posts.length > 5 ? 80 : 40 },
    { subject: "Shareability", A: 70 },
    { subject: "Comment Rate", A: analysis.engagement_summary.avg_comments > 50 ? 85 : 55 },
    { subject: "Virality", A: 65 },
  ] : [];

  const perfMap: Record<string, string> = { high: "#10B981", medium: "#F59E0B", low: "#EF4444" };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent">
            My Analytics
          </h1>
          <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Deep dive into your LinkedIn content performance</p>
        </div>
        <Button
          onClick={onAnalyze}
          disabled={analysisLoading || posts.length === 0}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl px-6 py-3 shadow-lg shadow-blue-200"
        >
          {analysisLoading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          {analysis ? "Re-analyze" : "Run Analysis"}
        </Button>
      </motion.div>

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
          {error}
        </motion.div>
      )}

      {analysisLoading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-200">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-500 mt-6 text-lg"
          >
            Analyzing your content...
          </motion.p>
        </div>
      ) : !analysis ? (
        <AnimatedCard className="p-12 text-center">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center mb-6">
              <BarChart3 className="w-10 h-10 text-blue-500" />
            </div>
          </motion.div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No analysis yet</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Add posts and run an analysis to see AI-powered insights about your content strategy
          </p>
          <Button
            onClick={onAnalyze}
            disabled={posts.length === 0}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl px-8"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Run Analysis
          </Button>
        </AnimatedCard>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
            <AnimatedCard delay={0.1} className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
                  <ThumbsUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-900">{Math.round(analysis.engagement_summary.avg_likes)}</p>
                  <p className="text-sm text-blue-600">Avg Likes / Post</p>
                </div>
              </div>
            </AnimatedCard>
            <AnimatedCard delay={0.2} className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-900">{Math.round(analysis.engagement_summary.avg_comments)}</p>
                  <p className="text-sm text-purple-600">Avg Comments / Post</p>
                </div>
              </div>
            </AnimatedCard>
            <AnimatedCard delay={0.3} className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                  <Share2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-900">{analysis.engagement_summary.total_posts}</p>
                  <p className="text-sm text-emerald-600">Posts Analyzed</p>
                </div>
              </div>
            </AnimatedCard>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Performance Chart */}
            <AnimatedCard delay={0.3} className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">Post Performance</h3>
                <div className="flex gap-1 bg-gray-100 rounded-lg p-1 self-start sm:self-auto">
                  {(["all", "likes", "comments", "shares"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setSelectedMetric(m)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                        selectedMetric === m ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={postData} barCategoryGap="15%">
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                  <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", border: "none", borderRadius: "12px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }} />
                  {(selectedMetric === "all" || selectedMetric === "likes") && (
                    <Bar dataKey="likes" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  )}
                  {(selectedMetric === "all" || selectedMetric === "comments") && (
                    <Bar dataKey="comments" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                  )}
                  {(selectedMetric === "all" || selectedMetric === "shares") && (
                    <Bar dataKey="shares" fill="#10B981" radius={[6, 6, 0, 0]} />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </AnimatedCard>

            {/* Content Score Radar */}
            <AnimatedCard delay={0.4} className="p-4 sm:p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Content Score</h3>
              <p className="text-sm text-gray-500 mb-4">Your strengths across key metrics</p>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#6B7280" }} />
                  <Radar name="Score" dataKey="A" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </AnimatedCard>
          </div>

          {/* Insights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Winning Patterns */}
            <AnimatedCard delay={0.5} className="p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-emerald-800">Winning Patterns</h3>
              </div>
              <ul className="space-y-3">
                {analysis.winning_patterns.map((p, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-gray-700">{p}</span>
                  </motion.li>
                ))}
              </ul>
            </AnimatedCard>

            {/* Areas to Improve */}
            <AnimatedCard delay={0.5} className="p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
                  <Target className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-red-800">Areas to Improve</h3>
              </div>
              <ul className="space-y-3">
                {analysis.losing_patterns.map((p, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-gray-700">{p}</span>
                  </motion.li>
                ))}
              </ul>
            </AnimatedCard>

            {/* Hook Styles */}
            <AnimatedCard delay={0.6} className="p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-amber-800">Best Hook Styles</h3>
              </div>
              <ul className="space-y-3">
                {analysis.hook_styles.map((h, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.1 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Zap className="w-3 h-3" />
                    </span>
                    <span className="text-gray-700 italic">{h}</span>
                  </motion.li>
                ))}
              </ul>
            </AnimatedCard>

            {/* Recommendations */}
            <AnimatedCard delay={0.6} className="p-4 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                  <Award className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-blue-800">Recommendations</h3>
              </div>
              <ul className="space-y-3">
                {analysis.recommendations.map((r, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.1 }}
                    className="flex items-start gap-3 text-sm"
                  >
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-gray-700">{r}</span>
                  </motion.li>
                ))}
              </ul>
            </AnimatedCard>
          </div>

          {/* Content Type Performance */}
          {analysis.content_types && analysis.content_types.length > 0 && (
            <AnimatedCard delay={0.7} className="p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Content Type Performance</h3>
              <div className="flex flex-wrap gap-3">
                {analysis.content_types.map((ct, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + i * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    className="px-5 py-3 rounded-xl text-sm font-medium border shadow-sm"
                    style={{
                      backgroundColor: `${perfMap[ct.performance]}15`,
                      borderColor: `${perfMap[ct.performance]}40`,
                      color: perfMap[ct.performance],
                    }}
                  >
                    {ct.type}: <span className="font-bold">{ct.performance}</span>
                  </motion.div>
                ))}
              </div>
            </AnimatedCard>
          )}
        </>
      )}
    </div>
  );
}
