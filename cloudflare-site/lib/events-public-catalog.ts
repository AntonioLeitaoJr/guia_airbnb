import { isRegionalCity, localToday, normalized, safeUrl, validDate, type EventItem } from "./events-core.ts";

// Experimental read-only adapter. Candidates are deliberately NOT EventItem objects:
// the documented list schema does not classify events as music, and redistribution
// conditions have not yet been confirmed. Do not import into the public route.
export const PUBLIC_CATALOGS = {
  virtualticket: { host: "virtualticket.com.br", name: "Virtualticket" },
  stingressos: { host: "stingressos.com.br", name: "ST Ingressos" },
} as const;

export type PublicCatalog = keyof typeof PUBLIC_CATALOGS;
export type CatalogCandidate = Omit<EventItem, "kind"> & { category: "unverified" };
type Dict = Record<string, unknown>;
const record = (value: unknown): Dict =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Dict : {};
const str = (value: unknown) => typeof value === "string" ? value.trim() : "";
const integer = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value);

function localEventDate(value: unknown): string | undefined {
  const timestamp = str(value);
  // Require explicit timezone and a valid date; never guess the timezone.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(timestamp)
    || !validDate(timestamp.slice(0, 10))) return undefined;
  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? localToday(date) : undefined;
}

export function parsePublicCatalog(provider: PublicCatalog, payload: unknown, today: string) {
  const source = PUBLIC_CATALOGS[provider];
  const root = record(payload);
  const meta = record(root.meta);
  if (!validDate(today) || !Array.isArray(root.data)
    || !integer(meta.total) || meta.total < 0
    || !integer(meta.current_page) || meta.current_page < 1
    || !integer(meta.last_page) || meta.last_page < 1
    || meta.current_page > meta.last_page) throw new Error("invalid public catalog response");

  const candidates: CatalogCandidate[] = [];
  for (const item of root.data) {
    const event = record(item);
    const location = record(event.location);
    const city = str(location.city);
    const venue = str(location.name);
    const name = str(event.name);
    const date = localEventDate(event.starts_at);
    const endDate = event.ends_at === null || event.ends_at === undefined
      ? undefined : localEventDate(event.ends_at);
    if (event.ends_at != null && !endDate) continue;
    const url = safeUrl(event.url);
    if (!integer(event.id) || event.id <= 0 || normalized(str(event.status)) !== "ativo"
      || event.is_online !== false || event.is_closed !== false
      || normalized(str(location.state ?? location.state_abbr)) !== "pa"
      || !isRegionalCity(city) || !name || name.length > 250 || !venue || venue.length > 250
      || !date || (endDate !== undefined && endDate < date) || (endDate ?? date) < today
      || !url || new URL(url).hostname !== source.host
      || !new URL(url).pathname.startsWith("/evento/")) continue;
    candidates.push({
      id: provider + "-" + event.id, name, date, endDate, venue, city,
      source: source.name, url, verifiedOn: today, category: "unverified",
    });
  }
  return { candidates, total: meta.total, currentPage: meta.current_page, lastPage: meta.last_page };
}

const MAX_BYTES = 1_500_000;
async function readBoundedJson(response: Response): Promise<unknown> {
  if (!response.ok || !response.headers.get("content-type")?.toLowerCase().includes("application/json"))
    throw new Error("public catalog unavailable");
  const length = Number(response.headers.get("content-length"));
  if (Number.isFinite(length) && length > MAX_BYTES) throw new Error("public catalog too large");
  if (!response.body) throw new Error("missing public catalog body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0, text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw new Error("public catalog too large");
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text);
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export async function collectPublicCatalog(
  provider: PublicCatalog,
  today: string,
  fetcher: typeof fetch = fetch,
) {
  const candidates = new Map<string, CatalogCandidate>();
  const source = PUBLIC_CATALOGS[provider];
  let total = 0;
  const maxPages = 3;
  for (let page = 1; page <= maxPages; page++) {
    const params = new URLSearchParams({ state: "PA", per_page: "50", page: String(page) });
    const response = await fetcher("https://" + source.host + "/api/public/v1/events?" + params, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(6000),
      redirect: "error",
    });
    const result = parsePublicCatalog(provider, await readBoundedJson(response), today);
    if (result.currentPage !== page) throw new Error("unexpected catalog page");
    total = result.total;
    for (const candidate of result.candidates) candidates.set(candidate.id, candidate);
    if (page >= result.lastPage) return { candidates: [...candidates.values()], total, complete: true };
  }
  return { candidates: [...candidates.values()], total, complete: false };
}
