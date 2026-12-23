import { Router, type Request, type Response } from "express";
import {
  getAuthenticatedUser,
  getRouteParams,
} from "../../middleware/authenticate.js";
import * as taskService from "../tasks/tasks.service.js";
import { requireAuth } from "../../middleware/authentication.js";

export const taskRouter = Router();

taskRouter.post("/", requireAuth, async (req: Request, res: Response) => {
  const userId = getAuthenticatedUser(req).id;

  const taskCreationInput = req.body;
  const taskCreationResult = await taskService.createTask(
    userId,
    taskCreationInput,
  );
  const responseBody = {
    data: taskCreationResult.data,
  };

  res.status(201).json(responseBody);
});

taskRouter.patch("/:id", requireAuth, async (req: Request, res: Response) => {
  const userId = getAuthenticatedUser(req).id;
  const taskId = getRouteParams(req, "id");
  const taskUpdateInput = req.body;
  const taskUpdateResult = await taskService.updateTask(
    taskId,
    userId,
    taskUpdateInput,
  );
  const responseBody = {
    data: taskUpdateResult.data,
  };
  res.status(200).json(responseBody);
});

taskRouter.delete("/:id", requireAuth, async (req: Request, res: Response) => {
  const userId = getAuthenticatedUser(req).id;
  const taskId = getRouteParams(req, "id");
  await taskService.deleteTask(taskId, userId);
  const responseBody = {
    message: "Task deleted successfully",
  };
  res.status(200).json(responseBody);
});

taskRouter.get("/", requireAuth, async (req: Request, res: Response) => {
  const userId = getAuthenticatedUser(req).id;
  const query = req.query;
  const tasks = await taskService.listTasks(query, userId);
  const responseBody = {
    count: tasks.count,
    data: tasks.data,
    pageInfo: tasks.pageInfo,
  };

  res.status(200).json(responseBody);
});

taskRouter.get("/:id", requireAuth, async (req: Request, res: Response) => {
  const userId = getAuthenticatedUser(req).id;
  const taskId = getRouteParams(req, "id");

  const task = await taskService.getTask(taskId, userId);
  const responseBody = {
    data: task.data,
  };

  res.status(200).json(responseBody);
});
