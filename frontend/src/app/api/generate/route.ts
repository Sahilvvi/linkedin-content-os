import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/auth-helpers";
import { generateContentIdeas, AnalysisResult } from "@/services/ai";

export async function POST(req: NextRequest) {
  const userId = getUserIdFromRequest(req);
  if (!userId) return unauthorizedResponse();

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const body = await req.json();
    const niche = body.niche || user?.niche || "general professional";

    const latestAnalysis = await prisma.analysis.findFirst({
      where: { userId, type: "full" },
      orderBy: { createdAt: "desc" },
    });

    if (!latestAnalysis) {
      return NextResponse.json({
        error: "No analysis found. Please run an analysis first before generating content.",
      }, { status: 400 });
    }

    const analysisResult = latestAnalysis.result as unknown as AnalysisResult;
    const ideas = await generateContentIdeas(analysisResult, niche);

    await prisma.analysis.create({
      data: {
        userId,
        result: ideas as object,
        type: "generation",
      },
    });

    return NextResponse.json({ ideas });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: "Failed to generate content ideas. Please try again." }, { status: 500 });
  }
}
