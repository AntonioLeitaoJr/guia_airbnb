import { isRegionalCity, normalized, validDate, type EventItem } from "./events-core.ts";

type RecordValue = Record<string, unknown>;
const record = (value: unknown): RecordValue => value && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : {};
const str = (value: unknown) => typeof value === "string" ? value : "";
const positiveId = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value > 0;
const source = "Mapa Cultural do Pará";
const base = "https://mapacultural.pa.gov.br";

export function parseMapaEvents(payload: unknown, today: string): EventItem[] {
  if (!Array.isArray(payload)) throw new Error("invalid source response");
  const output: EventItem[] = [];
  for (const raw of payload) {
    const event = record(raw);
    if (!positiveId(event.id) || !str(event.name) || !Array.isArray(event.occurrences)) continue;
    // Only publish explicitly music-classified entries, not arbitrary events.
    const terms = record(event.terms);
    const languages = Array.isArray(terms.linguagem) ? terms.linguagem : [];
    if (!languages.some(v => ["musica", "musica popular"].includes(normalized(typeof v === "string" ? v : str(record(v).name))))) continue;
    for (const occurrence of event.occurrences) {
      const entry = record(occurrence);
      const space = record(entry.space);
      const rule = record(entry.rule);
      const city = str(space.En_Municipio);
      const venue = str(space.name);
      const date = str(rule.startsOn || entry._startsOn);
      const frequency = normalized(str(rule.frequency));
      if (!positiveId(entry.id) || !isRegionalCity(city) || !venue || !validDate(date) || date < today || !["once", "unique", "unica", "single"].includes(frequency)) continue;
      output.push({ id: "mapa-" + event.id + "-" + entry.id, name: str(event.name), date, venue, city, kind: "live", source, url: base + "/evento/" + event.id + "/", verifiedOn: today });
    }
  }
  return output;
}

// Experimental: keep disabled until the Pará instance's response is independently verified.
export async function collectMapaEvents(today: string, fetcher: typeof fetch = fetch): Promise<EventItem[]> {
  const output: EventItem[] = [];
  for (let page = 1; page <= 3; page++) {
    const params = new URLSearchParams({
      "@select": "id,name,terms,occurrences.{id,space.{name,En_Municipio},rule}",
      "@order": "id DESC", "@limit": "50", "@page": String(page), status: "EQ(1)"
    });
    const response = await fetcher(base + "/api/event/find?" + params, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(5000), redirect: "error" });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw new Error("source unavailable");
    const text = await response.text();
    if (text.length > 1500000) throw new Error("source response exceeds limit");
    const data: unknown = JSON.parse(text);
    output.push(...parseMapaEvents(data, today));
    if (Array.isArray(data) && data.length < 50) return output;
  }
  return output;
}

