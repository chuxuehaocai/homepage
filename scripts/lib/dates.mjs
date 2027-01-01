export const siteTimeZone = process.env.SITE_TIME_ZONE ?? 'Asia/Shanghai';

const zoneFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: siteTimeZone,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const postTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: siteTimeZone,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const postDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: siteTimeZone,
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

function padNumber(value) {
  return String(value).padStart(2, '0');
}

function zonedParts(date) {
  const parts = {};

  for (const part of zoneFormatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }

  return parts;
}

function zoneOffsetMinutes(date) {
  const parts = zonedParts(date);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

export function toZonedIso(date) {
  const parts = zonedParts(date);
  const offset = zoneOffsetMinutes(date);
  const absolute = Math.abs(offset);

  return parts.year + '-' + padNumber(parts.month) + '-' + padNumber(parts.day) +
    'T' + padNumber(parts.hour) + ':' + padNumber(parts.minute) + ':' + padNumber(parts.second) +
    (offset < 0 ? '-' : '+') + padNumber(Math.floor(absolute / 60)) + ':' + padNumber(absolute % 60);
}

function wallTimeToInstant({ year, month, day, hour, minute, second }) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second);
  let instant = guess - zoneOffsetMinutes(new Date(guess)) * 60000;
  const adjusted = guess - zoneOffsetMinutes(new Date(instant)) * 60000;

  if (adjusted !== instant) instant = adjusted;

  return instant;
}

export function parseTimestamp(value) {
  const text = String(value).trim();
  const pattern =
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?(?:\s*(Z|[+-]\d{2}:?\d{2}))?$/;
  const match = text.match(pattern);

  if (match) {
    const [, year, month, day, hour = '0', minute = '0', second = '0', zone] = match;
    const dateOnly = !match[4];
    let instant;

    if (zone) {
      const cleaned = zone.replace(':', '');
      const offset = zone === 'Z'
        ? 0
        : (cleaned.startsWith('-') ? -1 : 1) *
          (Number(cleaned.slice(1, 3)) * 60 + Number(cleaned.slice(3, 5)));
      instant = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second)) -
        offset * 60000;
    } else {
      instant = wallTimeToInstant({
        year: Number(year),
        month: Number(month),
        day: Number(day),
        hour: Number(hour),
        minute: Number(minute),
        second: Number(second),
      });
    }

    if (Number.isNaN(instant)) return null;

    return { instant, iso: toZonedIso(new Date(instant)), dateOnly };
  }

  const parsed = new Date(text);

  if (Number.isNaN(parsed.getTime())) return null;

  return { instant: parsed.getTime(), iso: toZonedIso(parsed), dateOnly: false };
}

export function formatPostTime(post) {
  const date = new Date(post.instant);
  const formatter = post.dateOnly ? postDateFormatter : postTimeFormatter;
  return formatter.format(date);
}
