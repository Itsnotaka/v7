import "server-only";
import { cacheLife, cacheTag } from "next/cache";

import {
  DEFAULT_FOOTER_SIGNATURE_LIMIT,
  FOOTER_SIGNATURE_DATA_PREFIX,
  footerSignatureRecord,
  toFooterSignature,
  type FooterResult,
  type FooterSignature,
  type FooterSignatureInput,
  type FooterSignatureRecord,
  type FooterSignatureUpdateInput,
} from "~/lib/footer-signature";
import { redis } from "~/lib/redis";

const countKey = "footer:signatures:count";
const idsKey = "footer:signatures:ids";
const limitKey = "footer:signatures:limit";
const keyPrefix = "footer:signature:";

function key(id: string) {
  return `${keyPrefix}${id}`;
}

function extractAspect(svg: string): number {
  const decoded = svg.startsWith(FOOTER_SIGNATURE_DATA_PREFIX)
    ? Buffer.from(svg.slice(FOOTER_SIGNATURE_DATA_PREFIX.length).trim(), "base64").toString("utf8")
    : svg;
  const viewBox = decoded.match(/viewBox=["']([^"']+)["']/i);
  if (viewBox?.[1]) {
    const parts = viewBox[1].split(/\s+/).map(Number);
    const w = parts[2] ?? 0;
    const h = parts[3] ?? 0;
    if (w > 0 && h > 0) return w / h;
  }
  const w = Number(decoded.match(/width=["']([\d.]+)/i)?.[1]);
  const h = Number(decoded.match(/height=["']([\d.]+)/i)?.[1]);
  if (w > 0 && h > 0) return w / h;
  return 1;
}

function fail(message: string): FooterResult<never> {
  return { ok: false, message };
}

export async function getFooterSignatureLimit(): Promise<number> {
  const value = await redis.get<number>(limitKey);

  return typeof value === "number" && value > 0 ? value : DEFAULT_FOOTER_SIGNATURE_LIMIT;
}

export async function setFooterSignatureLimit(limit: number): Promise<void> {
  await redis.set(limitKey, limit);
}

export async function listFooterSignatures(): Promise<FooterSignatureRecord[]> {
  const ids = await redis.lrange<string>(idsKey, 0, -1);

  if (!Array.isArray(ids) || !ids.length) return [];

  const rows = await Promise.all(ids.map((id) => redis.get(key(id))));

  return rows.flatMap((row) => {
    const item = footerSignatureRecord.safeParse(row);

    return item.success ? item.data : [];
  });
}

export const footerSignaturesTag = "footer-signatures";

/**
 * Signatures for the prerendered footer. Kept until a Server Action calls `updateTag`; if Redis
 * is unreachable the empty board is kept for minutes only, so the next render tries again.
 */
export async function getFooterBoard(): Promise<{
  items: FooterSignature[];
  limit: number;
}> {
  "use cache";
  cacheTag(footerSignaturesTag);

  try {
    const [items, limit] = await Promise.all([listFooterSignatures(), getFooterSignatureLimit()]);

    cacheLife("max");

    return { items: items.map(toFooterSignature), limit };
  } catch {
    cacheLife("minutes");

    return { items: [], limit: DEFAULT_FOOTER_SIGNATURE_LIMIT };
  }
}

export function footerSignatureTag(id: string) {
  return `footer-signature:${id}`;
}

/** The raw SVG markup for one signature, or null when the id is unknown. */
export async function getFooterSignatureSvg(id: string): Promise<string | null> {
  "use cache";
  cacheTag(footerSignatureTag(id));

  const item = footerSignatureRecord.safeParse(await redis.get(key(id)));

  if (!item.success) {
    cacheLife("minutes");
    return null;
  }

  cacheLife("max");

  const { svg } = item.data;

  return svg.startsWith(FOOTER_SIGNATURE_DATA_PREFIX)
    ? Buffer.from(svg.slice(FOOTER_SIGNATURE_DATA_PREFIX.length).trim(), "base64").toString("utf8")
    : svg;
}

export async function createFooterSignature(
  input: FooterSignatureInput,
): Promise<FooterResult<FooterSignatureRecord>> {
  const aspect = extractAspect(input.svg);

  const [next, limit] = await Promise.all([redis.incr(countKey), getFooterSignatureLimit()]);

  if (next > limit) {
    await redis.decr(countKey);
    return fail(`The list is full. Only ${limit} signatures are allowed.`);
  }

  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const id = `${slug}-${crypto.randomUUID().slice(0, 8)}`;

  const item = footerSignatureRecord.parse({
    id,
    name: input.name,
    svg: input.svg,
    aspect,
    createdAt: Date.now(),
    verified: false,
  });

  try {
    await redis.set(key(item.id), item);
    await redis.rpush(idsKey, item.id);
  } catch {
    await redis.del(key(item.id));
    await redis.decr(countKey);
    return fail("Unable to save the signature");
  }

  return { ok: true, data: item };
}

export async function deleteFooterSignature(id: string): Promise<FooterResult<void>> {
  const existing = await redis.get(key(id));
  if (!existing) return fail("Signature not found");

  try {
    await redis.lrem(idsKey, 1, id);
    await redis.del(key(id));
    await redis.decr(countKey);
  } catch {
    return fail("Unable to delete the signature");
  }

  return { ok: true, data: undefined };
}

export async function updateFooterSignature(
  id: string,
  updates: FooterSignatureUpdateInput,
): Promise<FooterResult<FooterSignatureRecord>> {
  const existing = await redis.get(key(id));
  if (!existing) return fail("Signature not found");

  const parsed = footerSignatureRecord.safeParse(existing);
  if (!parsed.success) return fail("Invalid signature data");

  const updated = footerSignatureRecord.parse({ ...parsed.data, ...updates });

  try {
    await redis.set(key(id), updated);
  } catch {
    return fail("Unable to update the signature");
  }

  return { ok: true, data: updated };
}

export async function reorderFooterSignatures(ids: string[]): Promise<FooterResult<void>> {
  const current = new Set(await redis.lrange<string>(idsKey, 0, -1));

  if (ids.length !== current.size || !ids.every((id) => current.has(id))) {
    return fail("Submitted IDs must exactly match the current signature set");
  }

  await redis.del(idsKey);

  if (ids.length > 0) {
    await redis.rpush(idsKey, ...ids);
  }

  return { ok: true, data: undefined };
}
