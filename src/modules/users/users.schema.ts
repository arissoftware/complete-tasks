import { z } from "zod";

export const updateUserSchema = z.object({
  fullName: z
    .string()
    .min(1, "Full Name must be at least 1 character.")
    .max(100, "Full Name cannot exceed 100 Characters.")
    .trim()
    .optional(),
  email: z
    .string()
    .min(3, "Email must be at least 3 characters.")
    .max(254, "Email cannot exceed 254 Characters.")
    .trim()
    .pipe(z.email("Please provide a valid email address."))
    .optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
