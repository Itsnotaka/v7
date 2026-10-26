import type * as React from "react";

import { resume } from "@workspace/data";

import { name } from "~/app/v3/_lib/site";

import { SiteChrome } from "./_components/site-chrome";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SiteChrome name={name} title={resume.title}>
      {children}
    </SiteChrome>
  );
}
