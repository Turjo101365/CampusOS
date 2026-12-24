import { afterEach, describe, expect, it, vi } from "vitest";
import { database } from "../../backend/config/database.js";
import { roomsModel } from "../../backend/modules/rooms/rooms.model.js";
import { campusNow, formatCampusTime } from "../../backend/utils/dateTime.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("campus clock", () => {
  it("is six hours ahead of UTC", () => {
    expect(campusNow(new Date("2026-09-09T20:30:00.000Z")).toISOString()).toBe("2026-09-10T02:30:00.000Z");
  });

  it("is written in a readable form", () => {
    expect(formatCampusTime(new Date("2026-09-10T14:00:00.000Z"))).toMatch(/^Sep 10, 2:00\sPM$/);
  });

  it("asks for the bookings from now on at the time of the request", async () => {
    vi.useFakeTimers();
    const findMany = vi.spyOn(database.room, "findMany").mockResolvedValue([]);
    vi.setSystemTime(new Date("2026-09-09T04:00:00.000Z"));
    await roomsModel.findMany();
    vi.setSystemTime(new Date("2026-09-12T04:00:00.000Z"));
    await roomsModel.findMany();
    const from = findMany.mock.calls.map(([args]) => JSON.stringify(args?.include?.bookings));
    expect(from[0]).toContain("2026-09-09T10:00:00.000Z");
    expect(from[1]).toContain("2026-09-12T10:00:00.000Z");
  });
});
