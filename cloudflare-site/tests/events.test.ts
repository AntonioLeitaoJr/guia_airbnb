import test from "node:test";
import assert from "node:assert/strict";
import { localToday, mergeEvents, safeUrl, validDate, isRegionalCity } from "../lib/events-core.ts";
import { parseMapaEvents } from "../lib/events-mapa.ts";
import type { EventItem } from "../lib/events-core.ts";

const today = "2026-12-17";
const event: EventItem = { id: "a", name: "Música", date: "2027-01-09", venue: "Hangar", city: "Belém", kind: "live", source: "Organizer", url: "https://example.com/event" };
test("Belém timezone keeps same-day events after UTC midnight", () => {
  assert.equal(localToday(new Date("2026-12-18T02:59:00Z")), today);
  assert.equal(localToday(new Date("2026-12-18T03:00:00Z")), "2026-12-18");
  assert.equal(mergeEvents([[{...event, date: today}]], today).length, 1);
});
test("invalid dates, unsafe URLs, out-of-region and past events are excluded", () => {
  assert.equal(validDate("2027-02-30"), false);
  assert.equal(safeUrl("javascript:alert(1)"), undefined);
  assert.equal(safeUrl("https://name:secret@example.com"), undefined);
  assert.deepEqual(mergeEvents([[{...event, id:"1", date:"2026-12-16"}, {...event,id:"2",city:"Santarém"}, {...event,id:"3",url:"http://example.com"}, {...event,id:"4",date:"2027-02-30"}]], today), []);
});
test("normalization deduplicates exact factual matches but keeps separate venues", () => {
  const duplicate = {...event, id:"b", name:"MUSICA", city:"Belem", venue:"HANGAR"};
  const different = {...event, id:"c", venue:"Mangueirão"};
  assert.equal(mergeEvents([[event], [duplicate, different]], today).length, 2);
  assert.equal(mergeEvents([[event], [duplicate]], today)[0].source, "Organizer");
});
test("experimental Mapa adapter rejects incomplete, non-music and recurring entries", () => {
  const fixture = { id: 1, name: "Festival", terms: { linguagem: ["Música"] }, occurrences: [{ id: 3, space: { name: "Hangar", En_Municipio: "Belém" }, rule: { startsOn: "2027-01-09", frequency: "once" } }] };
  assert.equal(parseMapaEvents([fixture], today).length, 1);
  assert.equal(parseMapaEvents([{...fixture,terms:{linguagem:["Música Popular"]}}],today).length,1);
  assert.deepEqual(parseMapaEvents([{...fixture,terms:{linguagem:["Cinema"]}}], today), []);
  assert.deepEqual(parseMapaEvents([{...fixture,occurrences:[{...fixture.occurrences[0],rule:{startsOn:"2027-01-09",frequency:"weekly"}}]}], today), []);
  assert.throws(() => parseMapaEvents({error:"bad"}, today));
});


test("regional coverage includes the expanded area without accepting unrelated Pará cities", () => {
  for (const city of ["Castanhal", "Outeiro", "Ananindeua", "Ilha do Combu", "Santa Izabel do Pará", "Santo Antônio do Tauá", "Vigia de Nazaré"]) assert.equal(isRegionalCity(city),true);
  assert.equal(isRegionalCity("Abaetetuba"),false);
  assert.equal(isRegionalCity("Santarém"),false);
});
