import { pool } from "../../db/pool.js";
import {
  cursorTimestampSQL,
  type CursorPayload,
} from "../../lib/pagination.js";
import type { UserRole, UserRow } from "../auth/auth.types.js";
import type { UpdateUserInput } from "./users.schema.js";

const cursorTimestamp = cursorTimestampSQL("created_at");

export interface UserRowCursor {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
  cursor_created_at?: string;
}

export async function listUsers(
  limit: number,
  cursor?: CursorPayload | null,
): Promise<UserRowCursor[]> {
  const values: unknown[] = [];
  let cursorCondition = "";

  if (cursor) {
    values.push(cursor.createdAt, cursor.id);
    cursorCondition = `WHERE (created_at, id) < ($1::timestamptz, $2::uuid)`;
  }
  values.push(limit + 1);

  const result = await pool.query(
    `SELECT id, full_name, email, role, created_at, updated_at, ${cursorTimestamp} AS cursor_created_at
    FROM users
    ${cursorCondition}
    ORDER BY created_at DESC, id DESC
    LIMIT $${values.length}
    `,
    values,
  );

  return result.rows;
}

export async function findUserById(userId: string): Promise<UserRow | null> {
  const result = await pool.query(
    `SELECT id, full_name, email, role, created_at, updated_at
    FROM users
    WHERE id = $1
    `,
    [userId],
  );

  return result.rows[0] ?? null;
}

export async function updateUserById(
  userId: string,
  input: UpdateUserInput,
): Promise<UserRow | null> {
  const result = await pool.query(
    `UPDATE users
    SET
     full_name = COALESCE($2, full_name),
     email = COALESCE($3, email)
     RETURNING id, full_name, email, role, created_at, updated_at
    `,
    [userId, input.fullName ?? null, input.email ?? null],
  );

  return result.rows[0] ?? null;
}

export async function deleteUserById(userId: string): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM users
    WHERE id = $1
    `,
    [userId],
  );
  return result.rowCount === 1;
}
