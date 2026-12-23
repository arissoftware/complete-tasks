import { pool } from "../../db/pool.js";
import {
  cursorTimestampSQL,
  type CursorPayload,
} from "../../lib/pagination.js";
import type { UserRole } from "../auth/auth.types.js";
import type { CreateTaskInput, UpdateTaskInput } from "./tasks.schemas.js";
import type { TasksRows } from "./tasks.types.js";

const cursorTasksTimestamp = cursorTimestampSQL("created_at");

interface TasksCursor {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: Date;
  updated_at: Date;
  cursor_created_at?: string;
  full_name: string;
  email: string;
  role: UserRole;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: Date;
  updated_at: Date;
  full_name: string;
  email: string;
  role: UserRole;
}

export async function listTasks(
  userId: string,
  limit: number,
  cursor: CursorPayload | null,
): Promise<TasksCursor[]> {
  const values: unknown[] = [userId];
  let cursorCondition = "";

  if (cursor) {
    values.push(cursor.createdAt, cursor.id);
    cursorCondition = `AND (t.created_at, t.id) < ($2::timestamptz, $3::uuid)`;
  }
  values.push(limit + 1);

  const result = await pool.query<TasksCursor>(
    `WITH user_tasks AS (
    SELECT t.id, t.user_id, t.title, t.content, t.created_at, t.updated_at, ${cursorTasksTimestamp} AS cursor_created_at
    FROM tasks t
    WHERE t.id = $1 ${cursorCondition}
    ORDER BY t.created_at DESC, t.id DESC
    LIMIT $${values.length}
    )
    SELECT t.id, t.title, t.content, t.created_at, t.updated_at,
    t.cursor_created_at,
     u.id, u.full_name, u.email, u.role
     FROM user_tasks t
     INNER JOIN users u
     ON u.id = t.user_id
     ORDER BY t.created_at DESC, t.id DESC
    `,
    values,
  );
  return result.rows;
}

export async function getTaskById(
  taskId: string,
  userId: string,
): Promise<Task | null> {
  const result = await pool.query<Task>(
    `WITH task AS (
    SELECT t.id, t.user_id, t.title, t.content, t.created_at, t.updated_at
    FROM tasks t
    WHERE t.id = $1 AND t.user_id = $2
    )
    SELECT t.id, t.title, t.content, t.created_at, t.updated_at,
    u.full_name, u.email, u.role
    FROM task t
    INNER JOIN users u
    ON u.id = t.user_id
    `,
    [taskId, userId],
  );

  return result.rows[0] ?? null;
}

export async function updateTask(
  taskId: string,
  userId: string,
  input: UpdateTaskInput,
): Promise<Task | null> {
  const result = await pool.query(
    `WITH updated_task AS (
    UPDATE tasks
    SET
    title = COALESCE($3, title),
    content = COALESCE($4, content),
    updated_at = NOW()
    WHERE id = $1 AND user_id = $2
    RETURNING *
    )
    SELECT t.id, t.user_id, t.title, t.content, t.created_at, t.updated_at,
    u.full_name, u.email, u.role
    FROM updated_task t
    INNER JOIN users u
    ON u.id = t.user_id
    `,
    [taskId, userId, input.title ?? null, input.content ?? null],
  );
  return result.rows[0] ?? null;
}

export async function deleteTask(
  taskId: string,
  userId: string,
): Promise<boolean> {
  const result = await pool.query<TasksRows>(
    `DELETE FROM tasks
    WHERE id = $1 AND user_id = $2
    `,
    [taskId, userId],
  );
  return result.rowCount === 1;
}

export async function createTask(
  userId: string,
  input: CreateTaskInput,
): Promise<Task | null> {
  const result = await pool.query<Task>(
    `WITH new_task AS (
    INSERT INTO tasks (user_id, title, content)
    VALUES ($1, $2, $3)
    RETURNING *
    )
    SELECT t.id, t.user_id, t.title, t.content, t.created_at, t.updated_at,
    u.full_name, u.email, u.role
    FROM new_task t
    INNER JOIN users u
    ON u.id = t.user_id
    `,
    [userId, input.title, input.content],
  );
  return result.rows[0] ?? null;
}
