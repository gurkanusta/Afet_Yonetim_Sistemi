import { create } from "zustand";
import type { Incident } from "@/types/incident";

type ModalName = "need" | "offer" | "incidentDetail" | null;

interface UiStore {
  modal: ModalName;
  selectedIncident: Incident | null;
  openModal: (m: Exclude<ModalName, null>) => void;
  openIncidentDetail: (incident: Incident) => void;
  closeModal: () => void;
}

export const useUiStore = create<UiStore>((set) => ({
  modal: null,
  selectedIncident: null,
  openModal: (m) => set({ modal: m }),
  openIncidentDetail: (incident) => set({ modal: "incidentDetail", selectedIncident: incident }),
  closeModal: () => set({ modal: null, selectedIncident: null }),
}));
