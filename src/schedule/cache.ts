import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { NormalizedMatch } from "./normalize.js";
import { fetchSchedule } from "./fetchSchedule.js";

interface LoadScheduleOptions {
  refresh?: boolean;
}

export async function loadSchedule(cachePath: string, options: LoadScheduleOptions = {}): Promise<NormalizedMatch[]> {
  if (!options.refresh) {
    try {
      const cached = await readFile(cachePath, "utf8");
      return JSON.parse(cached) as NormalizedMatch[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  const matches = await fetchSchedule();
  await mkdir(dirname(cachePath), { recursive: true });
  await writeFile(cachePath, `${JSON.stringify(matches, null, 2)}\n`);
  return matches;
}