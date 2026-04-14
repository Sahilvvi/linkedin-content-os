import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  jwtSecret: process.env.JWT_SECRET || "fallback-secret",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  nodeEnv: process.env.NODE_ENV || "development",
  linkedinClientId: process.env.LINKEDIN_CLIENT_ID || "",
  linkedinClientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
  linkedinRedirectUri: process.env.LINKEDIN_REDIRECT_URI || "http://localhost:3000/dashboard?linkedin_callback=true",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
};
