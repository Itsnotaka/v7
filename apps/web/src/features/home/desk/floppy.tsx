import Link from "next/link";

export type Plastic = "black" | "graphite" | "green" | "orange" | "cream" | "blue" | "smoke";

type Props = {
  slug: string;
  title: string;
  /** Role or kind, written under the title. */
  note: string;
  /** Year range, kept on one line. */
  when: string | null;
  disk: number;
  disks: number;
  plastic: Plastic;
};

/** A 3.5" floppy for one project. Hover or focus slides the shutter open. */
export function Floppy(props: Props) {
  return (
    <Link
      href={`/experiences/${props.slug}`}
      data-plastic={props.plastic}
      className="desk-object desk-floppy"
    >
      <span aria-hidden className="desk-floppy-core" />
      <span aria-hidden className="desk-floppy-body" />
      <span aria-hidden className="desk-floppy-track" />
      <span aria-hidden className="desk-floppy-slot" />
      <span aria-hidden className="desk-floppy-shutter" />
      <svg aria-hidden viewBox="0 0 10 14" className="desk-floppy-arrow">
        <path d="M5 0 10 6H6.6v8H3.4V6H0Z" fill="currentColor" />
      </svg>
      <span aria-hidden className="desk-floppy-hd">
        HD
      </span>
      <span aria-hidden className="desk-floppy-tab" />
      <span className="desk-floppy-label">
        <span aria-hidden className="desk-floppy-print">
          Disk {props.disk} of {props.disks}
        </span>
        <span className="desk-hand desk-floppy-title">{props.title}</span>
        <span className="desk-hand desk-floppy-note">
          {props.note}
          {props.when && (
            <>
              , <span className="whitespace-nowrap">{props.when}</span>
            </>
          )}
        </span>
      </span>
    </Link>
  );
}
