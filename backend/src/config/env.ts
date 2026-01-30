import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: process.env.PORT || 4000,
  JWT_SECRET: process.env.JWT_SECRET || "fallback-secret",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
};
