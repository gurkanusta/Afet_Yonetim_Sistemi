import { request } from "./apiClient";
import type { ReportSummary } from "@/types/report";

export const reportService = {
  summary(start: string, end: string): Promise<ReportSummary> {
    return request({ url: "/reports/summary", params: { start, end } });
  },
};
