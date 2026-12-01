import type { ReactNode } from "react";

import Image from "next/image";

import { DisplayTitle } from "~/components/ui/display-title";
import { Eyebrow } from "~/components/ui/eyebrow";
import { Frame } from "~/components/ui/frame";
import { Lede } from "~/components/ui/lede";
import { Tag } from "~/components/ui/tag";
import { getMockup } from "~/features/experiences/mockups";

import type { Section } from "./chapters";

import { BotRun } from "./bot-run";
import { NyteSession } from "./nyte-session";

export type Essay = { slug: string; title: string; date: string; body: ReactNode };

/**
 * One part of a chapter's page. Every part sits on the same two-column grid, its name on the
 * left and the thing itself on the right, so a reader always knows where to look.
 */
export function ChapterSection(props: {
  section: Section;
  photos: readonly string[];
  essays: readonly Essay[];
}) {
  const section = props.section;

  if (section.kind === "facts") {
    return (
      <Part>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 tablet:grid-cols-4">
          {section.facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1">
              <dt>
                <Eyebrow tone="page">{fact.label}</Eyebrow>
              </dt>
              {fact.values.map((value) => (
                <dd key={value} className="text-chapter-body text-chapter-type">
                  {value}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </Part>
    );
  }

  if (section.kind === "spark") {
    return (
      <Part label="The spark">
        <blockquote className="flex flex-col gap-3">
          <p className="font-chapter-serif text-chapter-title text-balance text-chapter-type">
            “{section.text}”
          </p>
          {section.draft ? <Tag variant="draft-page">Draft: in Daniel's words, soon</Tag> : null}
        </blockquote>
      </Part>
    );
  }

  if (section.kind === "work") {
    return (
      <Part label={section.tags.join(" · ")}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <DisplayTitle size="section" tone="page" render="h3">
              {section.title}
            </DisplayTitle>
            <Lede size="body" tone="page">
              {section.story}
            </Lede>
          </div>
          <Frame variant="plate" aspect="free" aria-hidden="true" inert>
            <div className="w-full max-w-[44rem]">{getMockup(section.mockup)}</div>
          </Frame>
        </div>
      </Part>
    );
  }

  if (section.kind === "session") {
    return (
      <Part label="Try it">
        <div className="flex flex-col gap-6">
          <Lede size="body" tone="page">
            Built from Nyte's own chat components. Ask it something, then stop the host while it
            answers.
          </Lede>
          <Frame variant="plate" aspect="free">
            <NyteSession />
          </Frame>
        </div>
      </Part>
    );
  }

  if (section.kind === "bot") {
    return (
      <Part label="Replay">
        <Frame variant="plate" aspect="free">
          <BotRun />
        </Frame>
      </Part>
    );
  }

  if (section.kind === "photos") {
    return (
      <div className="grid grid-cols-2 gap-1 tablet:grid-cols-4">
        {props.photos.map((src) => (
          <Frame key={src} variant="thumb" aspect="portrait">
            <Image src={src} alt="" fill unoptimized className="object-cover" />
          </Frame>
        ))}
      </div>
    );
  }

  if (section.kind === "essays") {
    return (
      <>
        {props.essays.map((essay) => (
          <Part key={essay.slug} label={essay.date}>
            <article className="flex max-w-[40rem] flex-col gap-6">
              <DisplayTitle tone="page" render="h3">
                {essay.title}
              </DisplayTitle>
              <div>{essay.body}</div>
            </article>
          </Part>
        ))}
      </>
    );
  }

  return (
    <Part>
      <p className="flex flex-wrap gap-x-8 gap-y-2">
        {section.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-chapter-lede text-chapter-type underline decoration-chapter-rule underline-offset-4 hover:decoration-current"
          >
            {link.label}
          </a>
        ))}
      </p>
    </Part>
  );
}

function Part(props: { label?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-chapter-rule py-12 tablet:grid-cols-[1fr_3fr] tablet:gap-10">
      <div>{props.label ? <Eyebrow tone="page">{props.label}</Eyebrow> : null}</div>
      <div>{props.children}</div>
    </section>
  );
}
