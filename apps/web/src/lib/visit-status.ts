import "server-only";
import { headers } from "next/headers";

import { redis } from "~/lib/redis";

const visitKey = "visit:status";
const names =
  typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export type VisitState = {
  city: string;
  country: string;
};

function displayName(code: string) {
  try {
    return names?.of(code);
  } catch {
    return undefined;
  }
}

function tidy(value: string) {
  return Array.from(value)
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

function decode(value: string | null) {
  if (!value) return null;

  const text = tidy(value);

  if (!text) return null;

  const next = text.replace(/\+/g, " ");

  if (!/%[0-9A-Fa-f]{2}/.test(next)) return next;

  try {
    return tidy(decodeURIComponent(next));
  } catch {
    return text;
  }
}

function country(value: string | null) {
  const text = decode(value);

  if (!text) return null;
  if (!/^[A-Za-z]{2}$/.test(text)) return text;

  const code = text.toUpperCase();
  const label = displayName(code);

  if (label && label !== code) return tidy(label);

  return code;
}

function region(value: string | null) {
  const text = decode(value);
  if (!text) return null;
  return /^[A-Za-z0-9]{1,8}$/.test(text) ? text.toUpperCase() : text;
}

function createVisit(
  cityValue: string | null,
  regionValue: string | null,
  countryValue: string | null,
) {
  const city = decode(cityValue) || region(regionValue);
  const countryName = country(countryValue);

  if (!city || !countryName) return null;

  return {
    city,
    country: countryName,
  } satisfies VisitState;
}

function parseVisit(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const city = "city" in value && typeof value.city === "string" ? tidy(value.city) : "";
  const countryName =
    "country" in value && typeof value.country === "string" ? tidy(value.country) : "";

  if (!city || !countryName) return null;

  return {
    city,
    country: countryName,
  } satisfies VisitState;
}

function sameVisit(a: VisitState | null, b: VisitState) {
  return a?.city === b.city && a.country === b.country;
}

export function visitLabel(visit: VisitState | null) {
  if (!visit) return null;
  return `Last visited user from ${visit.city}, ${visit.country}`;
}

/** This visitor's city from Vercel's geo headers, or the last stored one when the headers are missing. */
export async function getVisitState(): Promise<VisitState | null> {
  try {
    const head = await headers();
    const cached = parseVisit(await redis.get(visitKey));
    const current = createVisit(
      head.get("x-vercel-ip-city"),
      head.get("x-vercel-ip-country-region"),
      head.get("x-vercel-ip-country"),
    );

    if (!current) return cached;
    if (sameVisit(cached, current)) return current;

    await redis.set(visitKey, current);

    return current;
  } catch {
    return null;
  }
}
