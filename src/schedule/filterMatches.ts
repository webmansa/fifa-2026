import { DateTime } from "luxon";
import type { NormalizedMatch } from "./normalize.js";
import { slugify } from "./normalize.js";

export interface FilterOptions {
  team?: string;
  group?: string;
  venue?: string;
  from?: string;
  to?: string;
}

function includesNormalized(value: string, query: string): boolean {
  return slugify(value).includes(slugify(query));
}

export function filterMatches(matches: NormalizedMatch[], options: FilterOptions = {}): NormalizedMatch[] {
  return matches.filter((match) => {
    if (options.team) {
      const teamMatches = includesNormalized(match.homeTeam, options.team) || includesNormalized(match.awayTeam, options.team);
      if (!teamMatches) return false;
    }

    if (options.group) {
      if (slugify(match.group) !== slugify(options.group)) return false;
    }

    if (options.venue) {
      const venueQuery = options.venue;
      const venueMatches = [match.venue, match.realVenueName, match.city, match.stadiumAddress]
        .filter(Boolean)
        .some((value) => includesNormalized(value, venueQuery));
      if (!venueMatches) return false;
    }

    const start = DateTime.fromISO(match.startUtc, { zone: "utc" });
    if (options.from) {
      const from = DateTime.fromISO(options.from, { zone: "utc" }).startOf("day");
      if (start < from) return false;
    }

    if (options.to) {
      const to = DateTime.fromISO(options.to, { zone: "utc" }).endOf("day");
      if (start > to) return false;
    }

    return true;
  });
}

export function buildOutputName(options: FilterOptions = {}): string {
  const parts = ["world-cup-2026"];
  if (options.team) parts.push("team", slugify(options.team));
  if (options.group) parts.push("group", slugify(options.group));
  if (options.venue) parts.push("venue", slugify(options.venue));
  if (options.from || options.to) {
    parts.push([options.from || "start", options.to || "end"].map(slugify).join("-to-"));
  }
  if (parts.length === 1) parts.push("all");
  return `${parts.join("-")}.ics`;
}