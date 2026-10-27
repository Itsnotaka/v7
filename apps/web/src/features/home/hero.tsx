import type { JSX, ReactNode } from "react";

import { IconEmojiLolDefault } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { resume } from "@workspace/data";
import { getExperienceItems, type ExperienceItem } from "@workspace/data/experiences";
import { stats } from "@workspace/data/stats";
import { cn } from "cn";
import { Suspense } from "react";

import { Section } from "~/components/page-shell";
import { CoffeeBag } from "~/features/home/desk/coffee-bag";
import { Disc } from "~/features/home/desk/disc";
import { Floppy, type Plastic } from "~/features/home/desk/floppy";
import { LiveNow } from "~/features/home/desk/live-now";
import { NyteBox } from "~/features/home/desk/nyte-box";
import { Today } from "~/features/home/desk/today";
import { getWritingContent, getWritingPosts } from "~/lib/content";

/** Shell colour per project. Comp AI, Firetiger, Flow and OpenPoke borrow their product colours. */
const plastics: Partial<Record<string, Plastic>> = {
  "comp-ai": "green",
  firetiger: "orange",
  partykit: "black",
  "interface-projects": "cream",
  openpoke: "blue",
  "open-paradigm": "graphite",
  honk: "smoke",
};

/** Objects are set down by hand, so each one sits a little off square. */
const tilts = [-1.4, 0.9, 0.3, -0.7, 1.2, -0.4, 0.6, -1];

function placement(index: number) {
  return {
    rotate: `${tilts[index % tilts.length] ?? 0}deg`,
    animationDelay: `${160 + index * 45}ms`,
  };
}

/** "Nov 2025 – Jan 2026" reads "2025–26"; "Jan 2019 – Present" reads "2019–now". */
function years(time: string) {
  const [first, ...rest] = time.match(/\d{4}/g) ?? [];

  if (!first) return time;
  if (/present/i.test(time)) return `${first}–now`;

  const last = rest.at(-1);

  return last && last !== first ? `${first}–${last.slice(2)}` : first;
}

/** Written the way you would on a small label: lowercase, "engineer" cut to "eng.". */
function floppyNote(item: ExperienceItem) {
  const job = resume.experience.find((entry) => entry.organization === item.title);

  return job
    ? { note: job.role.toLowerCase().replace(/\bengineer\b/, "eng."), when: years(job.time) }
    : { note: item.kind.toLowerCase(), when: null };
}

/** "2025-11-15" is written on the disc as "11.15.25". */
function written(date: string) {
  const [year, month, day] = date.split("-");

  if (!year || !month || !day) return date;

  return `${Number(month)}.${Number(day)}.${year.slice(2)}`;
}

function readMinutes(content: string) {
  return Math.max(1, Math.round(content.split(/\s+/).filter(Boolean).length / 220));
}

function Letter() {
  return (
    <div className="flex max-w-104 shrink-0 flex-col gap-[1em] text-[1.3125rem]/[1.2] tracking-[0.005em] desktop:w-88">
      <div className="animate-article-enter flex flex-col gap-1.5">
        <h1 className="text-5xl/[1.04] font-bold tracking-[-0.02em] text-primary">Daniel’s desk</h1>
        <p className="h-lh text-lg text-foreground">
          <Suspense fallback={null}>
            <Today />
          </Suspense>
        </p>
      </div>
      <p className="animate-article-enter text-pretty" style={{ animationDelay: "90ms" }}>
        Daniel is a graduate student in Human-Computer Interaction at NYU. Previously a design
        engineer, now exploring how humans and AI can work together.{" "}
        <IconEmojiLolDefault className="inline-block align-middle text-[0.85em]" />
      </p>
      <p
        aria-hidden
        className="animate-article-enter desk-hand text-desk-ink-page -rotate-3 text-[2rem]/none"
        style={{ animationDelay: "180ms" }}
      >
        Daniel
      </p>
      <section
        aria-label="Building"
        className="animate-article-enter mt-[0.6em] flex flex-col items-start gap-6"
        style={{ animationDelay: "240ms" }}
      >
        <h2 className="desk-tape">Building</h2>
        <NyteBox />
      </section>
    </div>
  );
}

/** A TweetDeck column: label-maker tape on top, a stack of objects below. */
function DeskColumn(props: {
  title: string;
  count?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex shrink-0 snap-start flex-col items-start gap-6", props.className)}>
      <h2 className="desk-tape">
        {props.title}
        {props.count !== undefined && (
          <span className="pl-[0.6em]">{String(props.count).padStart(2, "0")}</span>
        )}
      </h2>
      {props.children}
    </section>
  );
}

export async function Hero(): Promise<JSX.Element> {
  const items = getExperienceItems();
  const posts = getWritingPosts();
  const discs = await Promise.all(
    posts.map(async (post) => ({
      post,
      minutes: readMinutes((await getWritingContent(post.slug)).content),
    })),
  );
  const tasting = resume.notes.map((note) => note.text.split(" — ")[0]).join(", ");
  const surname = resume.name.split(" ").at(-1);
  const brand =
    resume.preferredName && surname ? `${resume.preferredName} ${surname}` : resume.name;

  return (
    <Section className="relative mt-8">
      <div className="desk col-span-full flex flex-col gap-12 desktop:flex-row desktop:items-start desktop:gap-14">
        <Letter />
        <div className="-mx-3 flex snap-x snap-mandatory scroll-px-3 scrollbar-none gap-10 overflow-x-auto px-3 pt-1 pb-8 tablet:mx-0 tablet:overflow-visible tablet:px-0 desktop:flex-1 desktop:justify-between">
          <DeskColumn title="Work" count={items.length}>
            <ul className="grid grid-cols-2 gap-3">
              {items.map((item, index) => (
                <li key={item.slug} className="animate-article-enter" style={placement(index)}>
                  <Floppy
                    slug={item.slug}
                    title={item.title}
                    {...floppyNote(item)}
                    disk={index + 1}
                    disks={items.length}
                    plastic={plastics[item.slug] ?? "black"}
                  />
                </li>
              ))}
            </ul>
          </DeskColumn>

          <DeskColumn title="Writing" count={posts.length}>
            <ul className="flex flex-col gap-4">
              {discs.map(({ post, minutes }, index) => (
                <li
                  key={post.slug}
                  className="animate-article-enter"
                  style={placement(index + items.length)}
                >
                  <Disc
                    slug={post.slug}
                    title={post.title}
                    date={post.date}
                    written={written(post.date)}
                    minutes={minutes}
                  />
                </li>
              ))}
            </ul>
          </DeskColumn>

          <DeskColumn title="Now" className="w-[calc(150*var(--desk-mm))]">
            <LiveNow />
            <CoffeeBag
              notes={stats.map((stat) => stat.text)}
              brand={brand}
              role={resume.title}
              tasting={tasting}
              origin={`Roasted in ${resume.location}`}
            />
          </DeskColumn>
        </div>
      </div>
    </Section>
  );
}
