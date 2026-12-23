import { Router } from "express";
import type { Request, Response } from "express";
import * as userService from "../users/users.service.js";
import {
  getAuthenticatedUser,
  getRouteParams,
} from "../../middleware/authenticate.js";
import { requireAdmin, requireAuth } from "../../middleware/authentication.js";

export const userRouter = Router();

userRouter.patch("/:id", requireAuth, async (req: Request, res: Response) => {
  const authenticatedUser = getAuthenticatedUser(req);
  const userId = authenticatedUser.id;
  const updateUserInput = req.body;
  const updateUserResult = await userService.updateUser(
    userId,
    updateUserInput,
  );
  const responseBody = {
    message: "Profile update successful",
    data: updateUserResult.data,
  };

  res.status(200).json(responseBody);
});

userRouter.delete(
  "/{/:id}",
  requireAuth,
  async (req: Request, res: Response) => {
    const authenticatedUser = getAuthenticatedUser(req);
    const requester = authenticatedUser;

    const userId = requester.role.includes("ADMIN")
      ? getRouteParams(req, "id")
      : authenticatedUser.id;

    await userService.deleteUser(userId, authenticatedUser);
    const responseBody = {
      message: "Account deleted successfully",
    };

    res.status(200).json(responseBody);
  },
);

userRouter.get(
  "/",
  requireAuth,
  requireAdmin,
  async (req: Request, res: Response) => {
    const query = req.query;
    const requester = getAuthenticatedUser(req);

    const users = await userService.listUsers(query, requester);
    const responseBody = {
      count: users.count,
      data: users.data,
      pageInfo: users.pageInfo,
    };

    res.status(200).json(responseBody);
  },
);

userRouter.get(
  "/:id",
  requireAuth,
  requireAdmin,
  async (req: Request, res: Response) => {
    const requester = getAuthenticatedUser(req);
    const userId = getRouteParams(req, "id");

    const user = await userService.getUser(userId, requester);
    const responseBody = {
      data: user.data,
    };

    res.status(200).json(responseBody);
  },
);
