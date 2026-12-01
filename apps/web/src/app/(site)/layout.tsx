import { ChapterEdges } from "~/components/chapter-edges";
import { Monogram } from "~/components/monogram";
import { Thanks } from "~/components/thanks";
import { getSignatureWall } from "~/features/stage/signatures";
import { Stage } from "~/features/stage/stage";
import { getChapters } from "~/lib/chapters";

export const ensureStatic = "navigation";

export default async function Layout({ children }: LayoutProps<"/">) {
  const signatures = await getSignatureWall();

  return (
    <>
      <Stage signatures={signatures} />
      <Monogram />
      <main>{children}</main>
      <Thanks />
      <ChapterEdges chapters={getChapters()} />
    </>
  );
}
