import { literal, z } from "zod";
import { badRequest } from "./api-error.js";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

export const paginationQuerySchema = z
  .object({
    limit: z.string().regex(/^\d+$/).optional(),
    cursor: z.string().min(1).max(512).optional(),
  })
  .strict();

export const cursorSchema = z
  .object({
    v: literal(1),
    createdAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/),
    id: z.uuid(),
  })
  .strict();

export type CursorPayload = z.infer<typeof cursorSchema>;
export type PaginationQueryInput = {
  limit: number;
  cursor: CursorPayload | null;
};

export function parsePaginationQuery(query: unknown): PaginationQueryInput {
  const queryResult = paginationQuerySchema.safeParse(query);
  if (!queryResult.success) {
    throw badRequest(z.prettifyError(queryResult.error));
  }

  const rawLimit = queryResult.data.limit;
  const limit = rawLimit === undefined ? DEFAULT_LIMIT : Number(rawLimit);

  if (!Number.isSafeInteger(limit) || limit < 0 || limit > MAX_LIMIT) {
    throw badRequest(`Limit must be between 1 and ${MAX_LIMIT}`);
  }

  return {
    limit,
    cursor: decodeCursor(queryResult.data.cursor),
  };
}

export function encodeCursor(cursor: CursorPayload): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export function decodeCursor(value: string | undefined): CursorPayload | null {
  if (value === undefined) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch (error) {
    throw badRequest("Invalid pagination cursor", error);
  }

  const result = cursorSchema.safeParse(parsed);
  if (!result.success) {
    throw badRequest("Invalid pagination cursor");
  }

  return result.data;
}

export function cursorTimestampSQL(column = "created_at"): string {
  return `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;
}
