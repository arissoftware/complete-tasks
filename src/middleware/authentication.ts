import type { RequestHandler } from "express";
import { getBearerToken } from "./authenticate.js";
import { authenticate } from "../modules/auth/auth.service.js";
import { forbidden, unauthorized } from "../lib/api-error.js";

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = getBearerToken(req);
  const user = await authenticate(token);
  if (!user) {
    throw unauthorized();
  }
  req.user = {
    id: user.id,
    email: user.email,
    role: user.role,
  };
  next();
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user?.role.includes("ADMIN")) {
    throw forbidden("Only admin can do this.");
  }
  next();
};
