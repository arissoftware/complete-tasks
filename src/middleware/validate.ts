import { z } from "zod";
import type { RequestHandler } from "express";

export const validate = (
  schema: z.ZodType,
  value: "body" | "params",
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[value]);
    if (!result.success) {
      res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "Invalid request body",
          details: result.error.issues.map((issue) => ({
            code: issue.code,
            path: issue.path.map(String).join("."),
            message: issue.message,
          })),
        },
      });
      return;
    }
    if (value === "body") {
      req.body = result.data;
    } else {
      Object.assign(req.params, result.data);
    }
    next();
  };
};
