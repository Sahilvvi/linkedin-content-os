"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PenTool, Loader2, Sparkles, Copy, Check, Image, FileText, Wand2, ArrowRight } from "lucide-react";
import { AnimatedCard } from "./AnimatedCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface GeneratedPost {
  title: string;
  content: string;
  hashtags: string[];
  format: string;
}

export default function ContentCreation() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [referenceContent, setReferenceContent] = useState("");
  const [imageDescription, setImageDescription] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [selectedFormat, setSelectedFormat] = useState("text");

  const formats = [
    { id: "text", label: "Text Post", icon: FileText },
    { id: "carousel", label: "Carousel", icon: Image },
    { id: "story", label: "Story Post", icon: PenTool },
  ];

  const tones = [
    { id: "professional", label: "Professional" },
    { id: "casual", label: "Casual" },
    { id: "inspirational", label: "Inspirational" },
    { id: "educational", label: "Educational" },
    { id: "controversial", label: "Bold / Controversial" },
  ];

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const mockPosts: GeneratedPost[] = [
        {
          title: "Version 1 — Story-Driven",
          content: `${topic ? `I spent 6 months obsessing over ${topic}.\n\n` : "I spent 6 months obsessing over this one thing.\n\n"}Here's what nobody tells you:\n\nMost people fail because they focus on the wrong metrics.\n\nThey chase vanity numbers instead of real impact.\n\nHere's the framework I discovered:\n\n1. Start with the problem, not the solution\n2. Validate with 10 real conversations\n3. Build the minimum viable version\n4. Measure what actually matters\n5. Iterate based on feedback, not assumptions\n\nThe result?\n\n→ 3x more engagement\n→ 2x faster growth\n→ 50% less wasted effort\n\nThe best strategy is the one you actually execute.\n\nWhat's your biggest challenge with ${topic || "this"}? Drop it below 👇`,
          hashtags: ["#LinkedIn", "#ContentStrategy", "#Growth", "#PersonalBranding", "#Entrepreneurship"],
          format: "text",
        },
        {
          title: "Version 2 — Data-Driven",
          content: `I analyzed 500+ ${topic || "LinkedIn"} posts.\n\nHere's the data nobody shares:\n\n📊 Posts with personal stories get 2.3x more comments\n📊 Questions in the last line boost engagement by 47%\n📊 Posts under 150 words get 18% more reach\n📊 Posting Tuesday-Thursday gets 23% more impressions\n📊 Using 3-5 hashtags outperforms 10+ hashtags\n\nBut here's the real insight:\n\nConsistency beats virality. Every. Single. Time.\n\nThe creators who post 4x/week for 6 months outperform those who go viral once.\n\n♻️ Repost if this resonates\n💬 Comment your favorite insight`,
          hashtags: ["#DataDriven", "#LinkedInTips", "#ContentMarketing", "#Analytics", "#Growth"],
          format: "text",
        },
        {
          title: "Version 3 — Contrarian Take",
          content: `Unpopular opinion:\n\n${topic ? `Most ${topic} advice on LinkedIn is recycled garbage.` : "Most LinkedIn advice is recycled garbage."}\n\nHere's what actually works in 2024:\n\n❌ Don't follow trending formats blindly\n✅ DO study what works for YOUR audience\n\n❌ Don't post 5x a day\n✅ DO post 3-4x a week with substance\n\n❌ Don't use AI to write everything\n✅ DO use AI to enhance your authentic voice\n\n❌ Don't chase followers\n✅ DO build genuine relationships\n\nThe best creators aren't the ones with the most followers.\n\nThey're the ones whose DMs are full of "your post changed my perspective."\n\nAgree or disagree? I'd love to hear your take 👇`,
          hashtags: ["#HotTake", "#LinkedInGrowth", "#AuthenticContent", "#PersonalBrand", "#RealTalk"],
          format: "text",
        },
      ];
      setGeneratedPosts(mockPosts);
      setGenerating(false);
    }, 2000);
  };

  const copyContent = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-900 via-pink-800 to-rose-900 bg-clip-text text-transparent">
          Content Creation
        </h1>
        <p className="text-gray-500 mt-1 sm:mt-2 text-sm sm:text-base">Create LinkedIn posts based on competitor analysis and your style</p>
      </motion.div>

      {/* Creation Form */}
      <AnimatedCard className="p-5 sm:p-8">
        <div className="space-y-6">
          {/* Topic */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">What do you want to write about?</label>
            <Input
              placeholder="e.g., AI in marketing, startup fundraising, career growth..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="text-base py-3"
            />
          </div>

          {/* Format Selection */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">Post Format</label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {formats.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFormat(f.id)}
                  className={`p-3 sm:p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-1 sm:gap-2 ${
                    selectedFormat === f.id
                      ? "border-pink-500 bg-pink-50 text-pink-700"
                      : "border-gray-100 bg-white text-gray-600 hover:border-gray-200"
                  }`}
                >
                  <f.icon className="w-5 h-5" />
                  <span className="text-xs sm:text-sm font-medium">{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tone */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">Tone</label>
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTone(t.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    tone === t.id
                      ? "bg-pink-500 text-white border-pink-500 shadow-lg shadow-pink-200"
                      : "bg-white text-gray-600 border-gray-200 hover:border-pink-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reference Content */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Reference Content <span className="text-gray-400 font-normal">(optional — paste a competitor&apos;s post)</span>
            </label>
            <Textarea
              placeholder="Paste a competitor's post here and we'll create similar content in your voice..."
              value={referenceContent}
              onChange={(e) => setReferenceContent(e.target.value)}
              rows={3}
            />
          </div>

          {/* Image Description */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Image Description <span className="text-gray-400 font-normal">(optional — describe image to include)</span>
            </label>
            <Input
              placeholder="e.g., Professional headshot with text overlay, infographic..."
              value={imageDescription}
              onChange={(e) => setImageDescription(e.target.value)}
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={generating || !topic.trim()}
            className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white rounded-xl px-8 py-3 shadow-lg shadow-pink-200 w-full md:w-auto"
          >
            {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
            Generate Content
          </Button>
        </div>
      </AnimatedCard>

      {/* Generated Posts */}
      {generating && (
        <div className="flex flex-col items-center py-16">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-xl shadow-pink-200">
              <Wand2 className="w-8 h-8 text-white" />
            </div>
          </motion.div>
          <p className="text-gray-500 mt-6 text-lg">Creating your content...</p>
        </div>
      )}

      {generatedPosts.length > 0 && !generating && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-900">Generated Versions</h2>
          {generatedPosts.map((post, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="rounded-2xl bg-white border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <div className="bg-gradient-to-r from-pink-50 to-rose-50 px-6 py-4 border-b border-pink-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white font-bold text-sm">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold text-gray-900">{post.title}</h3>
                </div>
                <button
                  onClick={() => copyContent(post.content, i)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-gray-50 text-sm font-medium text-gray-600 transition-colors border border-gray-200 shadow-sm"
                >
                  {copiedIdx === i ? <><Check className="w-4 h-4 text-emerald-500" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy</>}
                </button>
              </div>
              <div className="p-6">
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 mb-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{post.content}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.hashtags.map((tag, j) => (
                    <span key={j} className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
