import { Header } from "~/components/header";
import { PageFrame, PageGrid, PageMain } from "~/components/page-shell";

/**
 * Every public page is prerendered at build time. Live parts (Spotify, the visitor's city, today's
 * date, footer signatures) load in the browser or come from tagged caches, so the build fails
 * if a request-time read slips into this tree.
 */
export const ensureStatic = "navigation";

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <PageMain>
      <PageFrame>
        <PageGrid>
          <Header />
          {children}
        </PageGrid>
      </PageFrame>
    </PageMain>
  );
}
