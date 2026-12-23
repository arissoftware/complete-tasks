import {
  AppError,
  badRequest,
  notFound,
  unauthorized,
} from "../../lib/api-error.js";
import {
  encodeCursor,
  parsePaginationQuery,
  type CursorPayload,
} from "../../lib/pagination.js";
import * as taskRepository from "../tasks/tasks.repository.js";
import type { CreateTaskInput, UpdateTaskInput } from "./tasks.schemas.js";

export async function listTasks(query: unknown, userId: string) {
  if (!userId) {
    throw unauthorized();
  }

  const pagination = parsePaginationQuery(query);
  const rows = await taskRepository.listTasks(
    userId,
    pagination.limit,
    pagination.cursor,
  );
  const hasNextPage = rows.length > pagination.limit;
  const visibleRows = rows.slice(0, pagination.limit);
  const lastVisibleRow = visibleRows.at(-1);

  const tasks = visibleRows.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  let nextCursor: string | null = null;
  if (hasNextPage && lastVisibleRow?.cursor_created_at) {
    const cursorPayload: CursorPayload = {
      v: 1,
      createdAt: lastVisibleRow.cursor_created_at,
      id: lastVisibleRow.id,
    };
    nextCursor = encodeCursor(cursorPayload);
  }

  if (!tasks) {
    throw notFound("User have no task(s)");
  }

  return {
    count: tasks.length,
    data: tasks,
    pageInfo: {
      hasNextPage,
      nextCursor,
    },
  };
}

export async function createTask(userId: string, input: CreateTaskInput) {
  if (!userId) {
    throw unauthorized();
  }

  const task = await taskRepository.createTask(userId, {
    title: input.title,
    content: input.content,
  });

  if (!task) {
    throw new AppError(
      500,
      "INTERNAL_ERROR",
      "Failed to create task, please try again.",
    );
  }
  return {
    data: publicTask(task),
  };
}

export async function getTask(taskId: string, userId: string) {
  if (taskId) {
    throw badRequest("Task id is required");
  }

  if (!userId) {
    throw unauthorized();
  }

  const task = await taskRepository.getTaskById(taskId, userId);
  if (!task) {
    throw notFound("Task not found");
  }

  return {
    data: publicTask(task),
  };
}

export async function updateTask(
  taskId: string,
  userId: string,
  input: UpdateTaskInput,
) {
  if (taskId) {
    throw badRequest("Task id is required");
  }

  if (!userId) {
    throw unauthorized();
  }

  const task = await taskRepository.updateTask(taskId, userId, {
    title: input.title,
    content: input.content,
  });

  if (!task) {
    throw notFound("Task not found");
  }

  return {
    data: publicTask(task),
  };
}

export async function deleteTask(taskId: string, userId: string) {
  if (taskId) {
    throw badRequest("Task id is required");
  }

  if (!userId) {
    throw unauthorized();
  }

  const task = await taskRepository.deleteTask(taskId, userId);
  if (!task) {
    throw notFound("Task not found");
  }
}

function publicTask(task: taskRepository.Task) {
  return {
    id: task.id,
    userId: task.user_id,
    fullName: task.full_name,
    email: task.email,
    role: task.role,
    title: task.title,
    content: task.content,
    createdAt: task.created_at,
    updatedAt: task.updated_at,
  };
}
