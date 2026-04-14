import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import { analyzeContent } from "@/services/ai";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const posts = await prisma.post.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (posts.length === 0) {
      return NextResponse.json({ error: "No posts found. Add some posts first before analyzing." }, { status: 400 });
    }

    const postsData = posts.map((p) => ({
      content: p.content,
      likes: p.likes,
      comments: p.comments,
      shares: p.shares,
    }));

    const result = await analyzeContent(postsData);

    const analysis = await prisma.analysis.create({
      data: {
        userId,
        result: result as object,
        type: "full",
      },
    });

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json({ error: "Failed to analyze content. Please try again." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const analysis = await prisma.analysis.findFirst({
      where: { userId, type: "full" },
      orderBy: { createdAt: "desc" },
    });

    if (!analysis) {
      return NextResponse.json({ error: "No analysis found. Run an analysis first." }, { status: 404 });
    }

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Get analysis error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
