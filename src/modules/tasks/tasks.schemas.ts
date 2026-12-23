import { z } from "zod";

export const createTasksSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title can not exceed 200 characters")
    .trim(),
  content: z
    .string()
    .min(3, "Content must be at least 3 characters")
    .max(20_0000, "Content can not exceed 20_000 characters")
    .trim(),
});

export const updateTasksSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title can not exceed 200 characters")
    .trim()
    .optional(),
  content: z
    .string()
    .min(3, "Content must be at least 3 characters")
    .max(20_0000, "Content can not exceed 20_000 characters")
    .trim()
    .optional(),
});

export type CreateTaskInput = z.infer<typeof createTasksSchema>
export type UpdateTaskInput = z.infer<typeof updateTasksSchema>
