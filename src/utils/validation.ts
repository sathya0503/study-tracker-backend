import { z } from "zod";

export const usernameSchema = z.string().min(3).max(50);

export const uploadSchema = z.object({
  data: z.array(
    z.object({
      date: z.string().or(z.date()),
      subject: z.string(),
      topic: z.string(),
      plannedHours: z.number().positive(),
    })
  ),
});

export const progressSchema = z.object({
  date: z.string().or(z.date()),
  subject: z.string(),
  topic: z.string(),
  plannedHours: z.number().positive(),
  actualHours: z.number().positive(),
});

export const revisionSchema = z.object({
  revisionId: z.string(),
});

export const focusSessionSchema = z.object({
  subject: z.string(),
  topic: z.string(),
  duration: z.number().positive(), // minutes
});
