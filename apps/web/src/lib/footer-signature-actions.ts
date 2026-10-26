"use server";

import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { z } from "zod";

import { env } from "~/env";
import {
  footerSignatureInput,
  footerSignatureUpdateInput,
  type FooterResult,
  type FooterSignatureRecord,
} from "~/lib/footer-signature";
import {
  createFooterSignature,
  deleteFooterSignature,
  reorderFooterSignatures,
  setFooterSignatureLimit,
  updateFooterSignature,
} from "~/lib/footer-signatures";

const adminCookie = "admin-session";
const unauthorized = { ok: false, message: "Unauthorized" } as const;

function adminToken() {
  return createHash("sha256").update(env.ADMIN_PASSWORD).digest("hex");
}

async function isAdmin() {
  return (await cookies()).get(adminCookie)?.value === adminToken();
}

export async function signFooter(input: unknown): Promise<FooterResult<FooterSignatureRecord>> {
  const body = footerSignatureInput.safeParse(input);

  if (!body.success) return { ok: false, message: "Invalid signature payload" };

  return createFooterSignature(body.data);
}

/** Exchanges the admin password for an httpOnly session cookie that the actions below check. */
export async function verifyAdmin(password: string): Promise<boolean> {
  if (password !== env.ADMIN_PASSWORD) return false;

  (await cookies()).set(adminCookie, adminToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return true;
}

export async function updateSignature(
  id: string,
  updates: unknown,
): Promise<FooterResult<FooterSignatureRecord>> {
  if (!(await isAdmin())) return unauthorized;

  const body = footerSignatureUpdateInput.safeParse(updates);

  if (!body.success) return { ok: false, message: "Invalid signature update" };

  return updateFooterSignature(id, body.data);
}

export async function deleteSignature(id: string): Promise<FooterResult<void>> {
  if (!(await isAdmin())) return unauthorized;

  return deleteFooterSignature(id);
}

export async function setSignatureLimit(limit: number): Promise<FooterResult<number>> {
  if (!(await isAdmin())) return unauthorized;

  if (!Number.isInteger(limit) || limit < 1) {
    return { ok: false, message: "Invalid limit: must be a positive integer" };
  }

  await setFooterSignatureLimit(limit);

  return { ok: true, data: limit };
}

export async function reorderSignatures(ids: unknown): Promise<FooterResult<void>> {
  if (!(await isAdmin())) return unauthorized;

  const body = z.array(z.string()).safeParse(ids);

  if (!body.success) return { ok: false, message: "Invalid payload: ids must be a string array" };

  return reorderFooterSignatures(body.data);
}
