import type { Metadata } from "next";

import { compileMDX } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import remarkGfm from "remark-gfm";

import type { Href } from "~/lib/chapters";

import { ChapterEnd, ChapterPage } from "~/components/chapter";
import { Paper } from "~/components/ui/paper";
import { getWorkItem } from "~/content/work";
import { WorkMasthead } from "~/features/work/masthead";
import { projectComponents } from "~/features/work/mdx";
import { WorkMedia } from "~/features/work/work-media";
import { Article } from "~/features/writing/article";
import { cn } from "~/lib/cn";
import { getProject, getProjectSlugs } from "~/lib/content";
import { markdownUrl } from "~/lib/llms";

type Params = PageProps<"/work/[slug]">["params"];

export const instant = false;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Params }) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: `${project.meta.title} — ${project.meta.kicker}`,
    description: project.meta.lede,
    alternates: { types: { "text/markdown": markdownUrl(["work", slug]) } },
  } satisfies Metadata;
}

export default async function Page(props: { params: Params }) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) notFound();

  const { meta } = project;
  const href: Href = `/work/${slug}`;
  const item = getWorkItem(slug);
  const media = item?.preview || item?.image ? item : undefined;
  const { content } = await compileMDX({
    source: project.content,
    components: projectComponents,
    options: { blockJS: false, mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  return (
    <ChapterPage
      masthead={
        <WorkMasthead
          slug={slug}
          title={meta.title}
          kicker={meta.kicker}
          lede={meta.lede}
          link={meta.link}
        />
      }
    >
      <Paper>
        {media ? (
          <figure className="mx-auto w-full max-w-268 px-5 pt-10 sm:px-12 sm:pt-16">
            <WorkMedia item={media} />
          </figure>
        ) : null}

        <Article className={cn("px-5 wide:px-0", media ? "pt-14" : "pt-20")}>{content}</Article>

        <ChapterEnd href={href} className="mt-24 px-5 sm:px-0" />
      </Paper>
    </ChapterPage>
  );
}
