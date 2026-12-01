import type { Metadata } from "next";

import {
  IconFashion,
  IconHotDrinkCup,
  IconSteeringWheel,
} from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { resume } from "@workspace/data";
import Image from "next/image";
import { ViewTransition } from "react";

import { Part } from "~/features/about/part";
import { shots } from "~/features/about/shots";
import { studyFor } from "~/features/about/studies";
import { Timeline, TimelineRow } from "~/features/about/timeline";
import { ChapterEnd } from "~/features/case-study/chapter-end";
import { Outbound } from "~/features/pills/outbound";
import { Paper } from "~/features/sheet/paper";
import { markdownUrl } from "~/lib/llms";

export const metadata: Metadata = {
  title: "About",
  alternates: { types: { "text/markdown": markdownUrl(["about"]) } },
};

const sizes = "(min-width: 840px) calc((min(100vw, 1440px) - 404px) / 4), calc((100vw - 80px) / 2)";

const x = resume.x ? `https://x.com/${resume.x.replace("@", "")}` : undefined;

const experience = resume.experience.slice(0, 3);

const linkedIn = resume.links.find((link) => link.name === "LinkedIn")?.url;

function Note(props: { icon: string }) {
  const className = "shrink-0 text-journey-text/70";

  if (props.icon === "chess") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" />
        <path d="M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456" />
        <path d="m15 5 1.425-1.425" />
        <path d="m17 8 1.53-1.53" />
        <path d="M9.713 12.185 7 18" />
      </svg>
    );
  }

  if (props.icon === "cafe") return <IconHotDrinkCup size={16} className={className} />;
  if (props.icon === "f1") return <IconSteeringWheel size={16} className={className} />;
  return <IconFashion size={16} className={className} />;
}

export default function Page() {
  return (
    <ViewTransition enter="sheet-in" exit="sheet-out" default="none">
      <Paper className="mt-18 text-chapter-type min-[840px]:mt-28">
        <div className="flex flex-col items-center gap-12 px-6 pt-14 [view-transition-class:page-in_page-out] [view-transition-name:about-page] min-[840px]:gap-22 min-[840px]:px-24 min-[840px]:pt-30">
          <header className="flex flex-col items-center gap-2.5 text-center min-[840px]:gap-3.5">
            <h1 className="text-[0.8125rem]/[1.125rem] font-medium text-journey-text/70">About</h1>
            <p className="text-chapter-lede/[1.4] font-medium tracking-[-0.015em] text-balance min-[840px]:text-chapter-section/[1.3]">
              Hello Hello, I'm Daniel. •‿•
            </p>
          </header>

          <div className="flex w-full max-w-155 flex-col gap-12 min-[840px]:gap-14">
            <div className="flex flex-col gap-4 text-[1rem]/[1.625] min-[840px]:gap-5 min-[840px]:text-chapter-body/[1.65]">
              <p>
                I'm a product designer currently pursuing a Master of Science in Computer
                Engineering with a concentration in Human-Computer Interaction at New York
                University.
              </p>
              <div className="flex flex-col gap-1.5">
                <p>Outside of design I'm:</p>
                <ul className="flex flex-col gap-0.5">
                  {resume.notes.map((note) => (
                    <li key={note.icon} className="flex items-start gap-2.5">
                      <span className="flex h-[1lh] items-center">
                        <Note icon={note.icon} />
                      </span>
                      <span>{note.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p>
                I post my work on {x ? <Outbound href={x}>X</Outbound> : "X"}. Say hello at{" "}
                {resume.email.replace("@", "[at]")} or via{" "}
                {linkedIn ? <Outbound href={linkedIn}>LinkedIn</Outbound> : "LinkedIn"}. Full CV at{" "}
                <Outbound href={resume.cvUrl}>cv.nameisdaniel.com</Outbound>.
              </p>
            </div>

            <Part title="Experience">
              <Timeline>
                {experience.map((entry) => (
                  <TimelineRow
                    key={entry.organization}
                    name={entry.organization}
                    detail={entry.role}
                    time={entry.time}
                    study={studyFor(entry.organization)}
                  />
                ))}
              </Timeline>
            </Part>

            <Part title="Education">
              <Timeline>
                {resume.education.map((entry) => (
                  <TimelineRow
                    key={entry.institution}
                    name={entry.institution}
                    detail={entry.degree}
                    time={entry.time}
                  />
                ))}
              </Timeline>
            </Part>
          </div>

          <Part title="Shots" quiet className="w-full">
            <ul className="grid grid-cols-2 gap-3 min-[840px]:grid-cols-4">
              {shots.map((shot) => (
                <li
                  key={shot.src}
                  className="relative aspect-[2/3] overflow-hidden bg-chapter-paper-sunk"
                >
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
          </Part>
        </div>
        <ChapterEnd href="/about" className="mt-28 px-6 sm:px-0" />
      </Paper>
    </ViewTransition>
  );
}
