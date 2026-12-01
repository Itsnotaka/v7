import type { CSSProperties, ReactNode } from "react";

import { cn } from "~/lib/cn";

const FOREGROUND = "text-[oklch(0.145_0_0)]";
const MUTED_FOREGROUND = "text-[oklch(0.556_0_0)]";
const SECONDARY_80 = "bg-[oklch(0.97_0_0/0.8)]";

const EVENING_PHOTO =
  "radial-gradient(circle at 8% 38%, #fff6d0 0%, #fbc25a 6%, transparent 22%), linear-gradient(#5f625f 0%, #7d746a 14%, #c98a48 28%, #f3a43e 36%, #f6ad44 41%, #5d5852 42.5%, #6a6660 58%, #8f8c86 70%, #6c665e 84%, #4f4a43 100%)";

const CONTROL_SHADOW: CSSProperties = {
  boxShadow:
    "inset 0px 2px 2px 0px rgb(255 255 255 / 0.3), inset 0px -1px 2px 0px rgb(0 0 0 / 0.12)",
};

const RECEIVED_BUBBLE =
  "M61.767 0H43.633C26.107 0 11.9 14.208 11.9 31.733V36.266C11.9 65 2.5 68 0 68C14.667 68 21.426 62.385 23.231 60.566C28.748 65.203 35.863 68 43.633 68H61.766C79.292 68 93.5 53.792 93.5 36.267V31.734C93.5 14.208 79.292 0 61.767 0Z";

const SENT_BUBBLE_MASK = [
  "M31.733 0H0V31.733C0 14.208 14.208 0 31.733 0Z",
  "M0 36.2676V68.0006H31.733C14.208 68.0006 0 53.7926 0 36.2676Z",
  "M49.8672 68.0004H93.5002C78.8332 68.0004 72.0742 62.3854 70.2692 60.5664C64.7522 65.2034 57.6372 68.0004 49.8672 68.0004Z",
  "M49.8672 0C67.3932 0 81.6002 14.208 81.6002 31.733V36.266C81.6002 65 91.0002 68 93.5002 68V0H49.8672Z",
];

const TAPBACK_RIGHT =
  "M101.5 51C101.5 59.7503 99.2745 67.9808 95.3586 75.1563C100.193 77.6464 103.5 82.6871 103.5 88.5C103.5 96.7843 96.7843 103.5 88.5 103.5C82.6871 103.5 77.6464 100.193 75.1563 95.3586C67.9808 99.2745 59.7503 101.5 51 101.5C23.1096 101.5 0.5 78.8904 0.5 51C0.5 23.1096 23.1096 0.5 51 0.5C78.8904 0.5 101.5 23.1096 101.5 51ZM108.5 114.5C104.082 114.5 100.5 110.918 100.5 106.5C100.5 102.082 104.082 98.5 108.5 98.5C112.918 98.5 116.5 102.082 116.5 106.5C116.5 110.918 112.918 114.5 108.5 114.5Z";

const TAPBACK_HEART =
  "M33.704 36.015C32.7885 36.573 31.529 37.54 30.9055 38.1635C30.2815 38.7875 29.3675 39.914 28.874 40.6675C28.38 41.421 27.7565 42.9845 27.488 44.142C27.2195 45.2995 27 47.034 27 47.9965C27 48.959 27.215 50.6465 27.478 51.7465C27.7405 52.8465 28.665 55.1415 29.5315 56.847C30.5665 58.8825 32.6115 61.461 35.4875 64.356C37.897 66.7805 40.6555 69.3155 41.618 69.989C42.5805 70.6625 43.674 71.511 44.0485 71.8745C44.4225 72.238 45.8215 73.0895 47.1565 73.766C48.492 74.443 49.895 74.9965 50.274 74.9965C50.653 74.9965 52.404 74.068 54.1655 72.933C55.927 71.798 57.4805 70.718 57.618 70.534C57.7555 70.3495 58.6555 69.6495 59.618 68.978C60.5805 68.307 62.518 66.6105 63.9235 65.2075C65.329 63.805 67.585 60.9895 68.9365 58.952C70.288 56.914 71.7075 54.3465 72.091 53.2465C72.4745 52.1465 72.7785 49.852 72.766 48.1475C72.754 46.4435 72.437 44.0105 72.0625 42.741C71.6875 41.4715 70.6985 39.688 69.864 38.7775C69.03 37.8665 67.5645 36.644 66.608 36.061C65.243 35.229 64.0595 35 61.118 35C58.188 35 56.991 35.23 55.6445 36.051C54.6965 36.629 53.285 37.7825 52.5075 38.6145C51.7305 39.4465 50.8745 40.492 50.606 40.937C50.1695 41.6615 50.026 41.6355 49.243 40.691C48.762 40.1105 47.918 39.069 47.368 38.377C46.818 37.685 45.5805 36.642 44.618 36.0595C43.248 35.23 42.0535 35 39.118 35C36.23 35 34.9855 35.2335 33.704 36.015Z";

const PAPERCLIP =
  "M209.66,122.34a8,8,0,0,1,0,11.32l-82.05,82a56,56,0,0,1-79.2-79.21L147.67,35.73a40,40,0,1,1,56.61,56.55L105,193A24,24,0,1,1,71,159L154.3,74.38A8,8,0,1,1,165.7,85.6L82.39,170.31a8,8,0,1,0,11.27,11.36L192.93,81A24,24,0,1,0,159,47L59.76,147.68a40,40,0,1,0,56.53,56.62l82.06-82A8,8,0,0,1,209.66,122.34Z";

const STICKER =
  "M168,32H88A56.06,56.06,0,0,0,32,88v80a56.06,56.06,0,0,0,56,56h48a8.07,8.07,0,0,0,2.53-.41c26.23-8.75,76.31-58.83,85.06-85.06A8.07,8.07,0,0,0,224,136V88A56.06,56.06,0,0,0,168,32ZM48,168V88A40,40,0,0,1,88,48h80a40,40,0,0,1,40,40v40H184a56.06,56.06,0,0,0-56,56v24H88A40,40,0,0,1,48,168Zm96,35.14V184a40,40,0,0,1,40-40h19.14C191,163.5,163.5,191,144,203.14Z";

const MICROPHONE =
  "M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0Zm40,143.6V240a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,48,128a8,8,0,0,1,16,0,64,64,0,0,0,128,0,8,8,0,0,1,16,0A80.11,80.11,0,0,1,136,207.6Z";

function blueAt(y: number) {
  const t = Math.min(Math.max(y / 700, 0), 1);
  return `rgb(${Math.round(71 - 61 * t)} ${Math.round(181 - 57 * t)} 255)`;
}

function Panel(props: { children: ReactNode }) {
  return (
    <div
      className={cn(
        "relative mx-auto h-[700px] w-full max-w-[375px] overflow-hidden rounded-[24px] border border-[oklch(0.922_0_0/0.6)] [font-family:ui-sans-serif,system-ui,sans-serif] antialiased shadow-xs ring-3 ring-black/5",
        FOREGROUND,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -inset-12 blur-xl"
        style={{ backgroundImage: EVENING_PHOTO }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-black/5 via-black/10 to-black/20"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-white/90" />
      <div className="relative flex h-full flex-col">{props.children}</div>
    </div>
  );
}

function Lucide(props: { className: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={props.className}
    >
      {props.children}
    </svg>
  );
}

function Phosphor(props: { className: string; d: string }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className={props.className}>
      <path d={props.d} />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <Lucide className="size-5">
      <path d="m15 18-6-6 6-6" />
    </Lucide>
  );
}

function ScreenHeader(props: { title: string; solid?: boolean }) {
  return (
    <div
      className={cn(
        "relative z-10 flex h-12 w-full shrink-0 items-center overflow-hidden border-b border-white/40 px-4",
        props.solid
          ? "bg-white"
          : "bg-linear-to-b from-white/90 via-white/60 to-transparent backdrop-blur-sm backdrop-brightness-95 backdrop-saturate-150",
      )}
    >
      <div className="w-10 shrink-0">
        <span className="flex size-8 items-center justify-center rounded-full text-gray-700">
          <ChevronLeft />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-center">
        <div className="truncate text-[14px] leading-[20px] font-medium text-black">
          {props.title}
        </div>
      </div>
      <div className="w-10 shrink-0" />
    </div>
  );
}

/** OpenPoke's home screen as `HomeScreen` renders it: header, greeting, weather and the Text Poke row. */
export function OpenpokeHome() {
  return (
    <Panel>
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <span className="flex size-9 items-center justify-center text-gray-600">
          <Lucide className="size-5">
            <path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4" />
            <path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3" />
            <path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35" />
            <path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14" />
          </Lucide>
        </span>
        <p className="text-[14px] leading-[20px] font-medium tracking-tight text-gray-400">
          Wed, Oct 15
        </p>
        <span className="flex size-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white/60">
          <span className="flex size-full items-center justify-center rounded-full bg-linear-to-br from-blue-400 to-blue-600 text-[12px] leading-[16px] font-medium text-white">
            M
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col px-6">
        <div className="flex flex-1 flex-col items-center justify-center pb-8">
          <div className="w-full text-center">
            <h1 className="mb-1 text-[30px] leading-[36px] font-semibold tracking-tight text-gray-800">
              Good evening, Min
            </h1>
            <p className="text-[14px] leading-[24px] text-gray-400">30°C and clear sky</p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-6 px-4 pb-8">
          <div className="flex w-full flex-col overflow-hidden rounded-[16px] border border-white/40 bg-white/30 backdrop-blur-xl">
            <div className="flex w-full items-center justify-between p-4">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Lucide className="size-5 text-gray-700">
                  <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />
                </Lucide>
                <span className="text-left text-[14px] leading-[20px] font-medium break-words text-gray-800">
                  Text Poke
                </span>
              </div>
              <Lucide className="ml-2 size-4 shrink-0 text-gray-600">
                <path d="m9 18 6-6-6-6" />
              </Lucide>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function Corner(props: {
  slice: readonly [number, number, number, number];
  width: number;
  right?: boolean;
  bottom?: boolean;
  children: ReactNode;
}) {
  const [x, y, w, h] = props.slice;
  const ux = w / props.width;
  const uy = h / 17;
  const viewBox = [props.right ? x : x - ux, props.bottom ? y : y - uy, w + ux, h + uy];

  return (
    <svg
      viewBox={viewBox.join(" ")}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute"
      style={{
        width: props.width + 1,
        height: 18,
        ...(props.right ? { right: -1 } : { left: -1 }),
        ...(props.bottom ? { bottom: -1 } : { top: -1 }),
      }}
    >
      {props.children}
    </svg>
  );
}

function ReceivedFrame() {
  const art = (
    <>
      <rect x="-5" y="-5" width="104" height="78" fill="#FFFFFF" />
      <path d={RECEIVED_BUBBLE} fill="#F3F4F6" />
    </>
  );

  return (
    <>
      <Corner slice={[0, 0, 43, 31]} width={22}>
        {art}
      </Corner>
      <span aria-hidden="true" className="absolute inset-y-[17px] -left-px w-[7.1px] bg-white" />
      <Corner bottom slice={[0, 37, 43, 31]} width={22}>
        {art}
      </Corner>
      <Corner right slice={[63, 0, 31, 31]} width={17}>
        {art}
      </Corner>
      <Corner right bottom slice={[63, 37, 31, 31]} width={17}>
        {art}
      </Corner>
    </>
  );
}

function SentFrame() {
  const art = (
    <>
      {SENT_BUBBLE_MASK.map((d) => (
        <path key={d} d={d} fill="#FFFFFF" />
      ))}
      <rect x="-5" y="-5" width="5.5" height="78" fill="#FFFFFF" />
      <rect x="93" y="-5" width="7" height="78" fill="#FFFFFF" />
      <rect x="-5" y="-5" width="104" height="5.5" fill="#FFFFFF" />
      <rect x="-5" y="67.5" width="104" height="5.5" fill="#FFFFFF" />
    </>
  );

  return (
    <>
      <Corner slice={[0, 0, 31, 31]} width={17}>
        {art}
      </Corner>
      <Corner bottom slice={[0, 37, 31, 31]} width={17}>
        {art}
      </Corner>
      <Corner right slice={[51, 0, 43, 31]} width={22}>
        {art}
      </Corner>
      <span aria-hidden="true" className="absolute inset-y-[17px] -right-px w-[7.4px] bg-white" />
      <Corner right bottom slice={[51, 37, 43, 31]} width={22}>
        {art}
      </Corner>
    </>
  );
}

function HeartTapback(props: { y: number }) {
  return (
    <svg
      viewBox="0 0 117 115"
      aria-hidden="true"
      className="absolute -top-[15px] -right-[15px] z-10 size-8"
    >
      <path d={TAPBACK_RIGHT} fill={blueAt(props.y)} stroke="#FFFFFF" />
      <path fillRule="evenodd" clipRule="evenodd" d={TAPBACK_HEART} fill="#FF69B4" />
    </svg>
  );
}

function Sent(props: { text: string; top: number; bottom: number; delivered?: boolean }) {
  return (
    <div className="relative z-10 flex w-full flex-col">
      <div className="h-1" />
      <div className="flex">
        <div className="flex-1" />
        <div
          className="relative max-w-[75%] flex-none py-[7px] pr-[18px] pl-[13px] break-words text-white"
          style={{
            backgroundImage: `linear-gradient(${blueAt(props.top)}, ${blueAt(props.bottom)})`,
          }}
        >
          <SentFrame />
          <p className="relative text-left text-[14px] leading-[20px] whitespace-pre-wrap">
            {props.text}
          </p>
        </div>
      </div>
      {props.delivered ? (
        <div className="pt-1 pr-1 text-right text-[10px] leading-[15px] text-gray-500">
          Delivered
        </div>
      ) : null}
      <div className="h-1" />
    </div>
  );
}

function Received(props: { text: string; tapbackY?: number }) {
  return (
    <div className="relative z-10 flex w-full flex-col">
      <div className="h-1" />
      {props.tapbackY === undefined ? null : <div className="h-2" />}
      <div className={cn("pb-0.5 pl-4 text-[10px] leading-[15px]", MUTED_FOREGROUND)}>Poke</div>
      <div className="flex">
        <div className="relative max-w-[75%] flex-none bg-[#F3F4F6] py-[7px] pr-[13px] pl-[18px] break-words text-gray-900">
          <ReceivedFrame />
          <p className="relative text-left text-[14px] leading-[20px] whitespace-pre-wrap">
            {props.text}
          </p>
          {props.tapbackY === undefined ? null : <HeartTapback y={props.tapbackY} />}
        </div>
        <div className="flex-1" />
      </div>
      <div className="h-1" />
    </div>
  );
}

function Composer() {
  return (
    <div className="relative z-10 flex w-full items-end gap-2 p-2">
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full backdrop-blur-sm",
          SECONDARY_80,
          MUTED_FOREGROUND,
        )}
        style={CONTROL_SHADOW}
      >
        <Phosphor className="size-6" d={PAPERCLIP} />
      </span>
      <div
        className={cn(
          "flex min-h-11 min-w-0 flex-1 items-center overflow-hidden rounded-[27px] px-2 py-1 backdrop-blur-sm",
          SECONDARY_80,
        )}
        style={CONTROL_SHADOW}
      >
        <div className="min-w-0 flex-1 overflow-hidden">
          <p
            className={cn(
              "truncate px-2 py-2 text-[15px] leading-[24px] font-medium",
              MUTED_FOREGROUND,
            )}
          >
            Message
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-1 pl-1">
          <span
            className={cn("flex size-8 items-center justify-center rounded-full", MUTED_FOREGROUND)}
          >
            <Phosphor className="size-6" d={STICKER} />
          </span>
        </div>
      </div>
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full backdrop-blur-sm",
          SECONDARY_80,
          MUTED_FOREGROUND,
        )}
        style={CONTROL_SHADOW}
      >
        <Phosphor className="size-8" d={MICROPHONE} />
      </span>
    </div>
  );
}

/** OpenPoke's chat screen as `ChatInterface` renders it: grouped bubbles, a tapback, Delivered and the composer. */
export function OpenpokeChat() {
  return (
    <Panel>
      <ScreenHeader solid title="" />
      <div className="flex min-h-0 flex-1 flex-col bg-white pb-6">
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 pt-2 pb-3">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col items-end gap-1">
              <Sent text="morning" top={76} bottom={110} />
              <Sent text="anything important in my inbox?" top={122} bottom={156} />
            </div>
            <div className="flex flex-col items-start gap-1">
              <Received text="morning. give me a sec" />
              <Received text="two worth a look: stripe flagged a disputed charge, and sarah sent back the redlines" />
            </div>
            <div className="flex flex-col items-end gap-1">
              <Sent
                text="reply to sarah, i'll have notes to her by friday"
                top={350}
                bottom={404}
              />
            </div>
            <div className="flex flex-col items-start gap-1">
              <Received
                text="drafted from your work account: “thanks sarah, notes on the redlines by friday.” send it?"
                tapbackY={451}
              />
            </div>
            <div className="flex flex-col items-end gap-1">
              <Sent delivered text="send it" top={543} bottom={577} />
            </div>
          </div>
        </div>
        <Composer />
      </div>
    </Panel>
  );
}

function GravatarMysteryPerson() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full">
      <rect width="200" height="200" fill="#C5C5C5" />
      <ellipse cx="100" cy="103" rx="43" ry="48" fill="#FFFFFF" />
      <rect x="80" y="135" width="40" height="25" fill="#FFFFFF" />
      <path d="M28 200C28 168 56 152 100 152S172 168 172 200Z" fill="#FFFFFF" />
    </svg>
  );
}

const accounts = [
  { email: "min@gmail.com", primary: true },
  { email: "min@company.com", primary: false },
  { email: "min@school.edu", primary: false },
];

/** OpenPoke's Connections screen as `ConnectionsScreen` renders it: connected Gmail accounts, the Primary badge and Add Account. */
export function OpenpokeConnections() {
  return (
    <Panel>
      <ScreenHeader title="Connections" />
      <div className="flex flex-col px-4 py-6">
        <div className="flex flex-col gap-4">
          <h2 className="px-1 text-[14px] leading-[20px] font-semibold tracking-wide text-black">
            EMAIL ACCOUNTS
          </h2>

          <div className="flex w-full flex-col overflow-hidden rounded-[16px] border border-gray-200 bg-gray-50">
            {accounts.map((account, index) => (
              <div key={account.email}>
                {index > 0 ? <div className="h-px bg-gray-200" /> : null}
                <div className="flex w-full items-center gap-3 p-4 text-left text-[14px] leading-[20px] whitespace-nowrap">
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[6px]">
                    <GravatarMysteryPerson />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex w-full items-center gap-2 text-[14px] leading-tight font-medium">
                      <span className="truncate">{account.email}</span>
                      {account.primary ? (
                        <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-transparent bg-[oklch(0.97_0_0)] px-2 py-0.5 text-[12px] leading-[16px] font-semibold">
                          Primary
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span aria-hidden="true" className={MUTED_FOREGROUND}>
                      ›
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex h-9 w-full items-center justify-center rounded-[14px] border border-[oklch(0.922_0_0)] bg-white px-4 py-2 text-[14px] leading-[20px] font-medium shadow-xs">
            Add Account
          </div>
        </div>
      </div>
    </Panel>
  );
}
