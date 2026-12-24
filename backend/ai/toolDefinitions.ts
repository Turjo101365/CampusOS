export const campusTools = [
  {
    type: "function",
    name: "getSchedule",
    description: "Get the class schedule, optionally filtered by student and day of week.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        userId: { type: ["string", "null"], description: "Campus student ID, or null for the current user." },
        day: { type: ["string", "null"], enum: ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", null] }
      },
      required: ["userId", "day"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "findAvailableRooms",
    description: "Find rooms that have no class, event, or booking conflict in a time window.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        date: { type: "string", description: "Date in YYYY-MM-DD format." },
        startTime: { type: "string", description: "Start time in HH:mm 24-hour format." },
        endTime: { type: "string", description: "End time in HH:mm 24-hour format." },
        minCapacity: { type: ["integer", "null"], description: "Minimum number of seats, or null." },
        type: { type: ["string", "null"], enum: ["CLASSROOM", "LAB", "SEMINAR", "AUDITORIUM", "STUDY", null] },
        features: { type: "array", items: { type: "string" }, description: "Required equipment or room features." }
      },
      required: ["date", "startTime", "endTime", "minCapacity", "type", "features"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "getUpcomingAssignments",
    description: "Get assignments due in a date window for a student.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        userId: { type: ["string", "null"], description: "Campus student ID, or null for the current user." },
        from: { type: ["string", "null"], description: "ISO date-time lower bound, or null for now." },
        dueBefore: { type: ["string", "null"], description: "ISO date-time upper bound, or null for no upper bound." },
        status: { type: ["string", "null"], enum: ["PENDING", "IN_PROGRESS", "SUBMITTED", "GRADED", null] }
      },
      required: ["userId", "from", "dueBefore", "status"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "getCampusEvents",
    description: "Get campus events in an optional date window.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        from: { type: ["string", "null"], description: "ISO date-time lower bound, or null." },
        to: { type: ["string", "null"], description: "ISO date-time upper bound, or null." },
        status: { type: ["string", "null"], enum: ["UPCOMING", "ACTIVE", "COMPLETED", "CANCELLED", null] }
      },
      required: ["from", "to", "status"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "getAnnouncements",
    description: "Get campus announcements filtered by priority and active state.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        priority: { type: ["string", "null"], enum: ["LOW", "MEDIUM", "HIGH", "URGENT", null] },
        activeOnly: { type: "boolean" }
      },
      required: ["priority", "activeOnly"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "getMyRoomBookings",
    description: "Get the current user's upcoming room bookings, including the booking ID needed to cancel one.",
    strict: true,
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "getMyEventRegistrations",
    description: "Get the events the current user is registered for, including the event ID needed to cancel a registration.",
    strict: true,
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "proposeRoomBooking",
    description: "Prepare a room-booking confirmation request. This does not book the room. Call findAvailableRooms first.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Exact room ID returned by findAvailableRooms." },
        roomNumber: { type: "string", description: "Human-readable room number." },
        date: { type: "string", description: "Date in YYYY-MM-DD format." },
        startTime: { type: "string", description: "Start time in HH:mm 24-hour format." },
        endTime: { type: "string", description: "End time in HH:mm 24-hour format." },
        purpose: { type: "string", description: "Purpose supplied by the user." }
      },
      required: ["roomId", "roomNumber", "date", "startTime", "endTime", "purpose"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "proposeEventRegistration",
    description: "Prepare an event-registration confirmation request. This does not register the user. Call getCampusEvents first.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        eventId: { type: "string", description: "Exact event ID returned by getCampusEvents." },
        eventName: { type: "string", description: "Human-readable event name." }
      },
      required: ["eventId", "eventName"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "proposeRoomBookingCancellation",
    description: "Prepare a request to cancel one of the current user's own room bookings. This does not cancel it. Call getMyRoomBookings first.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        roomId: { type: "string", description: "Exact room ID returned by getMyRoomBookings." },
        bookingId: { type: "string", description: "Exact booking ID returned by getMyRoomBookings." },
        roomNumber: { type: "string", description: "Human-readable room number." },
        date: { type: "string", description: "Date of the booking in YYYY-MM-DD format." },
        startTime: { type: "string", description: "Start time in HH:mm 24-hour format." },
        endTime: { type: "string", description: "End time in HH:mm 24-hour format." }
      },
      required: ["roomId", "bookingId", "roomNumber", "date", "startTime", "endTime"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "proposeEventRegistrationCancellation",
    description: "Prepare a request to cancel the current user's own registration for an event. This does not cancel it. Call getMyEventRegistrations first.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        eventId: { type: "string", description: "Exact event ID returned by getMyEventRegistrations." },
        eventName: { type: "string", description: "Human-readable event name." }
      },
      required: ["eventId", "eventName"],
      additionalProperties: false
    }
  },
  {
    type: "function",
    name: "proposeAssignmentStatusUpdate",
    description: "Prepare an assignment-status confirmation request. This does not update the assignment. Call getUpcomingAssignments first.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        assignmentId: { type: "string", description: "Exact assignment ID returned by getUpcomingAssignments." },
        assignmentTitle: { type: "string", description: "Human-readable assignment title." },
        status: { type: "string", enum: ["PENDING", "IN_PROGRESS", "SUBMITTED"] }
      },
      required: ["assignmentId", "assignmentTitle", "status"],
      additionalProperties: false
    }
  }
] as const;
