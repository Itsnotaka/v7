const UI_FONT = "[font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif]";
const TEXT = "text-[#202020]";
const BUTTON =
  "inline-flex h-10 items-center justify-center bg-[#0F172A] font-medium text-[#F8FAFC]";

const remoteUsers = {
  sunil: {
    name: "Sunil",
    caret: "border-[#a5f3fc]",
    label: "bg-[#a5f3fc]",
    selection: "bg-[#a5f3fc70]",
  },
  guest: {
    name: "Guest",
    caret: "border-[#fb7185]",
    label: "bg-[#fb7185]",
    selection: "bg-[#fb718570]",
  },
};

function ShareRightFilledIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 7.515V1.773L23.507 12 12 22.227V16.48c-3.355-.036-5.273.338-6.49.947-1.264.631-1.891 1.572-2.616 3.022L1 20c0-4.284.615-7.507 2.581-9.619 1.828-1.963 4.62-2.754 8.42-2.866Z"
      />
    </svg>
  );
}

function SidebarIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="-scale-x-100"
    >
      <path
        fill="currentColor"
        d="M5.474 19h13.052c.834 0 1.455-.202 1.863-.605.407-.403.611-1.008.611-1.815V7.42c0-.807-.204-1.412-.611-1.815C19.98 5.202 19.36 5 18.526 5H5.474c-.821 0-1.439.202-1.853.605C3.207 6.008 3 6.613 3 7.42v9.16c0 .807.207 1.412.621 1.815.414.403 1.032.605 1.853.605Zm.02-1.392c-.35 0-.62-.091-.81-.274-.191-.182-.287-.456-.287-.821V7.487c0-.359.096-.63.287-.816.19-.186.46-.279.81-.279h13.012c.35 0 .62.093.81.279.191.185.287.457.287.816v9.026c0 .365-.096.639-.287.821-.19.183-.46.274-.81.274H5.494Zm3.377.268h1.368V6.152H8.87v11.724ZM7.415 9.178a.45.45 0 0 0 .33-.149c.097-.1.146-.21.146-.331a.433.433 0 0 0-.146-.322.465.465 0 0 0-.33-.14H5.882a.465.465 0 0 0-.33.14.433.433 0 0 0-.146.322c0 .121.049.232.146.331a.45.45 0 0 0 .33.149h1.533Zm0 1.92a.457.457 0 0 0 .33-.144.459.459 0 0 0 .146-.336.433.433 0 0 0-.146-.321.465.465 0 0 0-.33-.14H5.882a.465.465 0 0 0-.33.14.433.433 0 0 0-.146.321c0 .128.049.24.146.336a.457.457 0 0 0 .33.144h1.533Zm0 1.92a.465.465 0 0 0 .33-.138.443.443 0 0 0 .146-.332.433.433 0 0 0-.146-.321.465.465 0 0 0-.33-.14H5.882a.465.465 0 0 0-.33.14.433.433 0 0 0-.146.321c0 .128.049.239.146.332a.468.468 0 0 0 .33.139h1.533Z"
      />
    </svg>
  );
}

function AvatarImage() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      aria-hidden="true"
      className="block rounded-[4px]"
    >
      <rect width="26" height="26" fill="#E4DCD0" />
      <circle cx="13" cy="10.5" r="4.5" fill="#B9A991" />
      <path d="M4.5 26c.8-5.2 4.2-8 8.5-8s7.7 2.8 8.5 8Z" fill="#B9A991" />
    </svg>
  );
}

function DragHandle() {
  return (
    <span className="absolute top-0 -left-5 flex h-6 w-[1.2rem] items-center justify-center rounded-[4px]">
      <svg width="14" height="14" viewBox="0 0 10 10" fill="rgba(0,0,0,0.5)" aria-hidden="true">
        <circle cx="3" cy="1" r="1" />
        <circle cx="3" cy="5" r="1" />
        <circle cx="3" cy="9" r="1" />
        <circle cx="7" cy="1" r="1" />
        <circle cx="7" cy="5" r="1" />
        <circle cx="7" cy="9" r="1" />
      </svg>
    </span>
  );
}

function CollaborationCaret(props: { user: keyof typeof remoteUsers }) {
  const user = remoteUsers[props.user];
  return (
    <span className={`pointer-events-none relative -mx-px border-x break-normal ${user.caret}`}>
      <span
        className={`absolute -top-[1.4em] -left-px rounded-[4px] rounded-tl-none px-1.5 py-0.5 text-[11px] leading-none font-semibold whitespace-nowrap text-black select-none ${user.label} ${UI_FONT}`}
      >
        {user.name}
      </span>
    </span>
  );
}

/** Flow's collaborative note in 2023: a Tiptap document synced through PartyKit with remote cursors. */
export function PartykitDemo() {
  return (
    <div
      className={`@container flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[2px] bg-white antialiased ${TEXT} ${UI_FONT}`}
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-2">
        <div className="ml-3 flex min-w-0 items-center gap-2">
          <span className="m-[3px] shrink-0">
            <AvatarImage />
          </span>
          <span className="truncate text-[14px] leading-5 font-medium">itsnotaka</span>
        </div>
        <div className="mr-3 flex shrink-0 items-center gap-2">
          <span className="pr-[5px]" />
          <span className={`rounded-[6px] px-4 text-[14px] leading-5 ${BUTTON}`}>
            <ShareRightFilledIcon />
            Shared
          </span>
          <span className={`rounded-[4px] p-1 ${BUTTON}`}>
            <SidebarIcon />
          </span>
        </div>
      </header>
      <div className="min-h-0 flex-1 px-2 pb-2">
        <div className="h-full overflow-hidden rounded-[6px] border border-[rgba(31,34,37,0.09)] px-2 shadow-xs">
          <div className="mx-auto h-full w-full max-w-[800px] px-5 pt-3 @md:pt-7">
            <div className="border-b border-[rgba(31,34,37,0.17)] pt-2 pb-2 @md:pt-4 @md:pb-3">
              <h1 className="text-[22px] leading-7 font-semibold tracking-[-0.3px] whitespace-nowrap @md:text-[24px] @md:leading-[30px]">
                Internet Garden
              </h1>
            </div>
            <div className="pt-2 text-[14px] leading-[22px]">
              <p className="relative mt-2">
                <DragHandle />
                This is my digital Internet garden, where I cultivate ideas and inspiration.
              </p>
              <h2 className="mt-5 text-[22px] leading-7 font-semibold tracking-[-0.3px] @md:text-[24px] @md:leading-[30px]">
                {"Designer's Creative Garden"}
              </h2>
              <p className="mt-2">
                This is my personal creative garden, a space to nurture my ideas,{" "}
                <span className={remoteUsers.sunil.selection}>inspirations</span>
                <CollaborationCaret user="sunil" />, and resources that guide my journey as a
                designer.
              </p>
              <h3 className="mt-6 text-[18px] leading-6 font-bold">Design Frameworks</h3>
              <h4 className="mt-3 text-[15px] leading-6 font-semibold">Material Design</h4>
              <p className="mt-2 pl-3">
                - <strong className="font-semibold">Key Concepts</strong>: Layers, spatial
                relationships, lighting and shadows
                <CollaborationCaret user="guest" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
