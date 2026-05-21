// Türk cep telefonu için input mask ve normalize fonksiyonları.
// Backend'e her zaman E.164 formatı (+90...) gönderilir; UI'da +90 XXX XXX XX XX
// formatında gösterilir.

const DIGITS_ONLY = /\D/g;

/**
 * Kullanıcının yazdığı serbest formdan saf 10 haneli (5XX XXX XX XX) cep
 * numarasını çıkarır. Başındaki +90 / 0090 / 0 önekleri otomatik silinir.
 */
export function normalizePhoneDigits(input: string): string {
  let digits = input.replace(DIGITS_ONLY, "");
  if (digits.startsWith("0090")) digits = digits.slice(4);
  else if (digits.startsWith("90") && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 10);
}

/** Input görünümü için: 5XX XXX XX XX (boşluklu). */
export function formatPhoneDisplay(input: string): string {
  const d = normalizePhoneDigits(input);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean);
  return parts.join(" ");
}

/** Backend için E.164 formatı: +905XXXXXXXXX */
export function toE164(input: string): string {
  const d = normalizePhoneDigits(input);
  return d.length === 10 ? `+90${d}` : "";
}

/** Görüntü formatı: +90 5XX XXX XX XX */
export function toPretty(input: string): string {
  const d = normalizePhoneDigits(input);
  if (d.length !== 10) return input;
  return `+90 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8, 10)}`;
}

/** Geçerli Türk cep telefonu mu? 5 ile başlayan 10 hane. */
export function isValidTrMobile(input: string): boolean {
  const d = normalizePhoneDigits(input);
  return d.length === 10 && d.startsWith("5");
}
