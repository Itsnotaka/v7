import type { CentralIconBaseProps } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/CentralIconBase";
import type { Metadata } from "next";
import type { ComponentType } from "react";

import {
  IconFashion,
  IconHotDrinkCup,
  IconSteeringWheel,
} from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import Image from "next/image";

import { ChapterEnd, ChapterPage } from "~/components/chapter";
import { Outbound } from "~/components/ui/outbound";
import { Paper } from "~/components/ui/paper";
import { resume } from "~/content/resume";
import { Timeline, TimelineRow } from "~/features/about/timeline";
import { markdownUrl } from "~/lib/llms";

export const metadata: Metadata = {
  title: "About",
  alternates: { types: { "text/markdown": markdownUrl(["about"]) } },
};

const shots = [
  {
    src: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwW33F2UTzmu7lDVJQ28FcBSh90URsvG5krpaY",
    label: "This is me",
  },
  {
    src: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwDsKFGuJMdZ2fynTw1rGm6oRiUNsbWzepgJL5",
    label: "Photo taken in japan",
  },
  {
    src: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwioXwVGWqIcZ947QvbErlHma8BFgxDAy53eoR",
    label: "I spent an hour climbing",
  },
  {
    src: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwndnYVJr4J8bmsHBhyNfIVk6WMp1cEratO0ow",
    label: "Red Leafs!",
  },
] as const;

const sizes = "(min-width: 840px) calc((min(100vw, 1440px) - 404px) / 4), calc((100vw - 80px) / 2)";

const x = resume.x ? `https://x.com/${resume.x.replace("@", "")}` : undefined;

const experience = resume.experience.slice(0, 3);

const linkedIn = resume.links.find((link) => link.name === "LinkedIn")?.url;

const studies: Partial<Record<string, string>> = { "Comp AI": "comp-ai", Firetiger: "firetiger" };

function IconChess(props: CentralIconBaseProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size}
      height={props.size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={props.className}
    >
      <path d="M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" />
      <path d="M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456" />
      <path d="m15 5 1.425-1.425" />
      <path d="m17 8 1.53-1.53" />
      <path d="M9.713 12.185 7 18" />
    </svg>
  );
}

const noteIcons: Partial<Record<string, ComponentType<CentralIconBaseProps>>> = {
  chess: IconChess,
  cafe: IconHotDrinkCup,
  f1: IconSteeringWheel,
};

export default function Page() {
  return (
    <ChapterPage>
      <Paper className="mt-18 wide:mt-28">
        <div className="flex flex-col items-center gap-12 px-6 pt-14 [view-transition-class:page-in_page-out] [view-transition-name:about-page] wide:gap-22 wide:px-24 wide:pt-30">
          <header className="flex flex-col items-center gap-2.5 text-center wide:gap-3.5">
            <h1 className="text-caption font-medium text-type-muted">About</h1>
            <p className="text-lede font-medium text-balance wide:text-section">
              Hello Hello, I'm Daniel. •‿•
            </p>
          </header>

          <div className="flex w-full max-w-measure flex-col gap-12 wide:gap-14">
            <div className="flex flex-col gap-4 text-body wide:gap-5">
              <p>
                I'm an interaction designer currently pursuing a Master of Science in Computer
                Engineering with a concentration in Human-Computer Interaction at New York
                University.
              </p>
              <div className="flex flex-col gap-1.5">
                <p>Outside of design I'm:</p>
                <ul className="flex flex-col gap-0.5">
                  {resume.notes.map((note) => {
                    const NoteIcon = noteIcons[note.icon] ?? IconFashion;

                    return (
                      <li key={note.icon} className="flex items-start gap-2.5">
                        <span className="flex h-lh items-center">
                          <NoteIcon size={16} className="shrink-0 text-type/70" />
                        </span>
                        <span>{note.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <p>
                I post my work on {x ? <Outbound href={x}>X</Outbound> : "X"}. Say hello at{" "}
                {resume.email.replace("@", "[at]")} or via{" "}
                {linkedIn ? <Outbound href={linkedIn}>LinkedIn</Outbound> : "LinkedIn"}. Full CV at{" "}
                <Outbound href={resume.cvUrl}>cv.nameisdaniel.com</Outbound>.
              </p>
            </div>

            <Timeline title="Experience">
              {experience.map((entry) => (
                <TimelineRow
                  key={entry.organization}
                  name={entry.organization}
                  detail={entry.role}
                  time={entry.time}
                  study={studies[entry.organization]}
                />
              ))}
            </Timeline>

            <Timeline title="Education">
              {resume.education.map((entry) => (
                <TimelineRow
                  key={entry.institution}
                  name={entry.institution}
                  detail={entry.degree}
                  time={entry.time}
                />
              ))}
            </Timeline>
          </div>

          <section id="shots" aria-labelledby="shots-title" className="w-full scroll-mt-28">
            <h2 id="shots-title" className="sr-only">
              Shots
            </h2>
            <ul className="grid grid-cols-2 gap-3 wide:grid-cols-4">
              {shots.map((shot) => (
                <li key={shot.src} className="relative aspect-2/3 overflow-hidden bg-paper-sunk">
                  <Image
                    quality={90}
                    src={shot.src}
                    alt={shot.label}
                    fill
                    sizes={sizes}
                    className="object-cover"
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>
        <ChapterEnd href="/about" className="mt-28 px-6 sm:px-0" />
      </Paper>
    </ChapterPage>
  );
}
