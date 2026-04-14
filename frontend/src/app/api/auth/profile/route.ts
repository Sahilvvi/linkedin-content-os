import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";

export async function PUT(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const { name, niche } = await req.json();

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(niche !== undefined && { niche }),
      },
      select: {
        id: true, email: true, name: true, niche: true,
        linkedinId: true, linkedinProfileUrl: true, linkedinProfilePic: true, linkedinHeadline: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
