import assert from "node:assert/strict";
import test from "node:test";
import { parseMatchDateTime, normalizeRawMatch, normalizeTeamName, slugify } from "../src/schedule/normalize.js";

test("slugify removes punctuation and diacritics", () => {
  assert.equal(slugify("Côte d'Ivoire vs U.S."), "cote-d-ivoire-vs-u-s");
});

test("normalizeTeamName applies known replacements", () => {
  assert.equal(normalizeTeamName("United States"), "USA");
  assert.equal(normalizeTeamName("Turkiye"), "Turkey");
});

test("parseMatchDateTime parses long form date and converts to UTC", () => {
  const parsed = parseMatchDateTime({
    date: "June 11, 2026",
    time: "1:00 PM",
    timezone: "America/Mexico_City"
  });

  assert.equal(parsed.toISO(), "2026-06-11T19:00:00.000Z");
});

test("normalizeRawMatch enriches venue metadata", () => {
  const normalized = normalizeRawMatch({
    matchNumber: "1",
    date: "June 11, 2026",
    time: "1:00 PM",
    homeTeam: "United States",
    awayTeam: "Turkiye",
    venue: "Estadio Azteca"
  }, 0);

  assert.equal(normalized.homeTeam, "USA");
  assert.equal(normalized.awayTeam, "Turkey");
  assert.equal(normalized.venue, "Mexico City Stadium");
  assert.match(normalized.stadiumAddress, /Mexico City/);
});
