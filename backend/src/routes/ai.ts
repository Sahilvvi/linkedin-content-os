import { Router, Response } from "express";
import prisma from "../config/database";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { analyzeContent, generateContentIdeas, suggestNextPost } from "../services/ai";

const router = Router();

// POST /analyze - Trigger AI analysis of user's posts
router.post("/analyze", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const posts = await prisma.post.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });

    if (posts.length === 0) {
      res.status(400).json({ error: "No posts found. Add some posts first before analyzing." });
      return;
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
        userId: req.userId!,
        result: result as any,
        type: "full",
      },
    });

    res.json({ analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: "Failed to analyze content. Please try again." });
  }
});

// GET /analyze - Get latest analysis
router.get("/analyze", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const analysis = await prisma.analysis.findFirst({
      where: { userId: req.userId, type: "full" },
      orderBy: { createdAt: "desc" },
    });

    if (!analysis) {
      res.status(404).json({ error: "No analysis found. Run an analysis first." });
      return;
    }

    res.json({ analysis });
  } catch (error) {
    console.error("Get analysis error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /analyze/history - Get all analyses
router.get("/analyze/history", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const analyses = await prisma.analysis.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });

    res.json({ analyses });
  } catch (error) {
    console.error("Get analyses error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /generate - Generate content ideas
router.post("/generate", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    const niche = req.body.niche || user?.niche || "general professional";

    // Get latest analysis
    const latestAnalysis = await prisma.analysis.findFirst({
      where: { userId: req.userId, type: "full" },
      orderBy: { createdAt: "desc" },
    });

    if (!latestAnalysis) {
      res.status(400).json({
        error: "No analysis found. Please run an analysis first before generating content.",
      });
      return;
    }

    const analysisResult = latestAnalysis.result as any;
    const ideas = await generateContentIdeas(analysisResult, niche);

    // Store generation result
    await prisma.analysis.create({
      data: {
        userId: req.userId!,
        result: ideas as any,
        type: "generation",
      },
    });

    res.json({ ideas });
  } catch (error) {
    console.error("Generate error:", error);
    res.status(500).json({ error: "Failed to generate content ideas. Please try again." });
  }
});

// POST /next-post - Get the single best next post suggestion
router.post("/next-post", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    const niche = req.body.niche || user?.niche || "general professional";

    const posts = await prisma.post.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });

    if (posts.length === 0) {
      res.status(400).json({ error: "No posts found. Add some posts first." });
      return;
    }

    const latestAnalysis = await prisma.analysis.findFirst({
      where: { userId: req.userId, type: "full" },
      orderBy: { createdAt: "desc" },
    });

    if (!latestAnalysis) {
      res.status(400).json({
        error: "No analysis found. Please run an analysis first.",
      });
      return;
    }

    const postsData = posts.map((p) => ({
      content: p.content,
      likes: p.likes,
      comments: p.comments,
      shares: p.shares,
    }));

    const suggestion = await suggestNextPost(postsData, latestAnalysis.result as any, niche);

    // Store the suggestion
    await prisma.analysis.create({
      data: {
        userId: req.userId!,
        result: suggestion as any,
        type: "next-post",
      },
    });

    res.json({ suggestion });
  } catch (error) {
    console.error("Next post error:", error);
    res.status(500).json({ error: "Failed to generate next post suggestion. Please try again." });
  }
});

export default router;
