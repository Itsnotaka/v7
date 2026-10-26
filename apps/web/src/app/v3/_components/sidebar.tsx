import { city, name, navItems, timeZone } from "../_lib/site";
import { Bio } from "./bio";
import { LocalTime } from "./local-time";
import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <aside className="flex shrink-0 flex-col border-v3-line max-md:border-b max-md:pt-3 md:h-dvh md:w-80 md:overflow-y-auto md:border-r md:py-8">
      <h1 className="flex min-h-9 items-center px-8 text-2xl font-semibold text-v3-fg max-md:hidden">
        {name}
      </h1>
      <div className="mt-8 px-8 max-md:hidden">
        <Bio />
      </div>
      <SidebarNav items={navItems} className="md:mt-10" />
      <LocalTime
        city={city}
        timeZone={timeZone}
        className="mt-auto px-8 pt-10 max-md:hidden"
      />
    </aside>
  );
}
