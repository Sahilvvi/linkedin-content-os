"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { postsAPI, aiAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  RefreshCw,
  User,
  FileText,
  Sparkles,
  Link,
  Check,
} from "lucide-react";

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

type TabType = "posts" | "analysis" | "generate" | "next-post" | "settings";

export default function DashboardPage() {
  const { user, token, loading: authLoading, logout, updateUser } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabType>("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [nextPost, setNextPost] = useState<NextPostSuggestion | null>(null);
  const [nextPostLoading, setNextPostLoading] = useState(false);

  // LinkedIn profile input
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinSaved, setLinkedinSaved] = useState(false);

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

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (token) {
      fetchPosts();
    }
  }, [token, fetchPosts]);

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
      setActiveTab("analysis");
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
      setActiveTab("generate");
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) return null;

  const sidebarItems = [
    { id: "posts" as TabType, label: "Posts", icon: FileText },
    { id: "analysis" as TabType, label: "Analysis", icon: BarChart3 },
    { id: "generate" as TabType, label: "Content Ideas", icon: Lightbulb },
    { id: "next-post" as TabType, label: "Do This Next", icon: Target },
    { id: "settings" as TabType, label: "Settings", icon: User },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r min-h-screen p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">Content OS</span>
        </div>

        <nav className="space-y-1 flex-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="border-t pt-4 mt-4">
          <div className="px-3 py-2 text-sm text-gray-600 truncate">
            {user.email}
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-5xl mx-auto">
          {error && (
            <div className="mb-6 p-4 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
              {error}
              <button
                onClick={() => setError("")}
                className="ml-2 text-red-400 hover:text-red-600"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Posts Tab */}
          {activeTab === "posts" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Your Posts</h1>
                  <p className="text-gray-500 mt-1">
                    Add your LinkedIn posts to analyze and generate content
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleAnalyze}
                    disabled={analysisLoading || posts.length === 0}
                  >
                    {analysisLoading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <BarChart3 className="w-4 h-4 mr-2" />
                    )}
                    Analyze Content
                  </Button>
                  <Button onClick={() => setShowPostForm(!showPostForm)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Post
                  </Button>
                </div>
              </div>

              {/* LinkedIn Profile URL Input */}
              <Card className="mb-6 border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Link className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-900">LinkedIn Profile</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    Paste your LinkedIn profile URL to connect your account
                  </p>
                  <div className="flex gap-3">
                    <Input
                      placeholder="https://www.linkedin.com/in/your-profile"
                      value={linkedinUrl}
                      onChange={(e) => {
                        setLinkedinUrl(e.target.value);
                        setLinkedinSaved(false);
                      }}
                      className="flex-1 bg-white"
                    />
                    <Button
                      onClick={() => {
                        if (linkedinUrl.trim()) {
                          setLinkedinSaved(true);
                        }
                      }}
                      disabled={!linkedinUrl.trim() || linkedinSaved}
                      variant={linkedinSaved ? "outline" : "default"}
                    >
                      {linkedinSaved ? (
                        <>
                          <Check className="w-4 h-4 mr-2 text-green-600" />
                          Saved
                        </>
                      ) : (
                        "Save Profile"
                      )}
                    </Button>
                  </div>
                  {linkedinSaved && (
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Profile linked! Add your posts below manually or use Analyze Content to get insights.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Add Post Form */}
              {showPostForm && (
                <Card className="mb-6 border-blue-200 shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg">Add a LinkedIn Post</CardTitle>
                    <CardDescription>
                      Paste your LinkedIn post content and engagement metrics
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddPost} className="space-y-4">
                      <Textarea
                        placeholder="Paste your LinkedIn post content here..."
                        value={postContent}
                        onChange={(e) => setPostContent(e.target.value)}
                        rows={5}
                        required
                      />
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">
                            Likes
                          </label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={postLikes}
                            onChange={(e) => setPostLikes(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">
                            Comments
                          </label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={postComments}
                            onChange={(e) => setPostComments(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-1 block">
                            Shares
                          </label>
                          <Input
                            type="number"
                            placeholder="0"
                            value={postShares}
                            onChange={(e) => setPostShares(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button type="submit" disabled={postSubmitting}>
                          {postSubmitting ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : null}
                          Save Post
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setShowPostForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* Posts List */}
              {postsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : posts.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No posts yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Add your LinkedIn posts to get started with AI analysis
                    </p>
                    <Button onClick={() => setShowPostForm(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Post
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <Card key={post.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-5">
                        <p className="text-gray-800 whitespace-pre-wrap mb-4 leading-relaxed">
                          {post.content.length > 300
                            ? post.content.slice(0, 300) + "..."
                            : post.content}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="w-4 h-4" /> {post.likes}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-4 h-4" /> {post.comments}
                            </span>
                            <span className="flex items-center gap-1">
                              <Share2 className="w-4 h-4" /> {post.shares}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400">
                              {new Date(post.createdAt).toLocaleDateString()}
                            </span>
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Analysis Tab */}
          {activeTab === "analysis" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Content Analysis
                  </h1>
                  <p className="text-gray-500 mt-1">
                    AI-powered insights from your LinkedIn posts
                  </p>
                </div>
                <Button
                  onClick={handleAnalyze}
                  disabled={analysisLoading || posts.length === 0}
                >
                  {analysisLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  {analysis ? "Re-analyze" : "Run Analysis"}
                </Button>
              </div>

              {analysisLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
                  <p className="text-gray-500">Analyzing your content...</p>
                </div>
              ) : !analysis ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No analysis yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Add posts and run an analysis to see insights
                    </p>
                    <Button
                      onClick={handleAnalyze}
                      disabled={posts.length === 0}
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Run Analysis
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  {analysis.engagement_summary && (
                    <div className="grid grid-cols-3 gap-4">
                      <Card>
                        <CardContent className="p-5 text-center">
                          <p className="text-3xl font-bold text-blue-600">
                            {analysis.engagement_summary.total_posts}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">Total Posts</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-5 text-center">
                          <p className="text-3xl font-bold text-green-600">
                            {Math.round(analysis.engagement_summary.avg_likes)}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">Avg Likes</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-5 text-center">
                          <p className="text-3xl font-bold text-purple-600">
                            {Math.round(analysis.engagement_summary.avg_comments)}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">Avg Comments</p>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Winning Patterns */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg text-green-700 flex items-center gap-2">
                          <Sparkles className="w-5 h-5" />
                          Winning Patterns
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.winning_patterns.map((p, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span className="text-green-500 mt-0.5">&#8226;</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Losing Patterns */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg text-red-700 flex items-center gap-2">
                          <Target className="w-5 h-5" />
                          Areas to Improve
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.losing_patterns.map((p, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span className="text-red-500 mt-0.5">&#8226;</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Hook Styles */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Zap className="w-5 h-5 text-yellow-500" />
                          Best Hook Styles
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.hook_styles.map((h, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span className="text-yellow-500 mt-0.5">&#8226;</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Recommendations */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Lightbulb className="w-5 h-5 text-blue-500" />
                          Recommendations
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.recommendations.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm">
                              <span className="text-blue-500 mt-0.5">&#8226;</span>
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Content Types */}
                  {analysis.content_types && analysis.content_types.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Content Type Performance</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-3">
                          {analysis.content_types.map((ct, i) => (
                            <div
                              key={i}
                              className={`px-4 py-2 rounded-full text-sm font-medium ${
                                ct.performance === "high"
                                  ? "bg-green-100 text-green-700"
                                  : ct.performance === "medium"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {ct.type}: {ct.performance}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Generate Tab */}
          {activeTab === "generate" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Content Ideas
                  </h1>
                  <p className="text-gray-500 mt-1">
                    AI-generated content ideas based on your analysis
                  </p>
                </div>
                <Button
                  onClick={handleGenerate}
                  disabled={ideasLoading}
                >
                  {ideasLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Lightbulb className="w-4 h-4 mr-2" />
                  )}
                  Generate Ideas
                </Button>
              </div>

              {ideasLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
                  <p className="text-gray-500">Generating content ideas...</p>
                </div>
              ) : ideas.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No ideas generated yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Run an analysis first, then generate content ideas
                    </p>
                    <Button onClick={handleGenerate} disabled={ideasLoading}>
                      <Lightbulb className="w-4 h-4 mr-2" />
                      Generate Ideas
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {ideas.map((idea, i) => (
                    <Card key={i} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              idea.estimated_engagement === "high"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {idea.estimated_engagement} engagement
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            {idea.content_type}
                          </span>
                        </div>
                        <CardTitle className="text-base mt-2">
                          {idea.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                              Hook
                            </p>
                            <p className="text-sm font-medium text-gray-800 italic">
                              &ldquo;{idea.hook}&rdquo;
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                              Outline
                            </p>
                            <p className="text-sm text-gray-600">
                              {idea.outline}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Next Post Tab */}
          {activeTab === "next-post" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Do This Next
                  </h1>
                  <p className="text-gray-500 mt-1">
                    Your single best next post, powered by AI
                  </p>
                </div>
                <Button
                  onClick={handleNextPost}
                  disabled={nextPostLoading}
                >
                  {nextPostLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Target className="w-4 h-4 mr-2" />
                  )}
                  Get Suggestion
                </Button>
              </div>

              {nextPostLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
                  <p className="text-gray-500">
                    Crafting your perfect next post...
                  </p>
                </div>
              ) : !nextPost ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No suggestion yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Run an analysis first, then get your next post suggestion
                    </p>
                    <Button
                      onClick={handleNextPost}
                      disabled={nextPostLoading}
                    >
                      <Target className="w-4 h-4 mr-2" />
                      Get Suggestion
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  {/* Main suggestion card */}
                  <Card className="border-blue-200 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium text-blue-600">
                          YOUR NEXT POST
                        </span>
                      </div>
                      <CardTitle className="text-xl">
                        {nextPost.content_idea}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-6">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                          Opening Hook (Copy & Paste)
                        </h4>
                        <div className="bg-gray-50 p-4 rounded-lg border">
                          <p className="text-lg font-medium text-gray-800 italic">
                            &ldquo;{nextPost.hook}&rdquo;
                          </p>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                          Post Structure
                        </h4>
                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                          {nextPost.structure}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                          Why This Will Work
                        </h4>
                        <p className="text-gray-600 leading-relaxed">
                          {nextPost.reasoning}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-3 rounded-lg">
                        <RefreshCw className="w-4 h-4" />
                        Best time to post: {nextPost.best_time_to_post}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
              <Card className="max-w-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Profile</CardTitle>
                  <CardDescription>
                    Set your name and niche for better AI recommendations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <Input
                        value={settingsName}
                        onChange={(e) => setSettingsName(e.target.value)}
                        placeholder="Your name"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Niche / Industry
                      </label>
                      <Input
                        value={settingsNiche}
                        onChange={(e) => setSettingsNiche(e.target.value)}
                        placeholder="e.g. SaaS, Marketing, AI, Fintech"
                      />
                      <p className="text-xs text-gray-500">
                        This helps the AI generate more relevant content ideas
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <Input value={user.email} disabled />
                    </div>
                    <Button type="submit" disabled={settingsSaving}>
                      {settingsSaving ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : null}
                      Save Settings
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
