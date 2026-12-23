import type { Request } from "express";
import { badRequest, unauthorized } from "../lib/api-error.js";
import type { AuthUser } from "../modules/auth/auth.types.js";

export function getRouteParams(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== "string") {
    throw badRequest(`Invalid route parameter ${name}`);
  }
  return value;
}

export function getAuthenticatedUser(req: Request): AuthUser {
  if (!req.user) {
    throw unauthorized();
  }
  return req.user;
}

export function getBearerToken(req: Request): string {
  const authorization = req.headers.authorization;
  if (!authorization) {
    throw unauthorized("Authorization header is required.");
  }

  const match = authorization.match(/^Bearer\s(\S+)$/i);
  const token = match?.[1];

  if (!token || token.length > 256) {
    throw unauthorized("Invalid or expired token");
  }
  return token;
}
