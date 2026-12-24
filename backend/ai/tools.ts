import { z } from "zod";
import { announcementsService } from "../modules/announcements/announcements.service.js";
import { assignmentsService } from "../modules/assignments/assignments.service.js";
import { eventsService } from "../modules/events/events.service.js";
import { roomsService } from "../modules/rooms/rooms.service.js";
import { scheduleService } from "../modules/schedule/schedule.service.js";
import { AppError } from "../utils/AppError.js";
import { createActionProposal } from "./actionProposals.js";
import { campusNow } from "../utils/dateTime.js";
export { campusTools } from "./toolDefinitions.js";

const scheduleArguments = z.object({
  userId: z.string().nullable(),
  day: z.enum(["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]).nullable()
});
const roomArguments = z.object({
  date: z.string().date(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  minCapacity: z.number().int().positive().nullable(),
  type: z.enum(["CLASSROOM", "LAB", "SEMINAR", "AUDITORIUM", "STUDY"]).nullable(),
  features: z.array(z.string())
});
const assignmentArguments = z.object({
  userId: z.string().nullable(), from: z.string().datetime().nullable(), dueBefore: z.string().datetime().nullable(),
  status: z.enum(["PENDING", "IN_PROGRESS", "SUBMITTED", "GRADED"]).nullable()
});
const eventArguments = z.object({
  from: z.string().datetime().nullable(), to: z.string().datetime().nullable(),
  status: z.enum(["UPCOMING", "ACTIVE", "COMPLETED", "CANCELLED"]).nullable()
});
const announcementArguments = z.object({
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).nullable(), activeOnly: z.boolean()
});

export async function executeCampusTool(name: string, rawArguments: unknown, currentUserId: string): Promise<unknown> {
  if (name.startsWith("propose")) return createActionProposal(name, rawArguments);
  switch (name) {
    case "getSchedule": {
      const args = scheduleArguments.parse(rawArguments);
      return scheduleService.list({ userId: args.userId ?? currentUserId, day: args.day ?? undefined });
    }
    case "findAvailableRooms": {
      const args = roomArguments.parse(rawArguments);
      return roomsService.findAvailable({ ...args, minCapacity: args.minCapacity ?? undefined, type: args.type ?? undefined });
    }
    case "getUpcomingAssignments": {
      const args = assignmentArguments.parse(rawArguments);
      return assignmentsService.list({
        userId: args.userId ?? currentUserId,
        from: args.from ?? campusNow().toISOString(),
        dueBefore: args.dueBefore ?? undefined,
        status: args.status ?? undefined
      });
    }
    case "getCampusEvents": {
      const args = eventArguments.parse(rawArguments);
      return eventsService.list({ from: args.from ?? undefined, to: args.to ?? undefined, status: args.status ?? undefined });
    }
    case "getAnnouncements": {
      const args = announcementArguments.parse(rawArguments);
      return announcementsService.list({ priority: args.priority ?? undefined, activeOnly: args.activeOnly });
    }
    case "getMyRoomBookings":
      return roomsService.myBookings(currentUserId);
    case "getMyEventRegistrations":
      return eventsService.myRegistrations(currentUserId);
    default:
      throw new AppError(`Unknown AI tool: ${name}`, 400, "UNKNOWN_AI_TOOL");
  }
}
