import { format, formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

/** TR standardı: 17.05.2026 14:30 */
export function formatDateTime(iso: string): string {
  return format(new Date(iso), "dd.MM.yyyy HH:mm", { locale: tr });
}

export function formatDateOnly(iso: string): string {
  return format(new Date(iso), "dd.MM.yyyy", { locale: tr });
}

/** "5 dakika önce" gibi göreli zaman. */
export function timeAgo(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true, locale: tr });
}
