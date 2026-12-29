"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, Clock3, MapPin, RefreshCw, Sparkles } from "lucide-react";

type Language = "pt" | "en" | "es" | "nl" | "fr";
type CityEvent = {
  id: string;
  name: string;
  date: string;
  endDate?: string;
  venue: string;
  url?: string;
  kind: "live" | "annual";
  source: string;
  city?: string;
  verifiedOn?: string;
};

const content = {
  pt: {
    eyebrow: "Belém em movimento",
    title: "Eventos para viver a cidade.",
    intro: "Uma agenda que combina atrações com data marcada e tradições que voltam todos os anos.",
    upcoming: "Próximos eventos",
    annual: "Eventos anuais",
    all: "Tudo",
    loading: "Atualizando a agenda de Belém...",
    empty: "Nenhum evento encontrado neste filtro.",
    source: "Fonte",
    details: "Ver detalhes",
    updated: "Agenda atualizada",
  },
  en: {
    eyebrow: "Belém in motion",
    title: "Events to experience the city.",
    intro: "A calendar combining scheduled attractions with traditions that return every year.",
    upcoming: "Upcoming events",
    annual: "Annual events",
    all: "All",
    loading: "Updating the Belém calendar...",
    empty: "No events found for this filter.",
    source: "Source",
    details: "View details",
    updated: "Calendar updated",
  },
  es: {
    eyebrow: "Belém en movimiento",
    title: "Eventos para vivir la ciudad.",
    intro: "Una agenda que combina atracciones programadas y tradiciones que regresan cada año.",
    upcoming: "Próximos eventos",
    annual: "Eventos anuales",
    all: "Todo",
    loading: "Actualizando la agenda de Belém...",
    empty: "No se encontraron eventos en este filtro.",
    source: "Fuente",
    details: "Ver detalles",
    updated: "Agenda actualizada",
  },
  nl: {
    eyebrow: "Belém bruist",
    title: "Evenementen om de stad te beleven.",
    intro: "Een agenda met geplande evenementen en tradities die elk jaar terugkeren.",
    upcoming: "Binnenkort",
    annual: "Jaarlijkse evenementen",
    all: "Alles",
    loading: "De agenda van Belém wordt bijgewerkt...",
    empty: "Geen evenementen gevonden voor dit filter.",
    source: "Bron",
    details: "Meer informatie",
    updated: "Agenda bijgewerkt",
    filters: "Evenementenfilters",
  },
  fr: {
    eyebrow: "Belém s’anime",
    title: "Des événements pour découvrir la ville.",
    intro: "Un agenda qui réunit des événements programmés et des traditions qui reviennent chaque année.",
    upcoming: "À venir",
    annual: "Événements annuels",
    all: "Tous",
    loading: "Mise à jour de l’agenda de Belém…",
    empty: "Aucun événement trouvé pour ce filtre.",
    source: "Source",
    details: "En savoir plus",
    updated: "Agenda mis à jour",
    filters: "Filtres des événements",
  },
} as const;

const verificationLabels = { pt: "Consultado em", en: "Checked on", es: "Consultado el", nl: "Gecontroleerd op", fr: "Vérifié le" };
const reminder = { pt: "Datas e locais sujeitos a alterações. Confirme no site do organizador.", en: "Dates and venues may change. Check the organizer’s website.", es: "Fechas y lugares sujetos a cambios. Consulte al organizador.", nl: "Data en locaties kunnen wijzigen. Controleer de website van de organisator.", fr: "Dates et lieux susceptibles de changer. Consultez le site de l’organisateur." };

const localeByLanguage = { pt: "pt-BR", en: "en-US", es: "es-ES", nl: "nl-NL", fr: "fr-FR" } as const;

const annualEventsNl = [
  { prefix: "cirio-", name: "Círio de Nazaré", venue: "Nazaré en het historische centrum van Belém", source: "Traditionele evenementenkalender van Belém" },
  { prefix: "carnaval-", name: "Carnaval van Belém", venue: "Op verschillende locaties in de stad", source: "Nationale evenementenkalender" },
  { prefix: "arraial-", name: "Seizoen van de junifeesten", venue: "Belém · exacte data nog te bevestigen", source: "Jaarlijkse culturele agenda" },
  { prefix: "feira-livro-", name: "Pan-Amazonische boekenbeurs", venue: "Belém · datum en locatie nog te bevestigen", source: "Jaarlijkse culturele agenda" },
];

const annualEventsFr = [
  { prefix: "cirio-", name: "Círio de Nazaré", venue: "Nazaré et le centre historique de Belém", source: "Calendrier traditionnel de Belém" },
  { prefix: "carnaval-", name: "Carnaval de Belém", venue: "Programmation dans différents lieux de la ville", source: "Calendrier national" },
  { prefix: "arraial-", name: "Saison des fêtes de juin", venue: "Belém · dates précises à confirmer", source: "Calendrier culturel annuel" },
  { prefix: "feira-livro-", name: "Salon panamazonien du livre et des voix plurielles", venue: "Belém · date et lieu à confirmer", source: "Calendrier culturel annuel" },
];

export function EventsSection({ language }: { language: Language }) {
  const [events, setEvents] = useState<CityEvent[]>([]);
  const [filter, setFilter] = useState<"all" | "live" | "annual">("live");
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState("");
  const t = content[language];

  useEffect(() => {
    let active = true;
    fetch("/api/events")
      .then((response): Promise<{ events: CityEvent[]; updatedAt: string }> => response.ok ? response.json() : Promise.reject())
      .then((data: { events: CityEvent[]; updatedAt: string }) => {
        if (!active) return;
        setEvents(data.events);
        setUpdatedAt(data.updatedAt);
      })
      .catch(() => undefined)
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const visibleEvents = useMemo(() => events.filter((event) => filter === "all" || event.kind === filter), [events, filter]);
  const formatter = new Intl.DateTimeFormat(localeByLanguage[language], { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Belem" });

  return (
    <section className="events-section" id="eventos">
      <div className="events-inner">
        <div className="events-heading-row">
          <div className="section-heading">
            <span>{t.eyebrow}</span>
            <h2>{t.title}</h2>
            <p>{t.intro}</p>
          </div>
          <div className="event-filters" aria-label={language === "fr" ? content.fr.filters : language === "nl" ? content.nl.filters : language === "en" ? "Event filters" : language === "es" ? "Filtros de eventos" : "Filtros de eventos"}>
            {(["all", "live", "annual"] as const).map((value) => (
              <button key={value} onClick={() => setFilter(value)} className={filter === value ? "active" : ""} aria-pressed={filter === value}>
                {value === "all" ? t.all : value === "live" ? t.upcoming : t.annual}
              </button>
            ))}
          </div>
        </div>

        {loading ? <div className="events-state"><RefreshCw className="spin" /> {t.loading}</div> : visibleEvents.length === 0 ? <div className="events-state">{t.empty}</div> : (
          <div className="events-grid">
            {visibleEvents.map((event) => {
              const translations = language === "fr" ? annualEventsFr : language === "nl" ? annualEventsNl : [];
              const translation = translations.find((item) => event.id.startsWith(item.prefix));
              return (
              <article className="event-card" key={event.id}>
                <div className="event-date"><CalendarDays /><strong>{formatter.format(new Date(`${event.date}T12:00:00-03:00`))}</strong></div>
                <span className={`event-kind ${event.kind}`}><Sparkles /> {event.kind === "live" ? t.upcoming : t.annual}</span>
                <h3>{translation?.name ?? event.name}</h3>
                <p><MapPin /> {translation?.venue ?? event.venue}{event.city ? ` · ${event.city}` : ""}</p>
                {event.verifiedOn && <small>{verificationLabels[language]}: {formatter.format(new Date(`${event.verifiedOn}T12:00:00-03:00`))}</small>}
                <div className="event-footer"><small>{t.source}: {translation?.source ?? event.source}</small>{event.url && <a href={event.url} target="_blank" rel="noreferrer">{t.details}<ArrowUpRight /></a>}</div>
              </article>
              );
            })}
          </div>
        )}
        {updatedAt && <p className="events-updated"><Clock3 /> {reminder[language]}</p>}
      </div>
    </section>
  );
}
