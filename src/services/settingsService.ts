import { request } from "./apiClient";
import type { SystemSettings } from "@/types/report";

export const settingsService = {
  get(): Promise<SystemSettings> {
    return request({ url: "/settings" });
  },
  update(settings: SystemSettings): Promise<SystemSettings> {
    return request({ url: "/settings", method: "PUT", body: settings });
  },
};
