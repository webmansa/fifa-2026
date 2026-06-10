import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Command } from "commander";
import { createCalendar } from "../calendar/index.js";
import { buildOutputName, filterMatches, loadSchedule, type FilterOptions } from "../schedule/index.js";

interface CliOptions extends FilterOptions {
  out?: string;
  cache: string;
  refresh?: boolean;
  durationHours: number;
  reminderMinutes: number;
}

const program = new Command();

program
  .name("world-cup-2026-calendar")
  .description("Fetch the World Cup 2026 schedule and generate timezone-safe ICS calendars.")
  .option("--team <team>", "filter by team name")
  .option("--group <group>", "filter by group letter")
  .option("--venue <venue>", "filter by venue, stadium, city, or address")
  .option("--from <yyyy-mm-dd>", "include matches on or after this date")
  .option("--to <yyyy-mm-dd>", "include matches on or before this date")
  .option("--out <path>", "output ICS path")
  .option("--cache <path>", "schedule cache path", "work/cache/schedule.json")
  .option("--refresh", "ignore cache and fetch the schedule again")
  .option("--duration-hours <hours>", "calendar event duration", Number.parseFloat, 2)
  .option("--reminder-minutes <minutes>", "minutes before kickoff for display alarm; use 0 to disable", Number.parseInt, 30)
  .parse();

const options = program.opts<CliOptions>();
const cachePath = resolve(options.cache);
const outputPath = resolve(options.out || `outputs/${buildOutputName(options)}`);

const matches = await loadSchedule(cachePath, { refresh: options.refresh });
const selectedMatches = filterMatches(matches, options);

if (selectedMatches.length === 0) {
  throw new Error("No matches matched the selected filters.");
}

const calendar = createCalendar(selectedMatches, {
  name: "World Cup 2026",
  durationHours: options.durationHours,
  reminderMinutes: options.reminderMinutes
});

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, calendar.toString());

console.log(`Wrote ${selectedMatches.length} matches to ${outputPath}`);