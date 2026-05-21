import type { Incident } from "@/types/incident";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  URGENCY_LABELS,
  STATUS_LABELS,
} from "@/utils/constants";
import { timeAgo } from "@/utils/formatDate";
import { Badge } from "@/components/common/Badge";

interface PinPopupProps {
  incident: Incident;
}

function categoryLabel(inc: Incident): string {
  if (inc.type === "ihtiyac") {
    return NEED_CATEGORY_LABELS[inc.category as keyof typeof NEED_CATEGORY_LABELS] ?? inc.category;
  }
  return OFFER_CATEGORY_LABELS[inc.category as keyof typeof OFFER_CATEGORY_LABELS] ?? inc.category;
}

export function PinPopup({ incident }: PinPopupProps) {
  return (
    <div className="min-w-[220px] space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {incident.type === "ihtiyac" ? "İhtiyaç" : "Yardım"}
        </span>
        <Badge tone={incident.urgency === "yuksek" ? "red" : incident.urgency === "orta" ? "yellow" : "green"}>
          {URGENCY_LABELS[incident.urgency]}
        </Badge>
      </div>
      <p className="text-sm font-semibold text-gray-900">{categoryLabel(incident)}</p>
      <p className="text-sm text-gray-700">{incident.description}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{timeAgo(incident.createdAt)}</span>
        <Badge tone={incident.status === "dogrulandi" ? "blue" : "gray"}>
          {STATUS_LABELS[incident.status]}
        </Badge>
      </div>
      <div className="border-t pt-1.5 text-xs text-gray-500">
        <span className="font-medium text-gray-700">Güvenilirlik:</span>{" "}
        {incident.reporter.trustScore}/100 • Kaynak:{" "}
        {incident.source === "birincil" ? "Birincil" : "Dolaylı"}
      </div>
    </div>
  );
}
