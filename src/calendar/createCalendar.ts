import ical, { ICalAlarmType, ICalCalendarMethod } from "ical-generator";
import { DateTime } from "luxon";
import type { NormalizedMatch } from "../schedule/normalize.js";

interface CalendarOptions {
  name?: string;
  durationHours?: number;
  reminderMinutes?: number;
}

export function createCalendar(matches: NormalizedMatch[], options: CalendarOptions = {}) {
  const calendar = ical({
    name: options.name || "World Cup 2026",
    prodId: {
      company: "local",
      product: "world-cup-2026-calendar-generator",
      language: "EN"
    },
    method: ICalCalendarMethod.PUBLISH,
    timezone: "UTC"
  });

  for (const match of matches) {
    const start = DateTime.fromISO(match.startUtc, { zone: "utc" });
    const end = start.plus({ hours: options.durationHours || 2 });
    const groupLine = match.group ? `Group ${match.group}` : match.round;
    const description = [
      `${match.title}`,
      `${match.round}${match.group ? ` - Group ${match.group}` : ""}`,
      `Venue: ${match.venue}${match.realVenueName ? ` (${match.realVenueName})` : ""}`,
      `Address: ${match.stadiumAddress}`,
      `Host city: ${match.city}, ${match.country}`,
      match.sourceUrl ? `Source: ${match.sourceUrl}` : null
    ].filter(Boolean).join("\n");

    const event = calendar.createEvent({
      id: `${match.id}@world-cup-2026.local`,
      start: start.toJSDate(),
      end: end.toJSDate(),
      summary: match.title,
      description,
      location: match.stadiumAddress,
      categories: [
        { name: "FIFA World Cup 2026" },
        { name: groupLine }
      ],
      url: match.sourceUrl || undefined
    });

    if (options.reminderMinutes !== 0) {
      event.createAlarm({
        type: ICalAlarmType.display,
        trigger: 60 * (options.reminderMinutes || 30),
        description: `${match.title} starts soon`
      });
    }
  }

  return calendar;
}