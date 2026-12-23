import { forbidden, notFound, unauthorized } from "../../lib/api-error.js";
import {
  encodeCursor,
  parsePaginationQuery,
  type CursorPayload,
} from "../../lib/pagination.js";
import { publicUser } from "../auth/auth.service.js";
import type { AuthUser } from "../auth/auth.types.js";
import * as userRepository from "../users/users.repository.js";
import type { UpdateUserInput } from "./users.schema.js";

export async function listUsers(query: unknown, requester: AuthUser) {
  if (!requester.role.includes("ADMIN")) {
    throw forbidden("Only admin can do this.");
  }

  const pagination = parsePaginationQuery(query);
  const rows = await userRepository.listUsers(
    pagination.limit,
    pagination.cursor,
  );
  const hasNextPage = rows.length > pagination.limit;
  const visibleRows = rows.slice(0, pagination.limit);
  const lastVisibleRows = visibleRows.at(-1);

  const users = visibleRows.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  let nextCursor: string | null = null;
  if (hasNextPage && lastVisibleRows?.cursor_created_at) {
    const cursorPayload: CursorPayload = {
      v: 1,
      createdAt: lastVisibleRows.cursor_created_at,
      id: lastVisibleRows.id,
    };
    nextCursor = encodeCursor(cursorPayload);
  }

  if (!users) {
    throw notFound("Users not found");
  }
  return {
    count: users.length,
    data: {
      users,
    },
    pageInfo: {
      hasNextPage,
      nextCursor,
    },
  };
}

export async function updateUser(userId: string, input: UpdateUserInput) {
  const user = await userRepository.updateUserById(userId, {
    fullName: input.fullName,
    email: input.email,
  });
  if (!user) {
    throw notFound("No user to update");
  }
  return {
    data: publicUser(user),
  };
}

export async function getUser(userId: string, requester: AuthUser) {
  if (!requester.role.includes("ADMIN")) {
    throw forbidden("Only admin can do this.");
  }

  const user = await userRepository.findUserById(userId);
  if (!user) {
    throw notFound("No user to retrieve");
  }

  return {
    data: publicUser(user),
  };
}

export async function deleteUser(userId: string, requester: AuthUser) {
  if (!requester) {
    throw unauthorized();
  }

  const user = await userRepository.deleteUserById(userId);
  if (!user) {
    throw notFound("No user to delete");
  }
}
