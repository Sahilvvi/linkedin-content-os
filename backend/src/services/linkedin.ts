import { config } from "../config/env";

const LINKEDIN_AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const LINKEDIN_API_BASE = "https://api.linkedin.com/v2";
const LINKEDIN_REST_BASE = "https://api.linkedin.com/rest";
const LINKEDIN_VERSION = "202401";

// Scopes we request
const SCOPES = ["openid", "profile", "email", "w_member_social", "r_member_social"];

export function getLinkedInAuthUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.linkedinClientId,
    redirect_uri: config.linkedinRedirectUri,
    state,
    scope: SCOPES.join(" "),
  });

  return `${LINKEDIN_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string): Promise<{
  access_token: string;
  expires_in: number;
  id_token?: string;
}> {
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: config.linkedinClientId,
    client_secret: config.linkedinClientSecret,
    redirect_uri: config.linkedinRedirectUri,
  });

  const response = await fetch(LINKEDIN_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LinkedIn token exchange failed: ${error}`);
  }

  return response.json() as Promise<{ access_token: string; expires_in: number; id_token?: string }>;
}

export interface LinkedInProfile {
  sub: string;
  name: string;
  email: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
}

export async function getLinkedInProfile(accessToken: string): Promise<LinkedInProfile> {
  const response = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LinkedIn profile fetch failed: ${error}`);
  }

  return response.json() as Promise<LinkedInProfile>;
}

export interface LinkedInPostData {
  id: string;
  content: string;
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
}

export async function getLinkedInPosts(
  accessToken: string,
  authorUrn: string
): Promise<LinkedInPostData[]> {
  // Fetch posts using the Community Management Posts API
  const encodedUrn = encodeURIComponent(authorUrn);
  const response = await fetch(
    `${LINKEDIN_REST_BASE}/posts?author=${encodedUrn}&q=author&count=50`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "LinkedIn-Version": LINKEDIN_VERSION,
        "X-Restli-Protocol-Version": "2.0.0",
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    console.error("LinkedIn posts fetch error:", error);
    // Return empty array if posts API is not available (common without Community Management API access)
    return [];
  }

  const data = await response.json() as { elements?: Array<{ id: string; commentary?: string; createdAt?: number }> };
  const elements = data.elements || [];

  const posts: LinkedInPostData[] = [];

  for (const post of elements) {
    // Extract text content from the post
    const commentary = post.commentary || "";
    if (!commentary) continue;

    // Get social actions (likes, comments) for each post
    let likes = 0;
    let commentsCount = 0;
    let shares = 0;

    try {
      const socialResponse = await fetch(
        `${LINKEDIN_REST_BASE}/socialActions/${encodeURIComponent(post.id)}/`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "LinkedIn-Version": LINKEDIN_VERSION,
            "X-Restli-Protocol-Version": "2.0.0",
          },
        }
      );

      if (socialResponse.ok) {
        const socialData = await socialResponse.json() as {
          likesSummary?: { totalLikes?: number };
          commentsSummary?: { totalFirstLevelComments?: number };
          shareCount?: number;
        };
        likes = socialData.likesSummary?.totalLikes || 0;
        commentsCount = socialData.commentsSummary?.totalFirstLevelComments || 0;
        shares = socialData.shareCount || 0;
      }
    } catch {
      // Social actions may not be available for all posts
    }

    posts.push({
      id: post.id,
      content: commentary,
      likes,
      comments: commentsCount,
      shares,
      createdAt: post.createdAt
        ? new Date(post.createdAt).toISOString()
        : new Date().toISOString(),
    });
  }

  return posts;
}

export function isLinkedInConfigured(): boolean {
  return !!(config.linkedinClientId && config.linkedinClientSecret);
}
