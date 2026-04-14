"use client";

import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, FileText, ThumbsUp, MessageSquare, Share2, Eye, Zap, Target } from "lucide-react";
import { AnimatedCard, StatsCard } from "./AnimatedCard";

interface Post {
  id: string;
  content: string;
  likes: number;
  comments: number;
  shares: number;
  postDate: string | null;
  createdAt: string;
}

interface OverviewProps {
  posts: Post[];
  analysisCount: number;
}

const COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444"];

export default function Overview({ posts, analysisCount }: OverviewProps) {
  const totalLikes = posts.reduce((s, p) => s + p.likes, 0);
  const totalComments = posts.reduce((s, p) => s + p.comments, 0);
  const totalShares = posts.reduce((s, p) => s + p.shares, 0);
  const totalEngagement = totalLikes + totalComments + totalShares;
  const avgEngagement = posts.length ? Math.round(totalEngagement / posts.length) : 0;

  const engagementData = posts.slice(0, 10).map((p, i) => ({
    name: `Post ${i + 1}`,
    likes: p.likes,
    comments: p.comments,
    shares: p.shares,
  })).reverse();

  const trendData = posts.slice(0, 7).map((p, i) => ({
    name: `Day ${i + 1}`,
    engagement: p.likes + p.comments + p.shares,
  })).reverse();

  const pieData = [
    { name: "Likes", value: totalLikes },
    { name: "Comments", value: totalComments },
    { name: "Shares", value: totalShares },
  ];

  const topPost = posts.length > 0
    ? [...posts].sort((a, b) => (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares))[0]
    : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent">
          Dashboard Overview
        </h1>
        <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Your LinkedIn content performance at a glance</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatsCard
          title="Total Posts"
          value={posts.length}
          icon={<FileText className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
          trend={posts.length > 0 ? `${posts.length}` : undefined}
          trendUp={true}
          delay={0}
        />
        <StatsCard
          title="Total Engagement"
          value={totalEngagement.toLocaleString()}
          icon={<TrendingUp className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-purple-500 to-indigo-600"
          trend={avgEngagement > 0 ? `${avgEngagement} avg` : undefined}
          trendUp={true}
          delay={0.1}
        />
        <StatsCard
          title="Avg Likes"
          value={posts.length ? Math.round(totalLikes / posts.length).toLocaleString() : "0"}
          icon={<ThumbsUp className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
          trend="per post"
          trendUp={true}
          delay={0.2}
        />
        <StatsCard
          title="Analyses Run"
          value={analysisCount}
          icon={<Zap className="w-6 h-6" />}
          gradient="bg-gradient-to-br from-amber-500 to-orange-600"
          delay={0.3}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Engagement Trend */}
        <AnimatedCard delay={0.2} className="lg:col-span-2 p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Engagement Trend</h3>
          <p className="text-sm text-gray-500 mb-4">Performance across your recent posts</p>
          {engagementData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="engGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
                <Tooltip
                  contentStyle={{ background: "rgba(255,255,255,0.95)", border: "none", borderRadius: "12px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}
                />
                <Area type="monotone" dataKey="engagement" stroke="#3B82F6" strokeWidth={3} fill="url(#engGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] sm:h-[280px] flex items-center justify-center text-gray-400">
              <p className="text-sm sm:text-base">Add posts to see engagement trends</p>
            </div>
          )}
        </AnimatedCard>

        {/* Engagement Breakdown Pie */}
        <AnimatedCard delay={0.3} className="p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Engagement Split</h3>
          <p className="text-sm text-gray-500 mb-4">Likes vs Comments vs Shares</p>
          {totalEngagement > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "rgba(255,255,255,0.95)", border: "none", borderRadius: "12px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] sm:h-[240px] flex items-center justify-center text-gray-400">
              <p className="text-sm sm:text-base">No engagement data yet</p>
            </div>
          )}
          {totalEngagement > 0 && (
            <div className="flex justify-center gap-4 mt-2">
              {pieData.map((entry, i) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-gray-600">{entry.name}</span>
                </div>
              ))}
            </div>
          )}
        </AnimatedCard>
      </div>

      {/* Post Performance Bar Chart + Top Post */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <AnimatedCard delay={0.4} className="lg:col-span-2 p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Post Performance Breakdown</h3>
          <p className="text-sm text-gray-500 mb-4">Likes, comments, and shares per post</p>
          {engagementData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={engagementData} barCategoryGap="20%">
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
                <Tooltip
                  contentStyle={{ background: "rgba(255,255,255,0.95)", border: "none", borderRadius: "12px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}
                />
                <Bar dataKey="likes" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="comments" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="shares" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] sm:h-[240px] flex items-center justify-center text-gray-400">
              <p className="text-sm sm:text-base">Add posts to see performance breakdown</p>
            </div>
          )}
        </AnimatedCard>

        {/* Top Post Card */}
        <AnimatedCard delay={0.5} className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
              <Target className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Top Performing Post</h3>
          </div>
          {topPost ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-700 leading-relaxed line-clamp-4">
                {topPost.content}
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white/80 rounded-xl p-3 text-center backdrop-blur">
                  <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{topPost.likes}</p>
                  <p className="text-xs text-gray-500">Likes</p>
                </div>
                <div className="bg-white/80 rounded-xl p-3 text-center backdrop-blur">
                  <div className="flex items-center justify-center gap-1 text-purple-600 mb-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{topPost.comments}</p>
                  <p className="text-xs text-gray-500">Comments</p>
                </div>
                <div className="bg-white/80 rounded-xl p-3 text-center backdrop-blur">
                  <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
                    <Share2 className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{topPost.shares}</p>
                  <p className="text-xs text-gray-500">Shares</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/60 rounded-xl px-3 py-2 backdrop-blur">
                <Eye className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  Total engagement: <span className="font-semibold text-gray-900">{(topPost.likes + topPost.comments + topPost.shares).toLocaleString()}</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-gray-400">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No posts yet</p>
            </div>
          )}
        </AnimatedCard>
      </div>

      {/* Quick Actions */}
      <AnimatedCard delay={0.6} className="p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Quick Strategy Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <h4 className="font-semibold text-blue-900">Content Volume</h4>
            </div>
            <p className="text-sm text-blue-700">
              {posts.length === 0
                ? "Start by adding your LinkedIn posts to track performance"
                : posts.length < 5
                ? "Good start! Add more posts for better analytics"
                : `${posts.length} posts tracked. Great dataset for analysis!`}
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <h4 className="font-semibold text-purple-900">Engagement Health</h4>
            </div>
            <p className="text-sm text-purple-700">
              {totalEngagement === 0
                ? "No engagement data yet. Add posts with metrics."
                : avgEngagement > 200
                ? `Strong engagement! ${avgEngagement} avg per post`
                : `${avgEngagement} avg engagement. Room to grow!`}
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <h4 className="font-semibold text-emerald-900">Next Step</h4>
            </div>
            <p className="text-sm text-emerald-700">
              {analysisCount === 0
                ? "Run your first analysis to unlock AI insights"
                : "Check Content Ideas for your next viral post!"}
            </p>
          </motion.div>
        </div>
      </AnimatedCard>
    </div>
  );
}
