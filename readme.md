# World Cup 2026 Calendar Generator

Small Node.js CLI that fetches the World Cup 2026 fixture schedule and generates timezone-safe `.ics` calendars.

## Install

```sh
npm install
```

## Generate Calendars

```sh
npm run build-calendars
```

By default this writes `outputs/world-cup-2026-all.ics`.

Useful filters:

```sh
npm run build-calendars -- --team USA
npm run build-calendars -- --group A
npm run build-calendars -- --venue Dallas
npm run build-calendars -- --from 2026-06-11 --to 2026-06-20
npm run build-calendars -- --out outputs/my-calendar.ics
```

The generated calendars store event start/end times in UTC, so Apple Calendar, Google Calendar, Outlook, Android, and desktop calendar apps should display each match in the viewer's local timezone.

## Data

The CLI fetches public schedule pages and normalizes matches into `work/cache/schedule.json`. Stadium addresses and timezones come from `src/schedule/venues.ts`, so calendar locations are stable even when source fixture pages only show tournament venue names.

If the live schedule source changes its page structure, update the parsers in `src/schedule/fetchSchedule.ts`.