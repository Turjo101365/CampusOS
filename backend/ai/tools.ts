import { announcementsService } from "../modules/announcements/announcements.service.js";
import { assignmentsService } from "../modules/assignments/assignments.service.js";
import { eventsService } from "../modules/events/events.service.js";
import { roomsService } from "../modules/rooms/rooms.service.js";
import { scheduleService } from "../modules/schedule/schedule.service.js";
import { AppError } from "../utils/AppError.js";
import { createActionProposal } from "./actionProposals.js";
import { campusNow } from "../utils/dateTime.js";
import {
  scheduleArguments,
  roomArguments,
  assignmentArguments,
  eventArguments,
  announcementArguments,
} from "./toolArguments.js";
export { campusTools } from "./toolDefinitions.js";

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
