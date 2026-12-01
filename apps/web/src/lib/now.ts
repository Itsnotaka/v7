import "server-only";
import type { Track } from "~/utils/spotify";

import { getSpotifyState } from "~/lib/spotify-status";
import { getVisitState, visitLabel } from "~/lib/visit-status";

export type Listening =
  | { kind: "playing"; track: Track }
  | { kind: "played"; track: Track }
  | { kind: "idle" }
  | { kind: "offline" };

export type Now = { listening: Listening; visit: string | null };

async function getListening() {
  try {
    const song = await getSpotifyState();

    if (!song.connected) return { kind: "offline" } satisfies Listening;
    if (!song.track) return { kind: "idle" } satisfies Listening;

    return (
      song.source === "live" && song.playing
        ? { kind: "playing", track: song.track }
        : { kind: "played", track: song.track }
    ) satisfies Listening;
  } catch {
    return { kind: "offline" } satisfies Listening;
  }
}

/** What the desk's "Now" column shows: Spotify playback and the latest visitor's city. */
export async function getNow() {
  const [listening, visit] = await Promise.all([getListening(), getVisitState()]);

  return { listening, visit: visitLabel(visit) } satisfies Now;
}
