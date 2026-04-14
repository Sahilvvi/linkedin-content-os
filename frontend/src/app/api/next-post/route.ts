import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import { suggestNextPost, AnalysisResult } from "@/services/ai";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const body = await req.json();
    const niche = body.niche || user?.niche || "general professional";

    const posts = await prisma.post.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (posts.length === 0) {
      return NextResponse.json({ error: "No posts found. Add some posts first." }, { status: 400 });
    }

    const latestAnalysis = await prisma.analysis.findFirst({
      where: { userId, type: "full" },
      orderBy: { createdAt: "desc" },
    });

    if (!latestAnalysis) {
      return NextResponse.json({
        error: "No analysis found. Please run an analysis first.",
      }, { status: 400 });
    }

    const postsData = posts.map((p) => ({
      content: p.content,
      likes: p.likes,
      comments: p.comments,
      shares: p.shares,
    }));

    const suggestion = await suggestNextPost(postsData, latestAnalysis.result as unknown as AnalysisResult, niche);

    await prisma.analysis.create({
      data: {
        userId,
        result: suggestion as object,
        type: "next-post",
      },
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error("Next post error:", error);
    return NextResponse.json({ error: "Failed to generate next post suggestion. Please try again." }, { status: 500 });
  }
}
