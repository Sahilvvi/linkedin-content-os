const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface FetchOptions extends RequestInit {
  token?: string;
}

async function fetchAPI(endpoint: string, options: FetchOptions = {}) {
  const { token, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

// Auth
export const authAPI = {
  signup: (email: string, password: string, name?: string) =>
    fetchAPI("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    }),

  login: (email: string, password: string) =>
    fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getMe: (token: string) =>
    fetchAPI("/auth/me", { token }),

  updateProfile: (token: string, data: { name?: string; niche?: string }) =>
    fetchAPI("/auth/profile", {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    }),
};

// Posts
export const postsAPI = {
  create: (token: string, data: { content: string; likes?: number; comments?: number; shares?: number; postDate?: string }) =>
    fetchAPI("/posts", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  getAll: (token: string, page = 1, limit = 20) =>
    fetchAPI(`/posts?page=${page}&limit=${limit}`, { token }),

  getOne: (token: string, id: string) =>
    fetchAPI(`/posts/${id}`, { token }),

  update: (token: string, id: string, data: Partial<{ content: string; likes: number; comments: number; shares: number }>) =>
    fetchAPI(`/posts/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    }),

  delete: (token: string, id: string) =>
    fetchAPI(`/posts/${id}`, {
      method: "DELETE",
      token,
    }),

  bulkCreate: (token: string, posts: { content: string; likes?: number; comments?: number; shares?: number }[]) =>
    fetchAPI("/posts/bulk", {
      method: "POST",
      token,
      body: JSON.stringify({ posts }),
    }),
};

// AI
export const aiAPI = {
  analyze: (token: string) =>
    fetchAPI("/analyze", {
      method: "POST",
      token,
    }),

  getAnalysis: (token: string) =>
    fetchAPI("/analyze", { token }),

  generate: (token: string, niche?: string) =>
    fetchAPI("/generate", {
      method: "POST",
      token,
      body: JSON.stringify({ niche }),
    }),

  nextPost: (token: string, niche?: string) =>
    fetchAPI("/next-post", {
      method: "POST",
      token,
      body: JSON.stringify({ niche }),
    }),
};

// LinkedIn
export const linkedinAPI = {
  getAuthUrl: (token: string) =>
    fetchAPI("/linkedin/auth-url", { token }),

  callback: (token: string, code: string, state: string) =>
    fetchAPI("/linkedin/callback", {
      method: "POST",
      token,
      body: JSON.stringify({ code, state }),
    }),

  getStatus: (token: string) =>
    fetchAPI("/linkedin/status", { token }),

  syncPosts: (token: string) =>
    fetchAPI("/linkedin/sync-posts", {
      method: "POST",
      token,
    }),

  disconnect: (token: string) =>
    fetchAPI("/linkedin/disconnect", {
      method: "POST",
      token,
    }),
};
