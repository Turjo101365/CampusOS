import { z } from "zod";

export const scheduleArguments = z.object({
  userId: z.string().nullable(),
  day: z.enum(["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]).nullable()
});

export const roomArguments = z.object({
  date: z.string().date(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  minCapacity: z.number().int().positive().nullable(),
  type: z.enum(["CLASSROOM", "LAB", "SEMINAR", "AUDITORIUM", "STUDY"]).nullable(),
  features: z.array(z.string())
});

export const assignmentArguments = z.object({
  userId: z.string().nullable(), from: z.string().datetime().nullable(), dueBefore: z.string().datetime().nullable(),
  status: z.enum(["PENDING", "IN_PROGRESS", "SUBMITTED", "GRADED"]).nullable()
});

export const eventArguments = z.object({
  from: z.string().datetime().nullable(), to: z.string().datetime().nullable(),
  status: z.enum(["UPCOMING", "ACTIVE", "COMPLETED", "CANCELLED"]).nullable()
});

export const announcementArguments = z.object({
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).nullable(), activeOnly: z.boolean()
});
