import { NextRequest, NextResponse } from "next/server";

import { authorize, fresh, state } from "~/utils/spotify";

const stateKey = "spotify_oauth_state";
const stateTtl = 60 * 10;

export async function GET(request: NextRequest) {
  const value = state();
  const redirect = new URL("/api/spotify/callback", request.nextUrl.origin).toString();
  const res = NextResponse.redirect(authorize(value, redirect));

  res.cookies.set({
    name: stateKey,
    value,
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    maxAge: stateTtl,
    path: "/",
  });

  return fresh(res);
}
