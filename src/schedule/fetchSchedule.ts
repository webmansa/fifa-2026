import { load } from "cheerio";
import type { RawMatch } from "./normalize.js";
import { normalizeSchedule } from "./normalize.js";

const SOURCES = {
  fourFourTwo: "https://www.fourfourtwo.com/features/world-cup-2026-fixtures-schedule",
  wikipedia: "https://en.wikipedia.org/wiki/2026_FIFA_World_Cup"
};

const MATCH_RE = /^(?:(\d+)\s+)?(.+?)\s+v(?:s\.?|)\s+(.+?)(?:\s+(Group\s+[A-L]|Round of 32|Round of 16|Quarter-?finals?|Semi-?finals?|Match for third place|Final))?\s+(.+?)(?:\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)))?$/i;
const WIKIPEDIA_DATETIME_RE = /^(June|July)\s+(\d{1,2}),\s*(2026)\s+(\d{1,2}:\d{2})\s*([ap])m$/i;
const WIKIPEDIA_DATE_RE = /^(June|July)\s+(\d{1,2}),\s*(2026)$/i;
const WIKIPEDIA_TIME_RE = /^(\d{1,2}:\d{2})\s*([ap])m$/i;
const WIKIPEDIA_TEAMS_RE = /^(.+?)\s+(\d{1,3})\s+v(?:s\.?|)\s+(.+)$/i;
const WIKIPEDIA_FULL_MATCH_RE = /(June|July)\s+(\d{1,2}),\s*(2026)\s+(\d{1,2}:\d{2})\s*([ap])m\s+(.+?)\s+(\d{1,3})\s+v(?:s\.?|)\s+(.+?)\s+([A-Za-z0-9'.,\-\s]+)/gi;

const STATIC_KNOCKOUT_MATCHES: RawMatch[] = [];

function cleanText(value: string): string {
  return String(value || "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function dateFromHeading(value: string): string | null {
  const text = cleanText(value);
  const withWeekday = text.match(/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:day)?,?\s+(June|July)\s+(\d{1,2})(?:,\s*(\d{4}))?$/i);
  if (withWeekday) return `${withWeekday[1]} ${withWeekday[2]}, ${withWeekday[3] || "2026"}`;

  const monthDay = text.match(/^(June|July)\s+(\d{1,2})(?:,\s*(\d{4}))?$/i);
  if (monthDay) return `${monthDay[1]} ${monthDay[2]}, ${monthDay[3] || "2026"}`;

  return null;
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "user-agent": "world-cup-2026-calendar-generator/1.0"
    }
  });

  if (!response.ok) {
    throw new Error(`Request failed for ${url}: ${response.status}`);
  }

  return response.text();
}

function parseMatchLine(line: string, date: string, sourceUrl: string): RawMatch | null {
  const cleaned = cleanText(line);
  const match = cleaned.match(MATCH_RE);
  if (!match) return null;

  const roundOrGroup = cleanText(match[4]);
  const isGroup = /^Group/i.test(roundOrGroup);
  return {
    matchNumber: match[1] || null,
    date,
    time: match[6] ? cleanText(match[6]).replace(/^(\d{1,2})\s*(am|pm)$/i, "$1:00 $2") : "12:00 PM",
    homeTeam: cleanText(match[2]),
    awayTeam: cleanText(match[3]),
    group: isGroup ? roundOrGroup.replace(/^Group\s+/i, "") : "",
    round: isGroup || !roundOrGroup ? "Group Stage" : roundOrGroup,
    venue: cleanText(match[5]),
    sourceUrl
  };
}

function parseFixtureText(text: string, sourceUrl: string): RawMatch[] {
  const lines = text
    .split(/\n+/)
    .map(cleanText)
    .filter(Boolean);
  const matches = [];
  let currentDate = null;

  for (const line of lines) {
    const maybeDate = dateFromHeading(line);
    if (maybeDate) {
      currentDate = maybeDate;
      continue;
    }

    if (!currentDate) continue;
    const parsed = parseMatchLine(line, currentDate, sourceUrl);
    if (parsed) matches.push(parsed);
  }

  return matches;
}

export function parseFourFourTwo(html: string, sourceUrl = SOURCES.fourFourTwo): RawMatch[] {
  const $ = load(html);
  const content = $("article, main, body").text();
  return parseFixtureText(content, sourceUrl);
}

export function parseWikipedia(html: string, sourceUrl = SOURCES.wikipedia): RawMatch[] {
  const $ = load(html);
  const footballBoxes = $("div.footballbox");
  const matches: RawMatch[] = [];
  footballBoxes.each((_, element) => {
    const box = $(element);
    const scoreText = cleanText(box.find("th.fscore").first().text());
    const numberMatch = scoreText.match(/Match\s*(\d{1,3})/i);
    if (!numberMatch) return;

    const matchNumber = numberMatch[1];
    const number = Number(matchNumber);
    const round = number <= 72
      ? "Group Stage"
      : number <= 88
        ? "Round of 32"
        : number <= 96
          ? "Round of 16"
          : number <= 100
            ? "Quarter-finals"
            : number <= 102
              ? "Semi-finals"
              : number === 103
                ? "Third-place play-off"
                : "Final";

    const group = number <= 72
      ? String.fromCharCode("A".charCodeAt(0) + Math.floor((number - 1) / 6))
      : "";

    const rawDate = cleanText(box.find(".fdate").first().text());
    const date = rawDate
      .replace(/\(\d{4}-\d{2}-\d{2}\)/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const rawTime = cleanText(box.find(".ftime").first().text());
    const timeMatch = rawTime.match(/(\d{1,2}:\d{2})\s*([ap])\.?m\.?/i);
    if (!timeMatch || !date) return;
    const time = `${timeMatch[1]} ${timeMatch[2].toLowerCase() === "p" ? "PM" : "AM"}`;

    const homeTeam = cleanText(box.find("th.fhome [itemprop='name']").first().text()) || cleanText(box.find("th.fhome").first().text());
    const awayTeam = cleanText(box.find("th.faway [itemprop='name']").first().text()) || cleanText(box.find("th.faway").first().text());
    if (!homeTeam || !awayTeam) return;

    const venue = cleanText(box.find("div.fright").first().text())
      .replace(/Referee:.+$/i, "")
      .trim();

    matches.push({
      matchNumber,
      date,
      time,
      homeTeam,
      awayTeam,
      group,
      round,
      venue,
      sourceUrl
    });
  });

  return matches.sort((a, b) => Number(a.matchNumber || 0) - Number(b.matchNumber || 0));
}

export async function fetchRawSchedule(): Promise<RawMatch[]> {
  const errors = [];
  const expectedMatches = 104;

  try {
    const html = await fetchText(SOURCES.fourFourTwo);
    const matches = parseFourFourTwo(html, SOURCES.fourFourTwo);
    if (matches.length >= expectedMatches) return matches;
    errors.push(`FourFourTwo parser found only ${matches.length} matches`);
  } catch (error) {
    errors.push((error as Error).message);
  }

  try {
    const html = await fetchText(SOURCES.wikipedia);
    const matches = parseWikipedia(html, SOURCES.wikipedia);
    if (matches.length === 72) {
      return [...matches, ...STATIC_KNOCKOUT_MATCHES];
    }
    if (matches.length >= expectedMatches) return matches;
    errors.push(`Wikipedia parser found only ${matches.length} matches`);
  } catch (error) {
    errors.push((error as Error).message);
  }

  throw new Error(`Unable to fetch a usable schedule. ${errors.join("; ")}`);
}

export async function fetchSchedule() {
  const rawMatches = await fetchRawSchedule();
  return normalizeSchedule(rawMatches);
}