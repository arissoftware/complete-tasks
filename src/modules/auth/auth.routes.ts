import { Router } from "express";
import type { Request, Response } from "express";
import * as authService from "../auth/auth.service.js";
import { getBearerToken } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { loginSchema, registerSchema } from "./auth.schemas.js";
import { requireAuth } from "../../middleware/authentication.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  validate(registerSchema, "body"),
  async (req: Request, res: Response) => {
    const RegisterUserInput = req.body;
    const registerUserResult = await authService.register(RegisterUserInput);

    const responseBody = {
      user: registerUserResult.user,
      token: registerUserResult.token,
    };

    res.status(201).json(responseBody);
  },
);

authRouter.post(
  "/login",
  validate(loginSchema, "body"),
  async (req: Request, res: Response) => {
    const loginUserInput = req.body;
    const loginUserResult = await authService.login(loginUserInput);

    const responseBody = {
      user: loginUserResult.user,
      token: loginUserResult.token,
    };

    res.status(200).json(responseBody);
  },
);

authRouter.post("/logout", requireAuth, async (req: Request, res: Response) => {
  const token = getBearerToken(req);

  await authService.logout(token);
  const responseBody = {
    success: true,
    message: "Logout successful",
  };
  res.status(200).json(responseBody);
});

authRouter.get("/me", requireAuth, async (req: Request, res: Response) => {
  const token = getBearerToken(req);
  const user = await authService.authenticate(token);
  const responseBody = {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
  res.status(200).json(responseBody);
});
