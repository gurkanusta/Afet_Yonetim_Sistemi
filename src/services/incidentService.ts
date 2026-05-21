import { request } from "./apiClient";
import type { Paginated } from "@/types/api";
import type {
  CreateNeedPayload,
  CreateOfferPayload,
  Incident,
} from "@/types/incident";

export const incidentService = {
  list(page = 1, pageSize = 50): Promise<Paginated<Incident>> {
    return request({ url: "/incidents", params: { page, pageSize } });
  },
  createNeed(payload: CreateNeedPayload): Promise<Incident> {
    return request({ url: "/incidents/need", method: "POST", body: payload });
  },
  createOffer(payload: CreateOfferPayload): Promise<Incident> {
    return request({ url: "/incidents/offer", method: "POST", body: payload });
  },
  verify(id: string): Promise<Incident> {
    return request({ url: `/incidents/${id}/verify`, method: "PATCH" });
  },
  markFake(id: string): Promise<Incident> {
    return request({ url: `/incidents/${id}/fake`, method: "PATCH" });
  },
  close(id: string): Promise<Incident> {
    return request({ url: `/incidents/${id}/close`, method: "PATCH" });
  },
};
