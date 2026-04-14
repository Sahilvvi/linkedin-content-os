import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        linkedinId: null,
        linkedinAccessToken: null,
        linkedinTokenExpiry: null,
        linkedinProfileUrl: null,
        linkedinProfilePic: null,
        linkedinHeadline: null,
      },
    });

    return NextResponse.json({ message: "LinkedIn account disconnected successfully" });
  } catch (error) {
    console.error("LinkedIn disconnect error:", error);
    return NextResponse.json({ error: "Failed to disconnect LinkedIn account" }, { status: 500 });
  }
}
