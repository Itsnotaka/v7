import "server-only";
import { resume } from "@workspace/data";
import { getExperienceItems, type ExperienceItem } from "@workspace/data/experiences";
import { nyte } from "@workspace/data/nyte";
import { compileMDX } from "next-mdx-remote/rsc";
import Image from "next/image";

import { components } from "~/components/mdx-components";
import { NyteSession } from "~/features/chapters/nyte-session";
import { ExperienceMedia } from "~/features/experiences/experience-media";
import { getMockup } from "~/features/experiences/mockups";
import { getWritingContent, getWritingPosts } from "~/lib/content";
import { getPhotos, type Photo } from "~/lib/photos";
import { getSignatureWall, type Signature } from "~/lib/signature-wall";

import type { Page } from "./pages";

import { CaseSection, CaseStudy } from "./case-study";
import { GridHero } from "./grid-hero";

export async function getGalleryPages() {
  const [posts, photos, signatures] = await Promise.all([
    Promise.all(getWritingPosts().map((post) => postPage(post.slug))),
    getPhotos(),
    getSignatureWall(),
  ]);

  return [
    heroPage(signatures),
    nytePage(),
    ...getExperienceItems().map(workPage),
    photosPage(photos),
    ...posts,
  ];
}

function heroPage(signatures: Signature[]) {
  return {
    id: "/",
    title: "Daniel",
    href: "/",
    live: true,
    face: <GridHero signatures={signatures} className="size-full" />,
  } satisfies Page;
}

function nytePage() {
  return {
    id: "/nyte",
    title: nyte.name,
    href: nyte.url,
    face: (
      <div className="flex size-full flex-col items-center justify-center gap-[4cqh] bg-[radial-gradient(circle_at_50%_35%,oklch(0.36_0.07_272),oklch(0.14_0.03_272)_70%)]">
        <Image
          src="/nyte.svg"
          alt=""
          width={256}
          height={256}
          unoptimized
          className="size-[30cqh] drop-shadow-2xl"
        />
        <span className="text-[9cqh]/none font-semibold tracking-tight text-chapter-glow">
          {nyte.name}
        </span>
      </div>
    ),
    sections: (
      <CaseStudy
        name={nyte.name}
        category="Open source"
        story={nyte.description}
        facts={[
          { label: "Clients", values: ["Desktop", "Terminal", "Web", "iOS"] },
          { label: "Chats", values: ["Kept on your machine"] },
          { label: "License", values: [nyte.license] },
          { label: "Install", values: ["nyte.sh/install"] },
        ]}
        links={[
          { label: "nyte.sh", href: nyte.url },
          { label: "Source", href: nyte.repo },
        ]}
      >
        <CaseSection
          open
          title="Try a chat"
          story="Built from Nyte's own chat components. Ask it something, then stop the host while it answers. When it comes back, the reply picks up where it stopped."
        >
          <NyteSession />
        </CaseSection>
      </CaseStudy>
    ),
  } satisfies Page;
}

function workPage(item: ExperienceItem) {
  const role = resume.experience.find(
    (entry) => entry.organization === item.owner || entry.organization === item.title,
  );

  const focus = [...new Set(item.works.flatMap((work) => work.tags))].slice(0, 4);

  return {
    id: `/experiences/${item.slug}`,
    title: item.title,
    href: `/experiences/${item.slug}`,
    face: (
      <div className="relative size-full overflow-hidden bg-muted">
        <ExperienceMedia
          item={item}
          sizes="100vw"
          videoFit="cover"
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    ),
    sections: (
      <CaseStudy
        name={item.title}
        category={item.kind}
        story={item.description}
        facts={[
          { label: "Role", values: [role?.role ?? item.kind] },
          { label: "Duration", values: role ? [role.time] : [] },
          { label: "With", values: [item.owner] },
          { label: "Focus", values: focus },
        ].filter((fact) => fact.values.length > 0)}
        links={[
          { label: "Full case study", href: `/experiences/${item.slug}` },
          ...(item.href && item.href !== "#" ? [{ label: "Visit project", href: item.href }] : []),
        ]}
      >
        {item.works.map((work, index) => (
          <CaseSection
            key={work.title}
            open={index === 0}
            illustration
            title={work.title}
            story={work.body.replaceAll(/[[\]]/g, "")}
          >
            {getMockup(work.mockup)}
          </CaseSection>
        ))}
      </CaseStudy>
    ),
  } satisfies Page;
}

function photosPage(photos: Photo[]) {
  return {
    id: "/photos",
    title: "Photos",
    href: "/photos",
    face: (
      <div className="grid size-full grid-cols-4 grid-rows-2 gap-[0.6cqw] bg-journey-paper p-[0.6cqw]">
        {photos.slice(0, 8).map((photo) => (
          <PhotoTile key={photo.id} photo={photo} />
        ))}
      </div>
    ),
    sections: (
      <section className="grid grid-cols-2 gap-[0.6vw] bg-journey-paper p-[0.6vw] tablet:grid-cols-4">
        {photos.slice(8, 32).map((photo) => (
          <div key={photo.id} className="aspect-[4/5]">
            <PhotoTile photo={photo} />
          </div>
        ))}
      </section>
    ),
  } satisfies Page;
}

function PhotoTile(props: { photo: Photo }) {
  return (
    <div className="relative size-full overflow-hidden">
      <Image
        src={props.photo.thumbnail}
        alt={props.photo.title ?? ""}
        fill
        unoptimized
        className="object-cover"
      />
    </div>
  );
}

async function postPage(slug: string) {
  const post = await getWritingContent(slug);
  const rendered = await compileMDX({ source: post.content, components });

  return {
    id: `/writing/${slug}`,
    title: post.meta.title,
    href: `/writing/${slug}`,
    face: (
      <div className="flex size-full flex-col justify-end gap-[2cqw] bg-journey-paper p-[8cqw] text-journey-text">
        <p className="text-[1.3cqw] opacity-50">{post.meta.date}</p>
        <h2 className="max-w-[70cqw] text-[6cqw]/[1.02] font-medium tracking-tight text-balance">
          {post.meta.title}
        </h2>
        <p className="max-w-[52cqw] text-[1.8cqw]/[1.5] opacity-70">{post.meta.excerpt}</p>
      </div>
    ),
    sections: (
      <section className="min-h-svh bg-journey-paper px-6 py-24 text-journey-text">
        <article className="mx-auto max-w-[38rem]">{rendered.content}</article>
      </section>
    ),
  } satisfies Page;
}
