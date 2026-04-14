import OpenAI from "openai";
import { config } from "../config/env";

const openai = new OpenAI({
  apiKey: config.openaiApiKey,
});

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

export async function analyzeContent(posts: PostData[]): Promise<AnalysisResult> {
  const postsText = posts
    .map(
      (p, i) =>
        `Post ${i + 1}:\nContent: ${p.content}\nLikes: ${p.likes} | Comments: ${p.comments} | Shares: ${p.shares}`
    )
    .join("\n\n");

  const completion = await openai.chat.completions.create({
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

export async function generateContentIdeas(
  analysisResult: AnalysisResult,
  niche: string
): Promise<GeneratedContent> {
  const completion = await openai.chat.completions.create({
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
  const recentPosts = posts.slice(0, 5).map((p) => p.content).join("\n---\n");

  const completion = await openai.chat.completions.create({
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
