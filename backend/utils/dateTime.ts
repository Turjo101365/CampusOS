import type { DayOfWeek } from "@prisma/client";
import { AppError } from "./AppError.js";

const days: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY"
];

const CAMPUS_UTC_OFFSET_HOURS = 6;

/**
 * Bookings, events, deadlines and expiry dates hold the campus clock (Asia/Dhaka) in their UTC fields.
 * This is the current time in the same form, to compare them with.
 */
export function campusNow(now: Date = new Date()): Date {
  return new Date(now.getTime() + CAMPUS_UTC_OFFSET_HOURS * 60 * 60 * 1000);
}

export function timeToDate(value: string): Date {
  return new Date(`1970-01-01T${value}:00.000Z`);
}

export function combineDateAndTime(date: string, time: string): Date {
  const result = new Date(`${date}T${time}:00.000Z`);
  if (Number.isNaN(result.valueOf())) {
    throw new AppError("Invalid date or time", 400, "INVALID_DATE_TIME");
  }
  return result;
}

export function dayOfWeekForDate(date: Date): DayOfWeek {
  const day = days[date.getUTCDay()];
  if (!day) throw new AppError("Unable to determine day of week", 400, "INVALID_DATE");
  return day;
}

export function timeForSchedule(date: Date): string {
  return date.toISOString().slice(11, 16);
}

/** "Sep 10, 2:00 PM": a time on the campus clock, for messages to people. */
export function formatCampusTime(date: Date): string {
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" });
}
