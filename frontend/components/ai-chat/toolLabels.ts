import { type ChatMessage } from "../../features/ai-assistant/useAssistant";

const TOOL_LABELS: Record<string, string> = {
  getSchedule: "Analyzing your schedule",
  findAvailableRooms: "Finding available rooms",
  getUpcomingAssignments: "Checking deadlines",
  getCampusEvents: "Checking campus events",
  getAnnouncements: "Checking announcements",
  getMyRoomBookings: "Checking your room bookings",
  getMyEventRegistrations: "Checking your event registrations",
  proposeRoomBooking: "Preparing room booking",
  proposeRoomBookingCancellation: "Preparing booking cancellation",
  proposeEventRegistration: "Preparing event registration",
  proposeEventRegistrationCancellation: "Preparing registration cancellation",
  proposeAssignmentStatusUpdate: "Preparing assignment update"
};

export function toolLabel(tool: string): string {
  return TOOL_LABELS[tool] ?? `Running ${tool}`;
}

/** Contextual follow-ups based on what the assistant just did — distinct from the static starter suggestions. */
export function smartRecommendations(message: ChatMessage): string[] {
  if (message.pendingAction || message.actionStatus) return [];
  const tools = message.toolsUsed ?? [];
  if (tools.includes("findAvailableRooms")) return ["Book one of these rooms", "Check my schedule for conflicts"];
  if (tools.includes("getSchedule")) return ["Find a free room nearby", "What assignments are due this week?"];
  if (tools.includes("getUpcomingAssignments")) return ["Mark the nearest one in progress", "What's my schedule tomorrow?"];
  if (tools.includes("getCampusEvents")) return ["Register me for that event", "Any announcements about it?"];
  if (tools.includes("getAnnouncements")) return ["Show only urgent announcements", "What's on my schedule today?"];
  if (tools.includes("getMyRoomBookings")) return ["Cancel one of these bookings", "Find another available room"];
  if (tools.includes("getMyEventRegistrations")) return ["Cancel one of these registrations", "What else is happening on campus?"];
  return [];
}
