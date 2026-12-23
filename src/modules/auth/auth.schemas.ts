import { z } from "zod";

export const idParams = z.object({
  id: z.uuid().optional(),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .min(1, "Full Name must be at least 1 character.")
    .max(100, "Full Name cannot exceed 100 Characters.")
    .trim(),
  email: z
    .string()
    .min(3, "Email must be at least 3 characters.")
    .max(254, "Email cannot exceed 254 Characters.")
    .trim()
    .pipe(z.email("Please provide a valid email address.")),
  password: z
    .string()
    .min(5, "Password must be at least 5 characters.")
    .max(256, "Password cannot exceed 256 Characters."),
});

export const loginSchema = z.object({
  email: z.email("Please provide a valid email address."),
  password: z.string().min(1, "Please provide a valid password."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
