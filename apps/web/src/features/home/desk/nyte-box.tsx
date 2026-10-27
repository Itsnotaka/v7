import { nyte } from "@workspace/data/nyte";
import Image from "next/image";

/**
 * Nyte as boxed software, still in its shrink-wrap: the one thing on the desk that is being
 * built right now, so it sits first and largest. The whole box links to nyte.sh.
 */
export function NyteBox() {
  return (
    <a
      href={nyte.url}
      target="_blank"
      rel="noopener noreferrer"
      className="desk-object desk-nyte"
      aria-label={`${nyte.name}: ${nyte.tagline} (opens nyte.sh)`}
    >
      <span aria-hidden className="desk-nyte-box">
        <span className="desk-nyte-stars" />
        <Image
          src="/nyte.svg"
          alt=""
          width={256}
          height={256}
          unoptimized
          className="desk-nyte-icon"
        />
        <span className="desk-nyte-name">{nyte.name}</span>
        <span className="desk-nyte-tagline">{nyte.tagline}</span>
        <span className="desk-nyte-clients">Terminal · Desktop · SDK</span>
        <span className="desk-nyte-install">
          <span className="desk-nyte-prompt">$</span> {nyte.install}
        </span>
        <span className="desk-nyte-wrap" />
      </span>
      <span aria-hidden className="desk-nyte-sticker">
        Open
        <br />
        source
      </span>
    </a>
  );
}
