import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import { isLinkedInConfigured } from "@/services/linkedin";

export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        linkedinId: true,
        linkedinProfileUrl: true,
        linkedinProfilePic: true,
        linkedinHeadline: true,
        linkedinTokenExpiry: true,
      },
    });

    if (!user || !user.linkedinId) {
      return NextResponse.json({ connected: false, configured: isLinkedInConfigured() });
    }

    const tokenExpired = user.linkedinTokenExpiry
      ? new Date() > user.linkedinTokenExpiry
      : true;

    return NextResponse.json({
      connected: true,
      configured: isLinkedInConfigured(),
      tokenExpired,
      profile: {
        linkedinId: user.linkedinId,
        profileUrl: user.linkedinProfileUrl,
        profilePic: user.linkedinProfilePic,
        headline: user.linkedinHeadline,
      },
    });
  } catch (error) {
    console.error("LinkedIn status error:", error);
    return NextResponse.json({ error: "Failed to check LinkedIn status" }, { status: 500 });
  }
}
