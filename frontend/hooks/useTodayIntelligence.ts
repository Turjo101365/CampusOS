import { useMemo } from "react";
import type { DashboardData } from "../types/api";
import { todayIntelligence, type TodayIntelligence } from "../utils/todayIntelligence";

export function useTodayIntelligence(data: DashboardData): TodayIntelligence {
  return useMemo(() => todayIntelligence(data), [data]);
}
