import { DateTime } from "luxon";
import { findVenue, formatVenueLocation } from "./venues.js";

export interface RawMatch {
  matchNumber?: string | number | null;
  date?: string;
  time?: string;
  homeTeam?: string;
  awayTeam?: string;
  title?: string;
  group?: string;
  round?: string;
  venue?: string;
  startUtc?: string;
  sourceUrl?: string;
}

export interface NormalizedMatch {
  id: string;
  matchNumber: string | number | null;
  startUtc: string;
  homeTeam: string;
  awayTeam: string;
  title: string;
  round: string;
  group: string;
  venue: string;
  realVenueName: string;
  stadiumAddress: string;
  city: string;
  region: string;
  country: string;
  timezone: string;
  sourceUrl: string;
}

interface ParseMatchDateTimeInput {
  date: string;
  time: string;
  timezone: string;
}

export function slugify(value: string = ""): string {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeTeamName(value: string = ""): string {
  const replacements = new Map([
    ["United States", "USA"],
    ["U.S.", "USA"],
    ["US", "USA"],
    ["Korea Republic", "South Korea"],
    ["IR Iran", "Iran"],
    ["Cote d'Ivoire", "Ivory Coast"],
    ["Côte d'Ivoire", "Ivory Coast"],
    ["Cabo Verde", "Cape Verde"],
    ["Türkiye", "Turkey"],
    ["Turkiye", "Turkey"],
    ["Congo DR", "DR Congo"]
  ]);
  const trimmed = String(value || "").trim();
  return replacements.get(trimmed) || trimmed;
}

export function parseMatchDateTime({ date, time, timezone }: ParseMatchDateTimeInput): DateTime {
  const formats = [
    "yyyy-MM-dd h:mm a",
    "yyyy-MM-dd H:mm",
    "MMMM d, yyyy h:mm a",
    "MMMM d, yyyy H:mm",
    "ccc, LLLL d, yyyy h:mm a",
    "cccc, LLLL d, yyyy h:mm a"
  ];
  const text = `${date} ${time}`.replace(/\s+/g, " ").trim();

  for (const format of formats) {
    const parsed = DateTime.fromFormat(text, format, { zone: timezone, locale: "en" });
    if (parsed.isValid) return parsed.toUTC();
  }

  const isoParsed = DateTime.fromISO(text, { zone: timezone });
  if (isoParsed.isValid) return isoParsed.toUTC();

  throw new Error(`Unable to parse match date/time "${text}" in ${timezone}`);
}

export function normalizeRawMatch(raw: RawMatch, index: number): NormalizedMatch {
  const venueName = raw.venue || "";
  const venue = findVenue(venueName);
  if (!venue) {
    throw new Error(`Unknown venue "${raw.venue}" for ${raw.homeTeam || raw.title || "match"}`);
  }

  if (!raw.startUtc && (!raw.date || !raw.time)) {
    throw new Error(`Missing date/time for ${raw.homeTeam || raw.title || "match"}`);
  }

  const startUtc = raw.startUtc
    ? DateTime.fromISO(raw.startUtc, { zone: "utc" })
    : parseMatchDateTime({ date: raw.date as string, time: raw.time as string, timezone: venue.timezone });

  if (!startUtc.isValid) {
    throw new Error(`Invalid start time for match at ${raw.venue}`);
  }
  const startUtcIso = startUtc.toISO();
  if (!startUtcIso) {
    throw new Error(`Invalid UTC time for match at ${raw.venue}`);
  }

  const homeTeam = normalizeTeamName(raw.homeTeam || "");
  const awayTeam = normalizeTeamName(raw.awayTeam || "");
  const title = raw.title || `${homeTeam} vs ${awayTeam}`;
  const group = raw.group ? String(raw.group).replace(/^Group\s+/i, "").trim().toUpperCase() : "";
  const round = raw.round || (group ? "Group Stage" : "Knockout Stage");
  const number = raw.matchNumber ? `match-${raw.matchNumber}` : `match-${index + 1}`;

  return {
    id: slugify(`${number}-${title}-${venue.fifaName}-${startUtc.toISODate()}`),
    matchNumber: raw.matchNumber || null,
    startUtc: startUtcIso,
    homeTeam,
    awayTeam,
    title,
    round,
    group,
    venue: venue.fifaName,
    realVenueName: venue.realName,
    stadiumAddress: formatVenueLocation(venue),
    city: venue.city,
    region: venue.region,
    country: venue.country,
    timezone: venue.timezone,
    sourceUrl: raw.sourceUrl || ""
  };
}

export function normalizeSchedule(rawMatches: RawMatch[]): NormalizedMatch[] {
  return rawMatches.map((match, index) => normalizeRawMatch(match, index));
}