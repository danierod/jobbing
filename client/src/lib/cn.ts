export function cn(...parts: Array<string | number | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function shortId(id: string) {
  return `JB-${id.replace(/-/g, "").slice(0, 4).toUpperCase()}`;
}

export const FX_TO_EUR: Record<string, number> = {
  EUR: 1,
  USD: 0.92,
  GBP: 1.17,
  SEK: 0.087,
};

export function toEur(amount: number | null | undefined, currency: string | null | undefined) {
  if (amount == null) return null;
  return amount * (FX_TO_EUR[currency ?? "EUR"] ?? 1);
}

export function formatMoney(amount: number | null | undefined, currency: string | null | undefined) {
  if (amount == null) return "—";
  try {
    return new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: currency || "EUR",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency ?? ""}`.trim();
  }
}
