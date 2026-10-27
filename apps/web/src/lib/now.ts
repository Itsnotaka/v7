import "server-only";
import type { Listening } from "~/features/home/desk/player";

import { getSpotifyState } from "~/lib/spotify-status";
import { getVisitState, visitLabel } from "~/lib/visit-status";

export type Now = { listening: Listening; visit: string | null };

async function getListening(): Promise<Listening> {
  try {
    const song = await getSpotifyState();

    if (!song.connected) return { kind: "offline" };
    if (!song.track) return { kind: "idle" };

    return song.source === "live" && song.playing
      ? { kind: "playing", track: song.track }
      : { kind: "played", track: song.track };
  } catch {
    return { kind: "offline" };
  }
}

/** What the desk's "Now" column shows: Spotify playback and the latest visitor's city. */
export async function getNow(): Promise<Now> {
  const [listening, visit] = await Promise.all([getListening(), getVisitState()]);

  return { listening, visit: visitLabel(visit) };
}
