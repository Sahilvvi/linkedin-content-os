import { Router, Response } from "express";
import prisma from "../config/database";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// POST /posts - Store a LinkedIn post manually
router.post("/", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content, likes, comments, shares, postDate } = req.body;

    if (!content) {
      res.status(400).json({ error: "Post content is required" });
      return;
    }

    const post = await prisma.post.create({
      data: {
        userId: req.userId!,
        content,
        likes: likes || 0,
        comments: comments || 0,
        shares: shares || 0,
        postDate: postDate ? new Date(postDate) : null,
      },
    });

    res.status(201).json({ post });
  } catch (error) {
    console.error("Create post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /posts - Fetch all user posts
router.get("/", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.post.count({ where: { userId: req.userId } }),
    ]);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /posts/:id - Fetch a single post
router.get("/:id", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const postId = req.params.id as string;
    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        userId: req.userId,
      },
    });

    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    res.json({ post });
  } catch (error) {
    console.error("Get post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /posts/:id - Update a post
router.put("/:id", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const postId = req.params.id as string;
    const existing = await prisma.post.findFirst({
      where: { id: postId, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const { content, likes, comments, shares, postDate } = req.body;

    const post = await prisma.post.update({
      where: { id: postId },
      data: {
        ...(content !== undefined && { content }),
        ...(likes !== undefined && { likes }),
        ...(comments !== undefined && { comments }),
        ...(shares !== undefined && { shares }),
        ...(postDate !== undefined && { postDate: postDate ? new Date(postDate) : null }),
      },
    });

    res.json({ post });
  } catch (error) {
    console.error("Update post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /posts/:id - Delete a post
router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const postId = req.params.id as string;
    const existing = await prisma.post.findFirst({
      where: { id: postId, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    await prisma.post.delete({ where: { id: postId } });

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Delete post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /posts/bulk - Store multiple posts at once
router.post("/bulk", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { posts: postsData } = req.body;

    if (!Array.isArray(postsData) || postsData.length === 0) {
      res.status(400).json({ error: "An array of posts is required" });
      return;
    }

    const posts = await prisma.post.createMany({
      data: postsData.map((p: { content: string; likes?: number; comments?: number; shares?: number; postDate?: string }) => ({
        userId: req.userId!,
        content: p.content,
        likes: p.likes || 0,
        comments: p.comments || 0,
        shares: p.shares || 0,
        postDate: p.postDate ? new Date(p.postDate) : null,
      })),
    });

    res.status(201).json({ count: posts.count });
  } catch (error) {
    console.error("Bulk create posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
