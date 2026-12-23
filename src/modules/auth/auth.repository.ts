import type { PoolClient } from "pg";
import { pool } from "../../db/pool.js";
import type { UserRow, UserRowPrivate } from "./auth.types.js";

export async function findUserByEmail(
  email: string,
): Promise<UserRowPrivate | null> {
  const result = await pool.query(
    `SELECT id, full_name, email, password_hash, role, created_at, updated_at
    FROM users
    WHERE email = $1
    `,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function createUser(
  client: PoolClient,
  input: { fullName: string; email: string; passwordHash: string },
): Promise<UserRow> {
  const result = await client.query(
    `INSERT INTO users (full_name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, full_name, email, role, created_at
    `,
    [input.fullName, input.email, input.passwordHash],
  );
  return result.rows[0] ?? null;
}

export async function createUserSession(
  client: PoolClient,
  input: { userId: string; tokenHash: string; expiresAt: Date },
): Promise<void> {
  const result = await client.query(
    `INSERT INTO sessions (user_id, token_hash, expires_at)
    VALUES ($1, $2, $3)
    RETURNING id
    `,
    [input.userId, input.tokenHash, input.expiresAt],
  );
  return result.rows[0];
}

export async function findSessionByTokeHash(
  tokenHash: string,
): Promise<UserRow | null> {
  const result = await pool.query(
    `WITH session_id AS (
    SELECT s.user_id
    FROM sessions s
    WHERE s.token_hash = $1
    )
    SELECT
    u.id,
    u.full_name,
    u.email,
    u.role
    FROM session_id s
    INNER JOIN users u
    ON u.id = s.user_id
    `,
    [tokenHash],
  );
  return result.rows[0] ?? null;
}

export async function deleteSessionByTokenHash(
  tokenHash: string,
): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM sessions
    WHERE token_hash = $1
    `,
    [tokenHash],
  );
  return result.rowCount === 1;
}
