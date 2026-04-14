import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import jwt from "jsonwebtoken";
import { getLinkedInAuthUrl, isLinkedInConfigured } from "@/services/linkedin";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export async function GET(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    if (!isLinkedInConfigured()) {
      return NextResponse.json({
        error: "LinkedIn OAuth is not configured. Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET.",
        configured: false,
      }, { status: 400 });
    }

    const state = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "10m" });
    const authUrl = getLinkedInAuthUrl(state);

    return NextResponse.json({ authUrl, configured: true });
  } catch (error) {
    console.error("LinkedIn auth URL error:", error);
    return NextResponse.json({ error: "Failed to generate LinkedIn auth URL" }, { status: 500 });
  }
}
