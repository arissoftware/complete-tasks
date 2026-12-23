import { z } from "zod";
import "dotenv/config";
import { badRequest } from "../lib/api-error.js";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "info", "silent", "trace", "debug", "warn"])
    .default("info"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.url(),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  throw badRequest(z.prettifyError(result.error));
}

export const env = result.data;
