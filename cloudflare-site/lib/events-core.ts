export type EventItem = {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  venue: string;
  city?: string;
  url?: string;
  kind: "live" | "annual";
  source: string;
  verifiedOn?: string;
};

export const normalized = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const municipalities = new Set(["belem", "ananindeua", "marituba", "benevides", "santa barbara do para", "santa izabel do para", "santa isabel do para", "castanhal", "barcarena", "icoaraci", "mosqueiro", "outeiro", "cotijuba", "combu", "ilha do combu", "santo antonio do taua", "vigia", "vigia de nazare"]);

export function isRegionalCity(city: string): boolean {
  return municipalities.has(normalized(city));
}

export function localToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Belem", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return [get("year"), get("month"), get("day")].join("-");
}

export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function safeUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 2048) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}

export function mergeEvents(groups: readonly (readonly EventItem[])[], today: string): EventItem[] {
  const seen = new Set<string>();
  const keys = new Set<string>();
  const result: EventItem[] = [];
  for (const group of groups) {
    for (const item of group) {
      if (!item || typeof item.id !== "string" || !item.id || typeof item.name !== "string" || !item.name.trim() || item.name.length > 250 || typeof item.venue !== "string" || !item.venue.trim() || item.venue.length > 250 || typeof item.source !== "string" || !item.source || !validDate(item.date)) continue;
      if (item.kind !== "live" && item.kind !== "annual") continue;
      if (item.kind === "live" && (!item.city || !isRegionalCity(item.city))) continue;
      const endDate = item.endDate && validDate(item.endDate) && item.endDate >= item.date ? item.endDate : undefined;
      if ((endDate ?? item.date) < today) continue;
      const url = safeUrl(item.url);
      if (item.kind === "live" && !url) continue;
      const key = [item.kind, item.date, normalized(item.name), normalized(item.city ?? ""), normalized(item.venue)].join("|");
      if (seen.has(item.id) || keys.has(key)) continue;
      seen.add(item.id);
      keys.add(key);
      result.push({ ...item, url, endDate });
    }
  }
  return result.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name, "pt-BR"));
}

