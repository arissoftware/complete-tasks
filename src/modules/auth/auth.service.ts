import { withTransaction } from "../../db/transaction.js";
import type { LoginInput, RegisterInput } from "./auth.schemas.js";
import { hashPassword, verifyPassword } from "./security/password.js";
import {
  createSession,
  getSessionExpiry,
  hashSessionToken,
} from "./security/session.js";
import * as authRepository from "../auth/auth.repository.js";
import type { UserRow } from "./auth.types.js";
import { isUniqueViolation } from "../../db/poolError.js";
import { conflict, notFound, unauthorized } from "../../lib/api-error.js";

const DUMMY_PASSWORD =
  "sYa6G3UoZkmPhVtIXMmjfXjWIq4nA9Dt6QROPVozHLGKr19q41cTUKCAHED/0RvU";

export async function register(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);
  const sessionToken = createSession();
  const tokenHash = hashSessionToken(sessionToken);
  const expiresAt = getSessionExpiry();

  try {
    const user = await withTransaction(async (client) => {
      const createdUser = await authRepository.createUser(client, {
        fullName: input.fullName,
        email: input.email,
        passwordHash,
      });
      await authRepository.createUserSession(client, {
        userId: createdUser?.id!,
        tokenHash,
        expiresAt,
      });
      return createdUser;
    });

    return {
      user: publicUser(user),
      token: sessionToken,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw conflict("User already exists");
    }
    throw error;
  }
}

export async function login(input: LoginInput) {
  const sessionToken = createSession();
  const tokenHash = hashSessionToken(sessionToken);
  const expiresAt = getSessionExpiry();

  const user = await authRepository.findUserByEmail(input.email);
  if (!user) {
    await verifyPassword(DUMMY_PASSWORD, input.password);
    throw unauthorized("Invalid email or password");
  }

  const passwordMatch = await verifyPassword(
    user.password_hash,
    input.password,
  );
  if (!passwordMatch) {
    throw unauthorized("Invalid email or password");
  }

  await withTransaction(async (client) => {
    await authRepository.createUserSession(client, {
      userId: user.id,
      tokenHash,
      expiresAt,
    });
  });

  return {
    user: publicUser(user),
    token: sessionToken,
  };
}

export async function logout(token: string) {
  if (!token) {
    throw unauthorized("You are not logged in");
  }

  const tokenHash = hashSessionToken(token);
  const user = await authRepository.deleteSessionByTokenHash(tokenHash);
  if (!user) {
    throw notFound("User not found");
  }

  return user;
}

export async function authenticate(token: string) {
  if (!token) {
    throw unauthorized("You are not logged in");
  }

  const tokenHash = hashSessionToken(token);

  const user = await authRepository.findSessionByTokeHash(tokenHash);
  if (!user) {
    throw notFound("User not found");
  }
  return user;
}

export function publicUser(user: UserRow) {
  return {
    id: user.id,
    fullNname: user.full_name,
    email: user.email,
    role: user.role,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}
