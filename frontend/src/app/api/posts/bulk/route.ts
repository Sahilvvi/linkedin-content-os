import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const { posts: postsData } = await req.json();

    if (!Array.isArray(postsData) || postsData.length === 0) {
      return NextResponse.json({ error: "An array of posts is required" }, { status: 400 });
    }

    const posts = await prisma.post.createMany({
      data: postsData.map((p: { content: string; likes?: number; comments?: number; shares?: number; postDate?: string }) => ({
        userId,
        content: p.content,
        likes: p.likes || 0,
        comments: p.comments || 0,
        shares: p.shares || 0,
        postDate: p.postDate ? new Date(p.postDate) : null,
      })),
    });

    return NextResponse.json({ count: posts.count }, { status: 201 });
  } catch (error) {
    console.error("Bulk create posts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
