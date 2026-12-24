import { CalendarPlus } from "lucide-react";
import type { Assignment, Schedule } from "../../types/api";
import { calendarFile } from "../../utils/calendar";
import { campusNow } from "../../utils/format";
import { Button } from "../shared/ui/button";

/** Saves the weekly classes and the open deadlines as a file that phone and web calendars can import. */
export function CalendarDownload({ schedules, assignments }: { schedules: Schedule[]; assignments: Assignment[] }) {
  function download(): void {
    const file = new Blob([calendarFile(schedules, assignments, campusNow())], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "campus-calendar.ics";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button type="button" size="sm" variant="outline" onClick={download}>
      <CalendarPlus className="size-4" /> Add to calendar
    </Button>
  );
}
