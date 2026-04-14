"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { postsAPI, aiAPI, linkedinAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  Plus,
  Lightbulb,
  Target,
  Zap,
  LogOut,
  Loader2,
  ThumbsUp,
  MessageSquare,
  Share2,
  Trash2,
  User,
  FileText,
  Link,
  Check,
  Home,
  Users,
  PenTool,
  Award,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

// Dashboard components
import Overview from "@/components/dashboard/Overview";
import Analytics from "@/components/dashboard/Analytics";
import CompetitorAnalytics from "@/components/dashboard/CompetitorAnalytics";
import ContentIdeas from "@/components/dashboard/ContentIdeas";
import DoThisNext from "@/components/dashboard/DoThisNext";
import ContentCreation from "@/components/dashboard/ContentCreation";
import Branding from "@/components/dashboard/Branding";
import { AnimatedCard } from "@/components/dashboard/AnimatedCard";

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

interface ContentIdea {
  title: string;
  hook: string;
  outline: string;
  content_type: string;
  estimated_engagement: string;
}

interface NextPostSuggestion {
  hook: string;
  content_idea: string;
  structure: string;
  reasoning: string;
  best_time_to_post: string;
}

type TabType = "overview" | "posts" | "analytics" | "competitors" | "ideas" | "next-post" | "creation" | "branding" | "settings";

export default function DashboardPage() {
  const { user, token, loading: authLoading, logout, updateUser } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisCount, setAnalysisCount] = useState(0);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [nextPost, setNextPost] = useState<NextPostSuggestion | null>(null);
  const [nextPostLoading, setNextPostLoading] = useState(false);

  // LinkedIn profile
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinSaved, setLinkedinSaved] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [linkedinProfile, setLinkedinProfile] = useState<{ linkedinId: string; profileUrl: string; profilePic: string; headline: string } | null>(null);
  const [linkedinConfigured, setLinkedinConfigured] = useState(false);
  const [linkedinLoading, setLinkedinLoading] = useState(false);
  const [linkedinSyncing, setLinkedinSyncing] = useState(false);
  const [linkedinSyncMessage, setLinkedinSyncMessage] = useState("");

  // Post form
  const [showPostForm, setShowPostForm] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [postLikes, setPostLikes] = useState("");
  const [postComments, setPostComments] = useState("");
  const [postShares, setPostShares] = useState("");
  const [postSubmitting, setPostSubmitting] = useState(false);

  // Settings
  const [settingsName, setSettingsName] = useState("");
  const [settingsNiche, setSettingsNiche] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);

  const [error, setError] = useState("");

  const fetchPosts = useCallback(async () => {
    if (!token) return;
    setPostsLoading(true);
    try {
      const data = await postsAPI.getAll(token);
      setPosts(data.posts);
    } catch {
      console.error("Failed to fetch posts");
    } finally {
      setPostsLoading(false);
    }
  }, [token]);

  const checkLinkedinStatus = useCallback(async () => {
    if (!token) return;
    try {
      const data = await linkedinAPI.getStatus(token);
      setLinkedinConfigured(data.configured);
      setLinkedinConnected(data.connected);
      if (data.connected && data.profile) {
        setLinkedinProfile(data.profile);
      }
    } catch {
      console.error("Failed to check LinkedIn status");
    }
  }, [token]);

  const handleLinkedinConnect = async () => {
    if (!token) return;
    setLinkedinLoading(true);
    try {
      const data = await linkedinAPI.getAuthUrl(token);
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect LinkedIn");
    } finally {
      setLinkedinLoading(false);
    }
  };

  const handleLinkedinCallback = useCallback(async (code: string, state: string) => {
    if (!token) return;
    setLinkedinLoading(true);
    try {
      await linkedinAPI.callback(token, code, state);
      await checkLinkedinStatus();
      // Clean URL params
      window.history.replaceState({}, document.title, "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect LinkedIn");
    } finally {
      setLinkedinLoading(false);
    }
  }, [token, checkLinkedinStatus]);

  const handleLinkedinSync = async () => {
    if (!token) return;
    setLinkedinSyncing(true);
    setLinkedinSyncMessage("");
    try {
      const data = await linkedinAPI.syncPosts(token);
      setLinkedinSyncMessage(data.message);
      if (data.imported > 0) {
        await fetchPosts();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sync LinkedIn posts");
    } finally {
      setLinkedinSyncing(false);
    }
  };

  const handleLinkedinDisconnect = async () => {
    if (!token) return;
    try {
      await linkedinAPI.disconnect(token);
      setLinkedinConnected(false);
      setLinkedinProfile(null);
    } catch {
      console.error("Failed to disconnect LinkedIn");
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (token) {
      fetchPosts();
      checkLinkedinStatus();
    }
  }, [token, fetchPosts, checkLinkedinStatus]);

  // Handle LinkedIn OAuth callback
  useEffect(() => {
    if (!token) return;
    const params = new URLSearchParams(window.location.search);
    const linkedinCallback = params.get("linkedin_callback");
    const code = params.get("code");
    const state = params.get("state");

    if (linkedinCallback && code && state) {
      handleLinkedinCallback(code, state);
    }
  }, [token, handleLinkedinCallback]);

  useEffect(() => {
    if (user) {
      setSettingsName(user.name || "");
      setSettingsNiche(user.niche || "");
    }
  }, [user]);

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !postContent.trim()) return;
    setPostSubmitting(true);
    setError("");
    try {
      await postsAPI.create(token, {
        content: postContent,
        likes: parseInt(postLikes) || 0,
        comments: parseInt(postComments) || 0,
        shares: parseInt(postShares) || 0,
      });
      setPostContent("");
      setPostLikes("");
      setPostComments("");
      setPostShares("");
      setShowPostForm(false);
      await fetchPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add post");
    } finally {
      setPostSubmitting(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!token) return;
    try {
      await postsAPI.delete(token, id);
      setPosts(posts.filter((p) => p.id !== id));
    } catch {
      console.error("Failed to delete post");
    }
  };

  const handleAnalyze = async () => {
    if (!token) return;
    setAnalysisLoading(true);
    setError("");
    try {
      const data = await aiAPI.analyze(token);
      setAnalysis(data.analysis.result);
      setAnalysisCount((c) => c + 1);
      setActiveTab("analytics");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!token) return;
    setIdeasLoading(true);
    setError("");
    try {
      const data = await aiAPI.generate(token, user?.niche || undefined);
      setIdeas(data.ideas.ideas || data.ideas);
      setActiveTab("ideas");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setIdeasLoading(false);
    }
  };

  const handleNextPost = async () => {
    if (!token) return;
    setNextPostLoading(true);
    setError("");
    try {
      const data = await aiAPI.nextPost(token, user?.niche || undefined);
      setNextPost(data.suggestion);
      setActiveTab("next-post");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get suggestion");
    } finally {
      setNextPostLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      await updateUser({ name: settingsName, niche: settingsNiche });
    } catch {
      console.error("Failed to save settings");
    } finally {
      setSettingsSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl">
            <Zap className="w-8 h-8 text-white" />
          </div>
        </motion.div>
      </div>
    );
  }

  if (!user) return null;

  const sidebarItems = [
    { id: "overview" as TabType, label: "Overview", icon: Home, gradient: "from-blue-500 to-blue-600" },
    { id: "posts" as TabType, label: "Posts", icon: FileText, gradient: "from-indigo-500 to-indigo-600" },
    { id: "analytics" as TabType, label: "My Analytics", icon: BarChart3, gradient: "from-purple-500 to-purple-600" },
    { id: "competitors" as TabType, label: "Competitors", icon: Users, gradient: "from-pink-500 to-rose-600" },
    { id: "ideas" as TabType, label: "Content Ideas", icon: Lightbulb, gradient: "from-amber-500 to-orange-600" },
    { id: "next-post" as TabType, label: "Do This Next", icon: Target, gradient: "from-emerald-500 to-teal-600" },
    { id: "creation" as TabType, label: "Create Content", icon: PenTool, gradient: "from-rose-500 to-pink-600" },
    { id: "branding" as TabType, label: "Branding", icon: Award, gradient: "from-cyan-500 to-blue-600" },
    { id: "settings" as TabType, label: "Settings", icon: Settings, gradient: "from-gray-500 to-gray-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 flex">
      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-b border-gray-200/50 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-700" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Content OS
            </span>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xs">
          {user.email.charAt(0).toUpperCase()}
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/40 z-40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-[280px] bg-white/95 backdrop-blur-xl border-r border-gray-200/50 flex flex-col shadow-2xl z-50"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Content OS
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {sidebarItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activeTab === item.id
                        ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg`
                        : "text-gray-600 hover:bg-gray-100/80"
                    }`}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
              <div className="border-t border-gray-100 p-3">
                <div className="px-3 py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                      {user.email.charAt(0).toUpperCase()}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 80 : 260 }}
        transition={{ duration: 0.3 }}
        className="hidden lg:flex bg-white/80 backdrop-blur-xl border-r border-gray-200/50 min-h-screen flex-col shadow-xl relative z-10"
      >
        {/* Logo */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent whitespace-nowrap overflow-hidden"
                >
                  Content OS
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-16 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow z-20"
        >
          {sidebarCollapsed ? <ChevronRight className="w-3 h-3 text-gray-600" /> : <ChevronLeft className="w-3 h-3 text-gray-600" />}
        </button>

        {/* Nav Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === item.id
                  ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg`
                  : "text-gray-600 hover:bg-gray-100/80"
              }`}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <item.icon className={`w-5 h-5 flex-shrink-0 ${activeTab === item.id ? "" : ""}`} />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </nav>

        {/* User Section */}
        <div className="border-t border-gray-100 p-3">
          <div className={`px-3 py-2 ${sidebarCollapsed ? "text-center" : ""}`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xs mx-auto mb-1">
              {user.email.charAt(0).toUpperCase()}
            </div>
            {!sidebarCollapsed && (
              <p className="text-xs text-gray-500 truncate mt-1">{user.email}</p>
            )}
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-4 pt-20 lg:p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {/* Overview Tab */}
              {activeTab === "overview" && (
                <Overview posts={posts} analysisCount={analysisCount} />
              )}

              {/* Posts Tab */}
              {activeTab === "posts" && (
                <div className="space-y-6">
                  <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-indigo-800 to-blue-900 bg-clip-text text-transparent">
                        Your Posts
                      </h1>
                      <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Add your LinkedIn posts to analyze and generate content</p>
                    </div>
                    <div className="flex gap-3 flex-shrink-0">
                      <Button
                        variant="outline"
                        onClick={handleAnalyze}
                        disabled={analysisLoading || posts.length === 0}
                        className="rounded-xl border-gray-200"
                      >
                        {analysisLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <BarChart3 className="w-4 h-4 mr-2" />}
                        Analyze
                      </Button>
                      <Button
                        onClick={() => setShowPostForm(!showPostForm)}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-lg shadow-blue-200"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Post
                      </Button>
                    </div>
                  </motion.div>

                  {/* LinkedIn Connection */}
                  <AnimatedCard className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100 p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <Link className="w-4 h-4 text-white" />
                      </div>
                      <h3 className="font-semibold text-gray-900">LinkedIn Profile</h3>
                      {linkedinConnected && (
                        <span className="ml-auto text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                          <Check className="w-3 h-3" /> Connected
                        </span>
                      )}
                    </div>

                    {linkedinConnected && linkedinProfile ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          {linkedinProfile.profilePic ? (
                            <img src={linkedinProfile.profilePic} alt="LinkedIn" className="w-10 h-10 rounded-full" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center">
                              <User className="w-5 h-5 text-blue-700" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{user.name || "LinkedIn User"}</p>
                            <p className="text-xs text-gray-500">{linkedinProfile.headline || "Connected via OAuth"}</p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Button
                            onClick={handleLinkedinSync}
                            disabled={linkedinSyncing}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-sm"
                            size="sm"
                          >
                            {linkedinSyncing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Share2 className="w-4 h-4 mr-2" />}
                            Import Posts
                          </Button>
                          <Button
                            onClick={handleLinkedinDisconnect}
                            variant="outline"
                            size="sm"
                            className="rounded-xl text-sm text-gray-600 border-gray-200"
                          >
                            Disconnect
                          </Button>
                        </div>
                        {linkedinSyncMessage && (
                          <p className="text-xs text-blue-600 mt-1">{linkedinSyncMessage}</p>
                        )}
                      </div>
                    ) : linkedinConfigured ? (
                      <div>
                        <p className="text-sm text-gray-600 mb-3">Connect your LinkedIn account to automatically import your posts and engagement data</p>
                        <Button
                          onClick={handleLinkedinConnect}
                          disabled={linkedinLoading}
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl"
                        >
                          {linkedinLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link className="w-4 h-4 mr-2" />}
                          Connect LinkedIn
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600 mb-3">
                          To connect LinkedIn, set <code className="text-xs bg-white px-1.5 py-0.5 rounded border">LINKEDIN_CLIENT_ID</code> and{" "}
                          <code className="text-xs bg-white px-1.5 py-0.5 rounded border">LINKEDIN_CLIENT_SECRET</code> in your backend .env file.
                        </p>
                        <a
                          href="https://www.linkedin.com/developers/apps"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          Create a LinkedIn App →
                        </a>
                        <div className="mt-3 pt-3 border-t border-blue-100">
                          <p className="text-xs text-gray-500 mb-2">Or paste your profile URL manually:</p>
                          <div className="flex gap-3">
                            <Input
                              placeholder="https://www.linkedin.com/in/your-profile"
                              value={linkedinUrl}
                              onChange={(e) => { setLinkedinUrl(e.target.value); setLinkedinSaved(false); }}
                              className="flex-1 bg-white text-sm"
                            />
                            <Button
                              onClick={() => { if (linkedinUrl.trim()) setLinkedinSaved(true); }}
                              disabled={!linkedinUrl.trim() || linkedinSaved}
                              variant={linkedinSaved ? "outline" : "default"}
                              size="sm"
                              className={linkedinSaved ? "border-emerald-200 text-emerald-700" : "bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl"}
                            >
                              {linkedinSaved ? <><Check className="w-4 h-4 mr-1" /> Saved</> : "Save"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </AnimatedCard>

                  {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
                      {error}
                      <button onClick={() => setError("")} className="ml-2 text-red-400 hover:text-red-600">Dismiss</button>
                    </motion.div>
                  )}

                  {/* Add Post Form */}
                  <AnimatePresence>
                    {showPostForm && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                        <AnimatedCard className="p-6 border-blue-200 shadow-lg">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">Add a LinkedIn Post</h3>
                          <p className="text-sm text-gray-500 mb-4">Paste your post content and engagement metrics</p>
                          <form onSubmit={handleAddPost} className="space-y-4">
                            <Textarea
                              placeholder="Paste your LinkedIn post content here..."
                              value={postContent}
                              onChange={(e) => setPostContent(e.target.value)}
                              rows={5}
                              required
                              className="resize-none"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                              <div>
                                <label className="text-sm font-medium text-gray-700 mb-1 block">Likes</label>
                                <Input type="number" placeholder="0" value={postLikes} onChange={(e) => setPostLikes(e.target.value)} />
                              </div>
                              <div>
                                <label className="text-sm font-medium text-gray-700 mb-1 block">Comments</label>
                                <Input type="number" placeholder="0" value={postComments} onChange={(e) => setPostComments(e.target.value)} />
                              </div>
                              <div>
                                <label className="text-sm font-medium text-gray-700 mb-1 block">Shares</label>
                                <Input type="number" placeholder="0" value={postShares} onChange={(e) => setPostShares(e.target.value)} />
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <Button type="submit" disabled={postSubmitting} className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                                {postSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Save Post
                              </Button>
                              <Button type="button" variant="ghost" onClick={() => setShowPostForm(false)}>Cancel</Button>
                            </div>
                          </form>
                        </AnimatedCard>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Posts List */}
                  {postsLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                    </div>
                  ) : posts.length === 0 ? (
                    <AnimatedCard className="p-12 text-center">
                      <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                        <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center mb-6">
                          <FileText className="w-10 h-10 text-blue-500" />
                        </div>
                      </motion.div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
                      <p className="text-gray-500 mb-6">Add your LinkedIn posts to get started with AI analysis</p>
                      <Button onClick={() => setShowPostForm(true)} className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                        <Plus className="w-4 h-4 mr-2" /> Add Your First Post
                      </Button>
                    </AnimatedCard>
                  ) : (
                    <div className="space-y-4">
                      {posts.map((post, i) => (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <AnimatedCard className="p-5">
                            <p className="text-gray-800 whitespace-pre-wrap mb-4 leading-relaxed">
                              {post.content.length > 300 ? post.content.slice(0, 300) + "..." : post.content}
                            </p>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-2 sm:gap-4 text-sm text-gray-500 flex-wrap">
                                <span className="flex items-center gap-1.5 bg-blue-50 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                                  <ThumbsUp className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-blue-500" /> {post.likes}
                                </span>
                                <span className="flex items-center gap-1.5 bg-purple-50 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                                  <MessageSquare className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-purple-500" /> {post.comments}
                                </span>
                                <span className="flex items-center gap-1.5 bg-emerald-50 px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                                  <Share2 className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-500" /> {post.shares}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 self-end sm:self-auto">
                                <span className="text-xs text-gray-400">
                                  {new Date(post.createdAt).toLocaleDateString()}
                                </span>
                                <button
                                  onClick={() => handleDeletePost(post.id)}
                                  className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </AnimatedCard>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Analytics Tab */}
              {activeTab === "analytics" && (
                <Analytics
                  posts={posts}
                  analysis={analysis}
                  analysisLoading={analysisLoading}
                  onAnalyze={handleAnalyze}
                  error={error}
                />
              )}

              {/* Competitor Analytics Tab */}
              {activeTab === "competitors" && (
                <CompetitorAnalytics />
              )}

              {/* Content Ideas Tab */}
              {activeTab === "ideas" && (
                <ContentIdeas
                  ideas={ideas}
                  ideasLoading={ideasLoading}
                  onGenerate={handleGenerate}
                  error={error}
                />
              )}

              {/* Do This Next Tab */}
              {activeTab === "next-post" && (
                <DoThisNext
                  nextPost={nextPost}
                  nextPostLoading={nextPostLoading}
                  onGetSuggestion={handleNextPost}
                  error={error}
                />
              )}

              {/* Content Creation Tab */}
              {activeTab === "creation" && (
                <ContentCreation />
              )}

              {/* Branding Tab */}
              {activeTab === "branding" && (
                <Branding />
              )}

              {/* Settings Tab */}
              {activeTab === "settings" && (
                <div className="space-y-6">
                  <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Manage your profile and preferences</p>
                  </motion.div>
                  <AnimatedCard className="p-5 sm:p-8 max-w-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Profile</h3>
                    <p className="text-sm text-gray-500 mb-6">Set your name and niche for better AI recommendations</p>
                    <form onSubmit={handleSaveSettings} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Name</label>
                        <Input value={settingsName} onChange={(e) => setSettingsName(e.target.value)} placeholder="Your name" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Niche / Industry</label>
                        <Input value={settingsNiche} onChange={(e) => setSettingsNiche(e.target.value)} placeholder="e.g. SaaS, Marketing, AI, Fintech" />
                        <p className="text-xs text-gray-500">This helps the AI generate more relevant content ideas</p>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <Input value={user.email} disabled />
                      </div>
                      <Button type="submit" disabled={settingsSaving} className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                        {settingsSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Save Settings
                      </Button>
                    </form>
                  </AnimatedCard>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
