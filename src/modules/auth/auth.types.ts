export const userRole = ["USER", "ADMIN"] as const;
export type UserRole = typeof userRole;

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface UserRow {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export type UserRowPrivate = UserRow & {
  password_hash: string;
};

export interface User {
  id: string;
  fullNname: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
