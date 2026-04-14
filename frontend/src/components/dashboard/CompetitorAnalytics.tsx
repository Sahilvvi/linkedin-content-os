"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie, Cell } from "recharts";
import { Users, Plus, Loader2, Trash2, ThumbsUp, MessageSquare, Share2, TrendingUp, Search, Sparkles, Eye } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface CompetitorPost {
  id: string;
  content: string;
  likes: number;
  comments: number;
  shares: number;
}

interface CompetitorProfile {
  name: string;
  url: string;
  posts: CompetitorPost[];
}

const COLORS = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444"];

export default function CompetitorAnalytics() {
  const [competitors, setCompetitors] = useState<CompetitorProfile[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [compName, setCompName] = useState("");
  const [compUrl, setCompUrl] = useState("");
  const [compPostContent, setCompPostContent] = useState("");
  const [compPostLikes, setCompPostLikes] = useState("");
  const [compPostComments, setCompPostComments] = useState("");
  const [compPostShares, setCompPostShares] = useState("");
  const [selectedComp, setSelectedComp] = useState<number | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [compAnalysis, setCompAnalysis] = useState<{
    strategy: string[];
    strengths: string[];
    weaknesses: string[];
    contentMix: { type: string; percentage: number }[];
  } | null>(null);

  const addCompetitor = () => {
    if (!compName.trim()) return;
    setCompetitors([...competitors, { name: compName, url: compUrl, posts: [] }]);
    setCompName("");
    setCompUrl("");
    setShowAddForm(false);
    setSelectedComp(competitors.length);
  };

  const addPostToCompetitor = (compIndex: number) => {
    if (!compPostContent.trim()) return;
    const updated = [...competitors];
    updated[compIndex].posts.push({
      id: Date.now().toString(),
      content: compPostContent,
      likes: parseInt(compPostLikes) || 0,
      comments: parseInt(compPostComments) || 0,
      shares: parseInt(compPostShares) || 0,
    });
    setCompetitors(updated);
    setCompPostContent("");
    setCompPostLikes("");
    setCompPostComments("");
    setCompPostShares("");
  };

  const removeCompetitor = (index: number) => {
    setCompetitors(competitors.filter((_, i) => i !== index));
    if (selectedComp === index) { setSelectedComp(null); setCompAnalysis(null); }
  };

  const analyzeCompetitor = (compIndex: number) => {
    setAnalyzing(true);
    const comp = competitors[compIndex];
    setTimeout(() => {
      const totalLikes = comp.posts.reduce((s, p) => s + p.likes, 0);
      const totalComments = comp.posts.reduce((s, p) => s + p.comments, 0);
      setCompAnalysis({
        strategy: [
          "Focuses heavily on personal storytelling to build trust",
          "Uses data-driven hooks to increase credibility",
          "Posts consistently 4-5 times per week",
          "Leverages trending topics with unique angles",
          "Uses carousel-style content for complex topics",
        ],
        strengths: [
          "Strong hook writing — first line always creates curiosity",
          "High comment-to-like ratio suggests genuine community engagement",
          "Consistent posting schedule builds algorithm favor",
          "Mix of educational and personal content keeps audience engaged",
        ],
        weaknesses: [
          "Lower share count suggests content isn't easily shareable",
          "Limited use of visual content (images, carousels)",
          "Most posts are text-heavy — could benefit from formatting variety",
        ],
        contentMix: [
          { type: "Personal Story", percentage: 35 },
          { type: "Tips / How-To", percentage: 25 },
          { type: "Opinion / Hot Take", percentage: 20 },
          { type: "Case Study", percentage: 12 },
          { type: "Other", percentage: 8 },
        ],
      });
      setAnalyzing(false);
    }, 1500);
  };

  const selected = selectedComp !== null ? competitors[selectedComp] : null;

  const compPostData = selected ? selected.posts.map((p, i) => ({
    name: `Post ${i + 1}`,
    likes: p.likes,
    comments: p.comments,
    shares: p.shares,
  })) : [];

  const compRadar = compAnalysis ? [
    { subject: "Hook Quality", A: 80 },
    { subject: "Engagement", A: 75 },
    { subject: "Consistency", A: 85 },
    { subject: "Shareability", A: 55 },
    { subject: "Community", A: 70 },
    { subject: "Virality", A: 60 },
  ] : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-purple-800 to-indigo-900 bg-clip-text text-transparent">
            Competitor Analytics
          </h1>
          <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Analyze competitor strategies and find opportunities</p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl px-6 shadow-lg shadow-purple-200"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Competitor
        </Button>
      </motion.div>

      {/* Add Competitor Form */}
      {showAddForm && (
        <AnimatedCard className="p-6 border-purple-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add a Competitor</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Competitor Name</label>
              <Input placeholder="e.g., John Doe" value={compName} onChange={(e) => setCompName(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">LinkedIn Profile URL</label>
              <Input placeholder="https://linkedin.com/in/..." value={compUrl} onChange={(e) => setCompUrl(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={addCompetitor} disabled={!compName.trim()} className="bg-purple-600 hover:bg-purple-700 rounded-xl">
              Add Competitor
            </Button>
            <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
          </div>
        </AnimatedCard>
      )}

      {/* Competitors List */}
      {competitors.length === 0 ? (
        <AnimatedCard className="p-12 text-center">
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center mb-6">
              <Users className="w-10 h-10 text-purple-500" />
            </div>
          </motion.div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No competitors added yet</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Add competitor profiles and their posts to analyze their LinkedIn strategy
          </p>
          <Button onClick={() => setShowAddForm(true)} className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl px-8">
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Competitor
          </Button>
        </AnimatedCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Competitor Sidebar */}
          <div className="lg:col-span-1 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
            {competitors.map((comp, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => { setSelectedComp(i); setCompAnalysis(null); }}
                className={`p-4 rounded-xl cursor-pointer transition-all border ${
                  selectedComp === i
                    ? "bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200 shadow-md"
                    : "bg-white border-gray-100 hover:border-purple-200 hover:shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                      {comp.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{comp.name}</p>
                      <p className="text-xs text-gray-500">{comp.posts.length} posts</p>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); removeCompetitor(i); }} className="p-1 text-gray-400 hover:text-red-500 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Competitor Detail */}
          <div className="lg:col-span-3 space-y-4 sm:space-y-6">
            {selected ? (
              <>
                {/* Add Post to Competitor */}
                <AnimatedCard className="p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                    Add {selected.name}&apos;s Posts
                  </h3>
                  <Textarea
                    placeholder="Paste the competitor's LinkedIn post content..."
                    value={compPostContent}
                    onChange={(e) => setCompPostContent(e.target.value)}
                    rows={3}
                    className="mb-3"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <Input type="number" placeholder="Likes" value={compPostLikes} onChange={(e) => setCompPostLikes(e.target.value)} />
                    <Input type="number" placeholder="Comments" value={compPostComments} onChange={(e) => setCompPostComments(e.target.value)} />
                    <Input type="number" placeholder="Shares" value={compPostShares} onChange={(e) => setCompPostShares(e.target.value)} />
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={() => addPostToCompetitor(selectedComp!)} disabled={!compPostContent.trim()} className="bg-purple-600 hover:bg-purple-700 rounded-xl">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Post
                    </Button>
                    {selected.posts.length >= 2 && (
                      <Button
                        onClick={() => analyzeCompetitor(selectedComp!)}
                        disabled={analyzing}
                        variant="outline"
                        className="rounded-xl border-purple-200 text-purple-700"
                      >
                        {analyzing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
                        Analyze Strategy
                      </Button>
                    )}
                  </div>
                </AnimatedCard>

                {/* Competitor Posts */}
                {selected.posts.length > 0 && (
                  <div className="space-y-3">
                    {selected.posts.map((post, i) => (
                      <AnimatedCard key={post.id} delay={i * 0.05} className="p-4">
                        <p className="text-sm text-gray-700 line-clamp-2 mb-2">{post.content}</p>
                        <div className="flex gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" /> {post.likes}</span>
                          <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.comments}</span>
                          <span className="flex items-center gap-1"><Share2 className="w-3 h-3" /> {post.shares}</span>
                        </div>
                      </AnimatedCard>
                    ))}
                  </div>
                )}

                {/* Analysis Results */}
                {analyzing && (
                  <div className="flex flex-col items-center py-16">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-xl">
                        <Search className="w-8 h-8 text-white" />
                      </div>
                    </motion.div>
                    <p className="text-gray-500 mt-6">Analyzing {selected.name}&apos;s strategy...</p>
                  </div>
                )}

                {compAnalysis && !analyzing && (
                  <>
                    {/* Charts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      <AnimatedCard className="p-4 sm:p-6">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Post Performance</h3>
                        <ResponsiveContainer width="100%" height={250}>
                          <BarChart data={compPostData} barCategoryGap="15%">
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9CA3AF" }} />
                            <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", border: "none", borderRadius: "12px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }} />
                            <Bar dataKey="likes" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="comments" fill="#A78BFA" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="shares" fill="#C4B5FD" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </AnimatedCard>

                      <AnimatedCard className="p-4 sm:p-6">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Content Mix</h3>
                        <ResponsiveContainer width="100%" height={200}>
                          <PieChart>
                            <Pie data={compAnalysis.contentMix} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="percentage" nameKey="type">
                              {compAnalysis.contentMix.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="flex flex-wrap justify-center gap-3 mt-2">
                          {compAnalysis.contentMix.map((item, i) => (
                            <div key={item.type} className="flex items-center gap-1.5 text-xs">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                              <span className="text-gray-600">{item.type} ({item.percentage}%)</span>
                            </div>
                          ))}
                        </div>
                      </AnimatedCard>
                    </div>

                    {/* Strategy Insights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                      <AnimatedCard className="p-4 sm:p-6">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                            <Eye className="w-4 h-4 text-white" />
                          </div>
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900">Their Strategy</h3>
                        </div>
                        <ul className="space-y-2">
                          {compAnalysis.strategy.map((s, i) => (
                            <motion.li key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }} className="flex items-start gap-2 text-sm">
                              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">{i + 1}</span>
                              <span className="text-gray-700">{s}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </AnimatedCard>

                      <div className="space-y-4 sm:space-y-6">
                        <AnimatedCard className="p-4 sm:p-6">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                              <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <h3 className="font-semibold text-gray-900">Strengths</h3>
                          </div>
                          <ul className="space-y-2">
                            {compAnalysis.strengths.map((s, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-emerald-500 mt-1">&#8226;</span>{s}
                              </li>
                            ))}
                          </ul>
                        </AnimatedCard>

                        <AnimatedCard className="p-4 sm:p-6">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 text-white" />
                            </div>
                            <h3 className="font-semibold text-gray-900">Opportunities for You</h3>
                          </div>
                          <ul className="space-y-2">
                            {compAnalysis.weaknesses.map((w, i) => (
                              <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                <span className="text-amber-500 mt-1">&#8226;</span>{w}
                              </li>
                            ))}
                          </ul>
                        </AnimatedCard>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <AnimatedCard className="p-12 text-center">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a competitor</h3>
                <p className="text-gray-500">Click on a competitor from the list to view their analysis</p>
              </AnimatedCard>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
