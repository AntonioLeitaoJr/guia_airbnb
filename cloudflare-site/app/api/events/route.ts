import { localToday, mergeEvents, isRegionalCity, type EventItem } from "../../../lib/events-core";
import { collectMapaEvents } from "../../../lib/events-mapa";
import curated from "../../../data/events-curated.json";

const iso = (date: Date) => date.toISOString().slice(0, 10);

function secondSundayOfOctober(year: number) {
  const date = new Date(Date.UTC(year, 9, 1));
  const firstSunday = 1 + ((7 - date.getUTCDay()) % 7);
  return new Date(Date.UTC(year, 9, firstSunday + 7));
}

function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function nextAnnualEvents(now: Date): EventItem[] {
  const thisYear = now.getUTCFullYear();
  const future = (candidate: Date, next: () => Date) => candidate >= now ? candidate : next();
  const cirio = future(secondSundayOfOctober(thisYear), () => secondSundayOfOctober(thisYear + 1));
  const carnivalFor = (year: number) => {
    const date = easterSunday(year);
    date.setUTCDate(date.getUTCDate() - 47);
    return date;
  };
  const carnival = future(carnivalFor(thisYear), () => carnivalFor(thisYear + 1));
  const arraial = future(new Date(Date.UTC(thisYear, 5, 1)), () => new Date(Date.UTC(thisYear + 1, 5, 1)));
  const bookFair = future(new Date(Date.UTC(thisYear, 7, 1)), () => new Date(Date.UTC(thisYear + 1, 7, 1)));

  return [
    { id: `cirio-${cirio.getUTCFullYear()}`, name: "Círio de Nazaré", date: iso(cirio), venue: "Nazaré e centro histórico de Belém", kind: "annual", source: "Calendário tradicional de Belém", url: "https://ciriodenazare.com.br/" },
    { id: `carnaval-${carnival.getUTCFullYear()}`, name: "Carnaval de Belém", date: iso(carnival), venue: "Programação em diferentes pontos da cidade", kind: "annual", source: "Calendário nacional" },
    { id: `arraial-${arraial.getUTCFullYear()}`, name: "Temporada de arraiais", date: iso(arraial), venue: "Belém · datas específicas a confirmar", kind: "annual", source: "Calendário cultural anual" },
    { id: `feira-livro-${bookFair.getUTCFullYear()}`, name: "Feira Pan-Amazônica do Livro e das Multivozes", date: iso(bookFair), venue: "Belém · data e local a confirmar", kind: "annual", source: "Calendário cultural anual" },
  ];
}

type TicketmasterResult = {
  events: EventItem[];
  status: "ok" | "missing_key" | "unauthorized" | "empty" | "unavailable";
};

async function ticketmasterEvents(): Promise<TicketmasterResult> {
  const apiKey = process.env.TICKETMASTER_API_KEY;
  if (!apiKey) return { events: [], status: "missing_key" };
  const now = new Date();
  const oneYearFromNow = new Date(now);
  oneYearFromNow.setUTCFullYear(oneYearFromNow.getUTCFullYear() + 1);
  const commonParams = {
    apikey: apiKey,
    countryCode: "BR",
    startDateTime: `${localToday(now)}T03:00:00Z`,
    endDateTime: oneYearFromNow.toISOString().replace(/\.\d{3}Z$/, "Z"),
    locale: "*",
    size: "100",
    sort: "date,asc",
  };

  const searches = [
    { ...commonParams, latlong: "-1.4558,-48.4902", radius: "100", unit: "km" },
    { ...commonParams, city: "Belém" },
  ];

  let sawSuccessfulResponse = false;
  const collected: EventItem[] = [];
  for (const search of searches) {
    try {
    const params = new URLSearchParams(search);
    const response = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(6000),
      redirect: "error",
    });
    if (response.status === 401 || response.status === 403) {
      return { events: collected, status: "unauthorized" };
    }
    if (!response.ok) continue;
    sawSuccessfulResponse = true;
    const payload = await response.json() as { _embedded?: { events?: Array<Record<string, any>> } };
    const events = (payload._embedded?.events ?? []).flatMap((event) => {
    const date = event.dates?.start?.localDate;
    const city = event._embedded?.venues?.[0]?.city?.name;
    const state = event._embedded?.venues?.[0]?.state?.stateCode;
    const status = event.dates?.status?.code;
    if (!date || !event.name || !event.id || typeof city !== "string" || !isRegionalCity(city) || (state && state !== "PA") || ["cancelled", "canceled", "postponed", "rescheduled"].includes(status)) return [];
    return [{
      id: `tm-${event.id}`,
      name: String(event.name),
      date: String(date),
      venue: String(event._embedded?.venues?.[0]?.name ?? city),
      city,
      url: typeof event.url === "string" ? event.url : undefined,
      kind: "live" as const,
      source: "Ticketmaster",
    }];
    });
    collected.push(...events);
    } catch {
      // Do not log request URLs; the API key is a query parameter.
      console.warn("ticketmaster_search_failed");
    }
  }

  return { events: collected, status: collected.length ? "ok" : sawSuccessfulResponse ? "empty" : "unavailable" };
}

export async function GET() {
  const now = new Date();
  let ticketmaster: TicketmasterResult = { events: [], status: "unavailable" };
  try {
    ticketmaster = await ticketmasterEvents();
  } catch {
    console.error("events_source_unavailable");
  }
  const today = localToday(now);
  let mapa: EventItem[] = [];
  let mapaStatus = "disabled";
  if (process.env.EVENTS_MAPA_ENABLED === "true") {
    try { mapa = await collectMapaEvents(today); mapaStatus = mapa.length ? "ok" : "empty"; }
    catch { mapaStatus = "unavailable"; }
  }
  const events = mergeEvents([curated.map(item => ({ ...item, kind: "live" as const })), ticketmaster.events, mapa, nextAnnualEvents(new Date(`${localToday(now)}T00:00:00Z`))], localToday(now));
  return Response.json(
    { events, updatedAt: now.toISOString(), sources: { ticketmaster: ticketmaster.status, local: "curated", mapa: mapaStatus } },
    { headers: { "cache-control": ticketmaster.status === "ok" || ticketmaster.status === "empty" ? "public, max-age=300, s-maxage=3600" : "no-store" } },
  );
}
