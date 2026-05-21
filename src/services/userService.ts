import { request } from "./apiClient";
import type { ManagedUser } from "@/types/user";

export const userService = {
  list(): Promise<ManagedUser[]> {
    return request({ url: "/users" });
  },
  block(id: string): Promise<ManagedUser> {
    return request({ url: `/users/${id}/block`, method: "PATCH" });
  },
  unblock(id: string): Promise<ManagedUser> {
    return request({ url: `/users/${id}/unblock`, method: "PATCH" });
  },
  invite(email: string, role: "koordinator" | "admin"): Promise<{ ok: true }> {
    return request({ url: "/users/invite", method: "POST", body: { email, role } });
  },
};
