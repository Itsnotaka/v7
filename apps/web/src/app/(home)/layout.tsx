import { Monogram } from "~/features/sheet/monogram";
import { Stage } from "~/features/sheet/stage";
import { getSignatureWall } from "~/lib/signature-wall";

/**
 * Every public page lies on one blue stage carrying visitors' signatures, with the MCFU block
 * home, and keeps them mounted across navigations so the blue never flashes. The sheet is the
 * hub; pages end in links to their neighbours and back to it. Pages bring their own paper. Every page is prerendered at build time; live parts
 * load in the browser or come from tagged caches, so the build fails if a request-time read
 * slips into this tree.
 */
export const ensureStatic = "navigation";

export default async function Layout({ children }: LayoutProps<"/">) {
  const signatures = await getSignatureWall();

  return (
    <>
      <Stage signatures={signatures} />
      <Monogram />
      {children}
    </>
  );
}
