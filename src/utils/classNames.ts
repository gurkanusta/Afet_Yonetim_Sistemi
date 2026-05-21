// Koşullu Tailwind sınıflarını birleştirmek için kısa yardımcı.
// clsx kütüphanesinin paket adı bağımlılığını azaltmak için ince bir wrapper.
import clsx, { type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
