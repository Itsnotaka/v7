import Image from "next/image";

import type { Track } from "~/utils/spotify";

export type Listening =
  | { kind: "playing"; track: Track }
  | { kind: "played"; track: Track }
  | { kind: "idle" }
  | { kind: "offline" };

const idle = "Not listening to music right now (Which means I am most likely sleeping)";

function trackOf(listening: Listening | null) {
  if (listening?.kind === "playing" || listening?.kind === "played") return listening.track;
  return null;
}

/** The player itself. The disc only sits on the spindle when there is a track, and only spins while it plays. */
function Player(props: { state: Listening["kind"] | "waiting"; track: Track | null }) {
  return (
    <span aria-hidden data-state={props.state} className="desk-object desk-player">
      <span className="desk-player-shell" />
      <span className="desk-player-well" />
      <span className="desk-player-spindle" />
      {props.track && (
        <span className="desk-player-disc">
          <span className="desk-player-art">
            {props.track.image ? (
              <Image
                src={props.track.image}
                alt=""
                width={640}
                height={640}
                loading="eager"
                unoptimized
              />
            ) : (
              <span className="desk-disc-face" />
            )}
          </span>
          <span className="desk-disc-hub" />
          <span className="desk-sheen" />
        </span>
      )}
      <span className="desk-player-led" />
      <svg viewBox="0 0 14 26" className="desk-player-cord">
        <path d="M7 0c0 6-2.5 9-1 15" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <rect
          x="3.6"
          y="14.5"
          width="5.2"
          height="10.5"
          rx="2.6"
          stroke="currentColor"
          strokeWidth="0.5"
          className="desk-player-knob"
        />
      </svg>
    </span>
  );
}

function Caption(props: { listening: Listening | null }) {
  const listening = props.listening;

  if (!listening) return null;

  switch (listening.kind) {
    case "playing":
    case "played":
      return (
        <>
          <span className="block">
            {listening.kind === "playing" ? "Currently listening to" : "Just listened to"}
          </span>
          <span className="block truncate text-primary">{listening.track.name}</span>
          <span className="block truncate">{listening.track.artist}</span>
        </>
      );
    case "idle":
      return idle;
    case "offline":
      return null;
    default: {
      const _exhaustive: never = listening;
      return _exhaustive;
    }
  }
}

/**
 * Spotify on the desk. `listening` is null while the request is still in flight, which renders
 * the same footprint as the settled states so nothing below it moves.
 */
export function NowPlaying(props: { listening: Listening | null; visit: string | null }) {
  const track = trackOf(props.listening);
  const state = props.listening?.kind ?? "waiting";
  const caption = (
    <span className="desk-now-caption block text-sm/5 text-foreground">
      <span className="block min-h-15">
        <Caption listening={props.listening} />
      </span>
    </span>
  );

  return (
    <div className="flex w-full flex-col">
      {track ? (
        <a
          href={track.url}
          target="_blank"
          rel="noopener noreferrer"
          className="desk-now flex flex-col"
        >
          <Player state={state} track={track} />
          {caption}
        </a>
      ) : (
        <div className="desk-now flex flex-col">
          <Player state={state} track={null} />
          {caption}
        </div>
      )}
      <span className="block pt-1 text-xs text-foreground">
        <span className="line-clamp-2 min-h-8">{props.visit}</span>
      </span>
    </div>
  );
}
