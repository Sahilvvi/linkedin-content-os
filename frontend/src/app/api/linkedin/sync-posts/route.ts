import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import { getLinkedInPosts } from "@/services/linkedin";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        linkedinId: true,
        linkedinAccessToken: true,
        linkedinTokenExpiry: true,
      },
    });

    if (!user || !user.linkedinId || !user.linkedinAccessToken) {
      return NextResponse.json({ error: "LinkedIn account not connected. Please connect first." }, { status: 400 });
    }

    if (user.linkedinTokenExpiry && new Date() > user.linkedinTokenExpiry) {
      return NextResponse.json({ error: "LinkedIn token expired. Please reconnect your account." }, { status: 401 });
    }

    const authorUrn = `urn:li:person:${user.linkedinId}`;
    const linkedInPosts = await getLinkedInPosts(user.linkedinAccessToken, authorUrn);

    if (linkedInPosts.length === 0) {
      return NextResponse.json({
        message: "No posts found or LinkedIn Posts API access not available.",
        imported: 0,
        total: 0,
      });
    }

    let imported = 0;
    for (const post of linkedInPosts) {
      const exists = await prisma.post.findUnique({
        where: { linkedinPostId: post.id },
      });

      if (!exists) {
        await prisma.post.create({
          data: {
            userId,
            content: post.content,
            likes: post.likes,
            comments: post.comments,
            shares: post.shares,
            postDate: new Date(post.createdAt),
            linkedinPostId: post.id,
            source: "linkedin",
          },
        });
        imported++;
      }
    }

    return NextResponse.json({
      message: `Successfully imported ${imported} new posts from LinkedIn`,
      imported,
      total: linkedInPosts.length,
    });
  } catch (error) {
    console.error("LinkedIn sync error:", error);
    return NextResponse.json({ error: "Failed to sync posts from LinkedIn" }, { status: 500 });
  }
}
