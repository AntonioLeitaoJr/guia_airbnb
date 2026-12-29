import test from "node:test";
import assert from "node:assert/strict";
import { collectPublicCatalog, parsePublicCatalog } from "../lib/events-public-catalog.ts";

const today = "2026-12-28";
const event = {
  id: 700, name: "Show experimental", status: "ativo", starts_at: "2027-01-17T15:00:00.000-03:00",
  ends_at: null, is_online: false, is_closed: false,
  url: "https://virtualticket.com.br/evento/show-experimental",
  location: { name: "Espaço de teste", city: "Belém", state: "PA", state_abbr: null },
};
const payload = (data: unknown[], current_page = 1, last_page = 1) => ({
  data, meta: { total: data.length, per_page: 50, current_page, last_page },
});

test("verified public schema maps only to unpublished, unclassified candidates", () => {
  const parsed = parsePublicCatalog("virtualticket", payload([event]), today);
  assert.equal(parsed.candidates.length, 1);
  assert.equal(parsed.candidates[0].date, "2027-01-17");
  assert.equal(parsed.candidates[0].category, "unverified");
  assert.equal(parsed.candidates[0].source, "Virtualticket");
  assert.equal("kind" in parsed.candidates[0], false);
});

test("rejects other states, outside region, expired, closed, online, malformed, not active and untrusted links", () => {
  const invalid = [
    {...event, location:{...event.location,city:"Santarém"}},
    {...event, location:{...event.location,state:"AM"}},
    {...event, starts_at:"2026-12-27T10:00:00-03:00"},
    {...event, starts_at:"2027-02-30T10:00:00-03:00"},
    {...event, starts_at:"2027-01-17T10:00:00"},
    {...event, ends_at:"2027-01-16T10:00:00-03:00"},
    {...event, status:"cancelado"}, {...event,is_closed:true}, {...event,is_online:true},
    {...event,url:"https://third-party.example/evento/show"},
    {...event,url:"javascript:alert(1)"}, {...event,id:-1},
  ];
  assert.deepEqual(parsePublicCatalog("virtualticket",payload(invalid),today).candidates,[]);
  assert.throws(()=>parsePublicCatalog("virtualticket",{error:"bad"},today));
});

test("converts explicit timestamps to Belém date and preserves multi-day events", () => {
  const result = parsePublicCatalog("virtualticket",payload([
    {...event,starts_at:"2026-12-28T01:00:00Z", ends_at:"2026-12-28T06:00:00Z"},
  ]),today);
  assert.equal(result.candidates[0].date,"2026-12-27");
  assert.equal(result.candidates[0].endDate,"2026-12-28");
});

test("bounded reader distinguishes complete empty results from HTTP errors", async () => {
  const response = (data: unknown) => new Response(JSON.stringify(data), {
    headers: {"content-type":"application/json"},
  });
  const calls: string[]=[];
  const fetcher: typeof fetch = async input => {
    calls.push(String(input)); return response(payload([]));
  };
  const result = await collectPublicCatalog("stingressos",today,fetcher);
  assert.deepEqual(result,{candidates:[],total:0,complete:true});
  assert.equal(calls.length,1);
  assert.match(calls[0],/^https:\/\/stingressos\.com\.br\/api\/public\/v1\/events\?/);
  assert.equal(new URL(calls[0]).searchParams.get("state"),"PA");
  await assert.rejects(collectPublicCatalog("stingressos",today,async()=>new Response("unavailable",{status:503})));
});

test("pagination is bounded; partial result is explicitly incomplete", async () => {
  let calls=0;
  const fetcher: typeof fetch = async () => {
    calls++;
    return new Response(JSON.stringify(payload([event],calls,5)),{headers: {"content-type":"application/json"}});
  };
  const result=await collectPublicCatalog("virtualticket",today,fetcher);
  assert.equal(calls,3);
  assert.equal(result.complete,false);
  assert.equal(result.candidates.length,1);
});
