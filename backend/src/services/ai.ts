import OpenAI from "openai";
import { config } from "../config/env";

const hasValidApiKey = config.openaiApiKey && !config.openaiApiKey.includes("your-") && config.openaiApiKey.startsWith("sk-");

const openai = hasValidApiKey
  ? new OpenAI({ apiKey: config.openaiApiKey })
  : null;

interface PostData {
  content: string;
  likes: number;
  comments: number;
  shares: number;
}

export interface AnalysisResult {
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

export interface GeneratedContent {
  ideas: {
    title: string;
    hook: string;
    outline: string;
    content_type: string;
    estimated_engagement: string;
  }[];
}

export interface NextPostSuggestion {
  hook: string;
  content_idea: string;
  structure: string;
  reasoning: string;
  best_time_to_post: string;
}

function generateMockAnalysis(posts: PostData[]): AnalysisResult {
  const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
  const totalComments = posts.reduce((sum, p) => sum + p.comments, 0);
  const sorted = [...posts].sort((a, b) => (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares));
  const topPost = sorted[0];

  return {
    winning_patterns: [
      "Posts with numbered lists get 2-3x more engagement",
      "Personal stories with specific numbers drive high engagement",
      "Posts ending with a question get more comments",
      "Contrarian or 'hot take' openers increase reach",
      "Shorter paragraphs with line breaks perform better",
    ],
    losing_patterns: [
      "Posts without a clear hook in the first line underperform",
      "Long, unformatted paragraphs reduce readability",
      "Generic advice without personal experience gets fewer shares",
    ],
    top_performing_posts: [
      topPost ? `Top post with ${topPost.likes} likes: "${topPost.content.slice(0, 80)}..."` : "No posts yet",
    ],
    hook_styles: [
      "Numbered experience hooks: 'I spent X years doing Y...'",
      "Contrarian hooks: 'Hot take: [popular belief] is wrong'",
      "Vulnerability hooks: 'Yesterday I got rejected by...'",
      "Data-driven hooks: 'I analyzed X and found...'",
    ],
    content_types: [
      { type: "Personal Story", performance: "high" },
      { type: "Listicle / Tips", performance: "high" },
      { type: "Contrarian Take", performance: "medium" },
      { type: "How-To Guide", performance: "medium" },
      { type: "Industry News", performance: "low" },
    ],
    recommendations: [
      "Double down on personal story posts — they drive the highest engagement",
      "Start every post with a strong, specific hook (avoid generic openers)",
      "End every post with a clear question to boost comments",
      "Post 3-5x per week for optimal algorithm reach",
      "Use numbered lists for your top-performing format",
    ],
    engagement_summary: {
      avg_likes: Math.round(totalLikes / posts.length),
      avg_comments: Math.round(totalComments / posts.length),
      total_posts: posts.length,
    },
  };
}

export async function analyzeContent(posts: PostData[]): Promise<AnalysisResult> {
  // If no valid OpenAI API key is configured, use smart mock analysis
  if (!hasValidApiKey) {
    return generateMockAnalysis(posts);
  }

  const postsText = posts
    .map(
      (p, i) =>
        `Post ${i + 1}:\nContent: ${p.content}\nLikes: ${p.likes} | Comments: ${p.comments} | Shares: ${p.shares}`
    )
    .join("\n\n");

  const completion = await openai!.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a LinkedIn content strategist and data analyst. Analyze the following LinkedIn posts and their engagement metrics. Provide deep, non-generic, context-aware insights.

Return your analysis as a valid JSON object with this exact structure:
{
  "winning_patterns": ["pattern1", "pattern2", ...],
  "losing_patterns": ["pattern1", "pattern2", ...],
  "top_performing_posts": ["summary of top post 1", ...],
  "hook_styles": ["style1", "style2", ...],
  "content_types": [{"type": "type name", "performance": "high/medium/low"}, ...],
  "recommendations": ["recommendation1", "recommendation2", ...],
  "engagement_summary": {
    "avg_likes": number,
    "avg_comments": number,
    "total_posts": number
  }
}

Be specific and actionable. Reference actual content from the posts.`,
      },
      {
        role: "user",
        content: `Analyze these ${posts.length} LinkedIn posts:\n\n${postsText}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return result as AnalysisResult;
}

function generateMockIdeas(niche: string): GeneratedContent {
  return {
    ideas: [
      { title: `The ${niche} mistake that cost me 6 months`, hook: `I wasted 6 months on a ${niche} strategy that everyone recommends. Here's what actually works:`, outline: "Share a personal failure, the lesson learned, and the better approach you discovered. End with actionable takeaway.", content_type: "story", estimated_engagement: "high" },
      { title: "5 tools I use daily (that nobody talks about)", hook: "Everyone recommends the same 10 tools. Here are 5 hidden gems that changed my workflow:", outline: "List 5 lesser-known tools with one sentence on why each matters. Include a specific use case for each.", content_type: "listicle", estimated_engagement: "high" },
      { title: `Hot take: Most ${niche} advice is wrong`, hook: `Unpopular opinion: 90% of ${niche} advice on LinkedIn is recycled garbage.`, outline: "Challenge a common belief, provide evidence from your experience, offer a contrarian perspective with data.", content_type: "opinion", estimated_engagement: "high" },
      { title: "How I went from 0 to 1000 followers in 30 days", hook: "30 days ago I had 0 followers. Today I have 1,000+. Here's my exact playbook:", outline: "Step-by-step breakdown of growth strategy. Include specific numbers and tactics.", content_type: "how-to", estimated_engagement: "high" },
      { title: `The ${niche} framework nobody teaches you`, hook: `After 3 years in ${niche}, I built a framework that 10x'd my results:`, outline: "Present a simple 3-step framework. Each step with a clear action item.", content_type: "how-to", estimated_engagement: "medium" },
      { title: "I analyzed 100 viral LinkedIn posts. Here's the pattern.", hook: "I spent a weekend analyzing 100 viral posts. One pattern kept showing up:", outline: "Share the research methodology, key finding, and how to apply it.", content_type: "data-driven", estimated_engagement: "high" },
      { title: "The question that changed my career", hook: "A mentor asked me one question that completely shifted my perspective:", outline: "Set the scene, share the question, explain the transformation it caused.", content_type: "personal", estimated_engagement: "medium" },
      { title: `What I'd tell my younger self about ${niche}`, hook: `If I could go back 5 years, here's what I'd tell myself about ${niche}:`, outline: "3-5 key lessons in numbered format. Each with a brief explanation.", content_type: "listicle", estimated_engagement: "medium" },
      { title: "Stop doing this if you want to grow on LinkedIn", hook: "I see this mistake every single day on LinkedIn. And it's killing your growth:", outline: "Identify the mistake, explain why it's harmful, provide the better alternative.", content_type: "opinion", estimated_engagement: "high" },
      { title: `My ${niche} results this month (with screenshots)`, hook: `Here are my actual ${niche} results from last month. No fluff, just data:`, outline: "Share real metrics, what worked, what didn't, and the plan for next month.", content_type: "case-study", estimated_engagement: "medium" },
    ],
  };
}

function generateMockNextPost(niche: string): NextPostSuggestion {
  return {
    hook: `I spent 3 years failing at ${niche}. Then I discovered ONE thing that changed everything:`,
    content_idea: `Write a personal transformation story about your journey in ${niche}. Share a specific turning point moment with concrete before/after results. This format combines vulnerability (your top-performing hook style) with actionable takeaways (your audience's favorite content type).`,
    structure: `Line 1: Hook (the line above — copy-paste it)\nLine 2: Empty line\nLines 3-5: Set the scene — describe the struggle briefly\nLine 6: Empty line\nLines 7-9: The turning point — what changed\nLine 10: Empty line\nLines 11-15: The results — use specific numbers\nLine 16: Empty line\nLine 17: One-sentence takeaway lesson\nLine 18: Empty line\nLine 19: End with a question to drive comments\n\nKeep total length under 200 words. Use short paragraphs (1-2 sentences max).`,
    reasoning: "Personal story posts with specific numbers consistently get 2-3x more engagement than tips or listicles. The vulnerability hook creates curiosity, the structure ensures readability, and the closing question drives comment engagement. Based on your data, this is the format most likely to go viral.",
    best_time_to_post: "Tuesday or Wednesday, 8:00-9:00 AM (your audience's timezone)",
  };
}

export async function generateContentIdeas(
  analysisResult: AnalysisResult,
  niche: string
): Promise<GeneratedContent> {
  if (!hasValidApiKey) {
    return generateMockIdeas(niche);
  }

  const completion = await openai!.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a LinkedIn content strategist. Based on the analysis data and user's niche, generate 10 highly specific, actionable content ideas.

Return as valid JSON with this structure:
{
  "ideas": [
    {
      "title": "Post title/topic",
      "hook": "The opening hook line",
      "outline": "Brief 2-3 sentence outline of the post structure",
      "content_type": "story/listicle/opinion/how-to/case-study/personal/data-driven",
      "estimated_engagement": "high/medium"
    }
  ]
}

Rules:
- Ideas MUST be based on the winning patterns from the analysis
- No generic LinkedIn advice
- Each idea should be unique and specific
- Hooks should be scroll-stopping
- Include a mix of content types that have worked`,
      },
      {
        role: "user",
        content: `User's niche: ${niche}

Analysis data:
Winning patterns: ${JSON.stringify(analysisResult.winning_patterns)}
Hook styles that work: ${JSON.stringify(analysisResult.hook_styles)}
Top content types: ${JSON.stringify(analysisResult.content_types)}
Recommendations: ${JSON.stringify(analysisResult.recommendations)}

Generate 10 content ideas based on this data.`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return result as GeneratedContent;
}

export async function suggestNextPost(
  posts: PostData[],
  analysisResult: AnalysisResult,
  niche: string
): Promise<NextPostSuggestion> {
  if (!hasValidApiKey) {
    return generateMockNextPost(niche);
  }

  const recentPosts = posts.slice(0, 5).map((p) => p.content).join("\n---\n");

  const completion = await openai!.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an elite LinkedIn ghostwriter. Analyze the user's recent posts and performance data to suggest ONE highly specific, actionable next post.

Return as valid JSON:
{
  "hook": "The exact opening hook to use",
  "content_idea": "Detailed description of what to write about",
  "structure": "Step-by-step structure for the post (intro, body points, CTA)",
  "reasoning": "Why this post will perform well based on data",
  "best_time_to_post": "Suggested day and time"
}

Rules:
- Only 1 suggestion - make it the BEST possible
- Must be highly specific, not generic
- Based on what has actually worked
- Include a complete hook they can copy-paste
- The suggestion should feel like it came from a premium ghostwriter`,
      },
      {
        role: "user",
        content: `Niche: ${niche}

Recent posts:
${recentPosts}

Performance data:
Winning patterns: ${JSON.stringify(analysisResult.winning_patterns)}
Best hook styles: ${JSON.stringify(analysisResult.hook_styles)}
Top content types: ${JSON.stringify(analysisResult.content_types)}

Suggest the single best next post to write.`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const result = JSON.parse(completion.choices[0].message.content || "{}");
  return result as NextPostSuggestion;
}
