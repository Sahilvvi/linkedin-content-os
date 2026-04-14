import { Router, Response } from "express";
import prisma from "../config/database";
import { config } from "../config/env";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import jwt from "jsonwebtoken";
import {
  getLinkedInAuthUrl,
  exchangeCodeForToken,
  getLinkedInProfile,
  getLinkedInPosts,
  isLinkedInConfigured,
} from "../services/linkedin";

const router = Router();

// GET /linkedin/auth-url - Get LinkedIn OAuth authorization URL
router.get("/auth-url", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!isLinkedInConfigured()) {
      res.status(400).json({
        error: "LinkedIn OAuth is not configured. Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET.",
        configured: false,
      });
      return;
    }

    // Use the JWT token as state to identify the user on callback
    const state = jwt.sign({ userId: req.userId }, config.jwtSecret, { expiresIn: "10m" });
    const authUrl = getLinkedInAuthUrl(state);

    res.json({ authUrl, configured: true });
  } catch (error) {
    console.error("LinkedIn auth URL error:", error);
    res.status(500).json({ error: "Failed to generate LinkedIn auth URL" });
  }
});

// POST /linkedin/callback - Handle LinkedIn OAuth callback
router.post("/callback", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { code, state } = req.body;

    if (!code || !state) {
      res.status(400).json({ error: "Authorization code and state are required" });
      return;
    }

    // Verify state token
    let statePayload: { userId: string };
    try {
      statePayload = jwt.verify(state, config.jwtSecret) as { userId: string };
    } catch {
      res.status(400).json({ error: "Invalid or expired state token" });
      return;
    }

    // Verify the state userId matches the authenticated user
    if (statePayload.userId !== req.userId) {
      res.status(403).json({ error: "State token does not match authenticated user" });
      return;
    }

    // Exchange code for token
    const tokenData = await exchangeCodeForToken(code);

    // Get LinkedIn profile
    const profile = await getLinkedInProfile(tokenData.access_token);

    // Calculate token expiry
    const tokenExpiry = new Date(Date.now() + tokenData.expires_in * 1000);

    // Update user with LinkedIn data
    const user = await prisma.user.update({
      where: { id: req.userId },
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
        id: true,
        email: true,
        name: true,
        niche: true,
        linkedinId: true,
        linkedinProfileUrl: true,
        linkedinProfilePic: true,
        linkedinHeadline: true,
        createdAt: true,
      },
    });

    res.json({
      user,
      message: "LinkedIn account connected successfully",
    });
  } catch (error) {
    console.error("LinkedIn callback error:", error);
    res.status(500).json({ error: "Failed to connect LinkedIn account" });
  }
});

// GET /linkedin/status - Check LinkedIn connection status
router.get("/status", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        linkedinId: true,
        linkedinProfileUrl: true,
        linkedinProfilePic: true,
        linkedinHeadline: true,
        linkedinTokenExpiry: true,
      },
    });

    if (!user || !user.linkedinId) {
      res.json({
        connected: false,
        configured: isLinkedInConfigured(),
      });
      return;
    }

    const tokenExpired = user.linkedinTokenExpiry
      ? new Date() > user.linkedinTokenExpiry
      : true;

    res.json({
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
    res.status(500).json({ error: "Failed to check LinkedIn status" });
  }
});

// POST /linkedin/sync-posts - Import posts from LinkedIn
router.post("/sync-posts", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        linkedinId: true,
        linkedinAccessToken: true,
        linkedinTokenExpiry: true,
      },
    });

    if (!user || !user.linkedinId || !user.linkedinAccessToken) {
      res.status(400).json({ error: "LinkedIn account not connected. Please connect first." });
      return;
    }

    if (user.linkedinTokenExpiry && new Date() > user.linkedinTokenExpiry) {
      res.status(401).json({ error: "LinkedIn token expired. Please reconnect your account." });
      return;
    }

    const authorUrn = `urn:li:person:${user.linkedinId}`;
    const linkedInPosts = await getLinkedInPosts(user.linkedinAccessToken, authorUrn);

    if (linkedInPosts.length === 0) {
      res.json({
        message: "No posts found or LinkedIn Posts API access not available. You may need the Community Management API product enabled on your LinkedIn app.",
        imported: 0,
        total: 0,
      });
      return;
    }

    // Import posts that don't already exist
    let imported = 0;
    for (const post of linkedInPosts) {
      const exists = await prisma.post.findUnique({
        where: { linkedinPostId: post.id },
      });

      if (!exists) {
        await prisma.post.create({
          data: {
            userId: req.userId!,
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

    res.json({
      message: `Successfully imported ${imported} new posts from LinkedIn`,
      imported,
      total: linkedInPosts.length,
    });
  } catch (error) {
    console.error("LinkedIn sync error:", error);
    res.status(500).json({ error: "Failed to sync posts from LinkedIn" });
  }
});

// POST /linkedin/disconnect - Disconnect LinkedIn account
router.post("/disconnect", authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.user.update({
      where: { id: req.userId },
      data: {
        linkedinId: null,
        linkedinAccessToken: null,
        linkedinTokenExpiry: null,
        linkedinProfileUrl: null,
        linkedinProfilePic: null,
        linkedinHeadline: null,
      },
    });

    res.json({ message: "LinkedIn account disconnected successfully" });
  } catch (error) {
    console.error("LinkedIn disconnect error:", error);
    res.status(500).json({ error: "Failed to disconnect LinkedIn account" });
  }
});

export default router;
