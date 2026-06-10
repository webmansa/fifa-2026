import assert from "node:assert/strict";
import test from "node:test";
import { buildOutputName, filterMatches } from "../src/schedule/filterMatches.js";
import type { NormalizedMatch } from "../src/schedule/normalize.js";

const sampleMatches: NormalizedMatch[] = [
  {
    id: "match-1",
    matchNumber: "1",
    startUtc: "2026-06-11T19:00:00.000Z",
    homeTeam: "USA",
    awayTeam: "South Africa",
    title: "USA vs South Africa",
    round: "Group Stage",
    group: "A",
    venue: "Mexico City Stadium",
    realVenueName: "Estadio Azteca",
    stadiumAddress: "Mexico City Stadium, Mexico City",
    city: "Mexico City",
    region: "CDMX",
    country: "Mexico",
    timezone: "America/Mexico_City",
    sourceUrl: ""
  },
  {
    id: "match-2",
    matchNumber: "2",
    startUtc: "2026-06-18T19:00:00.000Z",
    homeTeam: "Canada",
    awayTeam: "Japan",
    title: "Canada vs Japan",
    round: "Group Stage",
    group: "B",
    venue: "Toronto Stadium",
    realVenueName: "BMO Field",
    stadiumAddress: "Toronto Stadium, Toronto",
    city: "Toronto",
    region: "ON",
    country: "Canada",
    timezone: "America/Toronto",
    sourceUrl: ""
  }
];

test("filterMatches supports team and date windows", () => {
  const filtered = filterMatches(sampleMatches, {
    team: "usa",
    from: "2026-06-10",
    to: "2026-06-12"
  });

  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, "match-1");
});

test("buildOutputName includes active filters", () => {
  const name = buildOutputName({
    team: "USA",
    group: "A",
    venue: "Mexico City",
    from: "2026-06-11",
    to: "2026-06-20"
  });

  assert.equal(name, "world-cup-2026-team-usa-group-a-venue-mexico-city-2026-06-11-to-2026-06-20.ics");
});
