import type { Assignment, Schedule } from "../types/api";

const DAY_KEYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const CAMPUS_UTC_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 20260910T080000Z */
const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
const toUtc = (campusTime: number) => stamp(new Date(campusTime - CAMPUS_UTC_OFFSET_MS));
const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** Calendar files allow at most 75 bytes per line; longer lines continue after a line break and a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let result = "";
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > 73) {
      result += "\r\n ";
      size = 0;
    }
    result += character;
    size += bytes;
  }
  return result;
}

/**
 * Turns the weekly classes and the open deadlines into a calendar file (.ics) for a phone or Google Calendar.
 * Classes, deadlines and `campusTime` hold the campus clock (UTC+6) in their UTC fields.
 */
export function calendarFile(schedules: Schedule[], assignments: Assignment[], campusTime: Date): string {
  const today = Date.UTC(campusTime.getUTCFullYear(), campusTime.getUTCMonth(), campusTime.getUTCDate());
  const created = toUtc(campusTime.getTime());

  const classes = schedules.map((item) => {
    const daysAhead = (DAY_KEYS.indexOf(item.dayOfWeek) - campusTime.getUTCDay() + 7) % 7;
    const day = today + daysAhead * DAY_MS;
    return [
      "BEGIN:VEVENT",
      `UID:class-${item.id}@campusos`,
      `DTSTAMP:${created}`,
      `DTSTART:${toUtc(day + new Date(item.startTime).getTime())}`,
      `DTEND:${toUtc(day + new Date(item.endTime).getTime())}`,
      "RRULE:FREQ=WEEKLY",
      `SUMMARY:${escapeText(`${item.course.code}: ${item.course.title}`)}`,
      `LOCATION:${escapeText(`Room ${item.room.number}`)}`,
      `DESCRIPTION:${escapeText(`${item.instructor}, section ${item.section}`)}`,
      "END:VEVENT"
    ];
  });

  const deadlines = assignments
    .filter((item) => {
      const status = item.submissions?.[0]?.status;
      return status !== "SUBMITTED" && status !== "GRADED" && new Date(item.dueAt) > campusTime;
    })
    .map((item) => {
      const due = toUtc(new Date(item.dueAt).getTime());
      return [
        "BEGIN:VEVENT",
        `UID:assignment-${item.id}@campusos`,
        `DTSTAMP:${created}`,
        `DTSTART:${due}`,
        `DTEND:${due}`,
        `SUMMARY:${escapeText(`Due: ${item.title} (${item.course.code})`)}`,
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DESCRIPTION:Assignment due tomorrow",
        "TRIGGER:-P1D",
        "END:VALARM",
        "END:VEVENT"
      ];
    });

  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CampusOS//Class schedule//EN", ...classes.flat(), ...deadlines.flat(), "END:VCALENDAR"];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
