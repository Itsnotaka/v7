"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { z } from "zod";

import { env } from "~/env";
import {
  footerSignatureInput,
  footerSignatureUpdateInput,
  toFooterSignature,
  type FooterResult,
  type FooterSignature,
  type FooterSignatureRecord,
} from "~/lib/footer-signature";
import {
  createFooterSignature,
  deleteFooterSignature,
  footerSignaturesTag,
  footerSignatureTag,
  reorderFooterSignatures,
  setFooterSignatureLimit,
  updateFooterSignature,
} from "~/lib/footer-signatures";

const adminCookie = "admin-session";
const unauthorized = { ok: false, message: "Unauthorized" } as const;

function refresh<T>(result: FooterResult<T>) {
  if (result.ok) updateTag(footerSignaturesTag);

  return result;
}

function slim(result: FooterResult<FooterSignatureRecord>) {
  return (
    result.ok ? { ok: true, data: toFooterSignature(result.data) } : result
  ) satisfies FooterResult<FooterSignature>;
}

function adminToken() {
  return createHash("sha256").update(env.ADMIN_PASSWORD).digest("hex");
}

async function isAdmin() {
  return (await cookies()).get(adminCookie)?.value === adminToken();
}

export async function signFooter(input: unknown) {
  const body = footerSignatureInput.safeParse(input);

  if (!body.success) {
    return {
      ok: false,
      message: "Invalid signature payload",
    } satisfies FooterResult<FooterSignature>;
  }

  return slim(refresh(await createFooterSignature(body.data)));
}

export async function verifyAdmin(password: string) {
  if (password !== env.ADMIN_PASSWORD) return false;

  (await cookies()).set(adminCookie, adminToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return true;
}

export async function updateSignature(id: string, updates: unknown) {
  if (!(await isAdmin())) return unauthorized;

  const body = footerSignatureUpdateInput.safeParse(updates);

  if (!body.success) {
    return {
      ok: false,
      message: "Invalid signature update",
    } satisfies FooterResult<FooterSignature>;
  }

  return slim(refresh(await updateFooterSignature(id, body.data)));
}

export async function deleteSignature(id: string) {
  if (!(await isAdmin())) return unauthorized;

  const result = refresh(await deleteFooterSignature(id));

  if (result.ok) updateTag(footerSignatureTag(id));

  return result;
}

export async function setSignatureLimit(limit: number) {
  if (!(await isAdmin())) return unauthorized;

  if (!Number.isInteger(limit) || limit < 1) {
    return {
      ok: false,
      message: "Invalid limit: must be a positive integer",
    } satisfies FooterResult<number>;
  }

  await setFooterSignatureLimit(limit);

  return refresh({ ok: true, data: limit });
}

export async function reorderSignatures(ids: unknown) {
  if (!(await isAdmin())) return unauthorized;

  const body = z.array(z.string()).safeParse(ids);

  if (!body.success) {
    return {
      ok: false,
      message: "Invalid payload: ids must be a string array",
    } satisfies FooterResult<void>;
  }

  return refresh(await reorderFooterSignatures(body.data));
}
