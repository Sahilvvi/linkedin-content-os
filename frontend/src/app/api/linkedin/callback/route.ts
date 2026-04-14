import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import jwt from "jsonwebtoken";
import { exchangeCodeForToken, getLinkedInProfile } from "@/services/linkedin";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const { code, state } = await req.json();

    if (!code || !state) {
      return NextResponse.json({ error: "Authorization code and state are required" }, { status: 400 });
    }

    let statePayload: { userId: string };
    try {
      statePayload = jwt.verify(state, JWT_SECRET) as { userId: string };
    } catch {
      return NextResponse.json({ error: "Invalid or expired state token" }, { status: 400 });
    }

    if (statePayload.userId !== userId) {
      return NextResponse.json({ error: "State token does not match authenticated user" }, { status: 403 });
    }

    const tokenData = await exchangeCodeForToken(code);
    const profile = await getLinkedInProfile(tokenData.access_token);
    const tokenExpiry = new Date(Date.now() + tokenData.expires_in * 1000);

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        linkedinId: profile.sub,
        linkedinAccessToken: tokenData.access_token,
        linkedinTokenExpiry: tokenExpiry,
        linkedinProfileUrl: `https://www.linkedin.com/in/${profile.sub}`,
        linkedinProfilePic: profile.picture || null,
        linkedinHeadline: null,
        name: profile.name || undefined,
      },
      select: {
        id: true, email: true, name: true, niche: true,
        linkedinId: true, linkedinProfileUrl: true, linkedinProfilePic: true, linkedinHeadline: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user, message: "LinkedIn account connected successfully" });
  } catch (error) {
    console.error("LinkedIn callback error:", error);
    return NextResponse.json({ error: "Failed to connect LinkedIn account" }, { status: 500 });
  }
}
