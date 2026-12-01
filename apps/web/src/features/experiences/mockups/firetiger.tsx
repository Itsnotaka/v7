const FONT_STACK = "[font-family:-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]";
const MONO_STACK = "[font-family:ui-monospace,'SF_Mono',Menlo,Monaco,Consolas,monospace]";

const TEXT_PRIMARY = "text-[#141414]";
const TEXT_MUTED = "text-[#141414B3]";
const TEXT_FAINT = "text-[#14141473]";
const SURFACE = "bg-[#FCFCFC]";
const LAYER_01 = "bg-[#F5F5F4]";
const RING_BASE = "shadow-[inset_0_0_0_1px_#1414141A]";
const HAIRLINE = "border-[#14141414]";
const BLUE = "text-[#1F6FEB]";
const GREEN = "text-[#0A7A43]";
const RED = "text-[#C4153C]";

type EnvStatus = "Deploying" | "Monitoring" | "Verified" | "Deploy failed" | "Issues found";

type Group = "Attention" | "Monitoring" | "Pending" | "Verified";

type Change = {
  title: string;
  repo: string;
  number: number;
  author: string;
  merged: string;
  envs: { env: string; status: EnvStatus }[];
  checks?: { env: string; done: number };
};

const statusTone: Record<EnvStatus, string> = {
  Deploying: BLUE,
  Monitoring: BLUE,
  Verified: GREEN,
  "Deploy failed": RED,
  "Issues found": RED,
};

const groupTone: Record<Group, string> = {
  Attention: "bg-[#C4153C]",
  Monitoring: "bg-[#1F6FEB]",
  Pending: "bg-[#14141440]",
  Verified: "bg-[#0A7A43]",
};

const checkpoints = ["Deploy", "20 min", "1 hour", "1 day", "3 days"];

function TrafficLights() {
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <span className="size-2.5 rounded-full bg-[#FF5F57]" />
      <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
      <span className="size-2.5 rounded-full bg-[#28C840]" />
    </span>
  );
}

function PulseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M1 7.5h2.6l1.6-4 2.6 7.5 1.8-5 .9 1.5H13"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path
        d="m1.8 5.2 2.2 2.2 4.2-4.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path
        d="m2.5 2.5 5 5m0-5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MergeIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="3" cy="2.5" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="3" cy="9.5" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="9" cy="6" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M3 3.9v4.2M3.4 3.6C4 5.2 5.6 6 7.6 6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <circle cx="5" cy="5" r="4.2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 2.9v2.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="5" cy="7.1" r=".7" fill="currentColor" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path
        d="m3.5 1.5 3.5 3.5-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M4.2 11.5a3 3 0 0 1-.4-6A3.8 3.8 0 0 1 11 6.4a2.6 2.6 0 0 1-.6 5.1H4.2Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M6 10.5v-9M2 5.5 6 1.5l4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatusGlyph(props: { status: EnvStatus }) {
  if (props.status === "Monitoring") {
    return <span className="size-[7px] shrink-0 rounded-full bg-[#1F6FEB]" />;
  }
  return (
    <span className={`shrink-0 ${statusTone[props.status]}`}>
      {props.status === "Verified" ? <CheckIcon /> : null}
      {props.status === "Deploying" ? <MergeIcon /> : null}
      {props.status === "Deploy failed" ? <CrossIcon /> : null}
      {props.status === "Issues found" ? <AlertIcon /> : null}
    </span>
  );
}

function EnvChip(props: { env: string; status: EnvStatus }) {
  return (
    <span
      className={`inline-flex h-5 shrink-0 items-center gap-1.5 rounded-[5px] bg-white px-1.5 text-[11px] whitespace-nowrap ${RING_BASE}`}
    >
      <span className={TEXT_FAINT}>{props.env}</span>
      <StatusGlyph status={props.status} />
      <span className={statusTone[props.status]}>{props.status}</span>
    </span>
  );
}

function Window(props: { url: string; children: React.ReactNode }) {
  return (
    <div
      className={`@container w-full overflow-hidden rounded-[10px] text-[12px] leading-[17px] tracking-[-0.06px] antialiased shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.18),0_0_0_0.5px_rgba(0,0,0,0.14)] ${SURFACE} ${FONT_STACK} ${TEXT_PRIMARY}`}
    >
      <div className={`flex h-9 items-center gap-3 border-b px-3 ${HAIRLINE} ${LAYER_01}`}>
        <TrafficLights />
        <div
          className={`mx-auto flex h-[22px] w-full max-w-[300px] min-w-0 items-center justify-center rounded-[6px] bg-white px-2 text-[11px] ${RING_BASE} ${TEXT_MUTED}`}
        >
          <span className="truncate">{props.url}</span>
        </div>
        <span className="hidden w-[46px] shrink-0 @sm:block" />
      </div>
      {props.children}
    </div>
  );
}

function CheckTrack(props: { done: number }) {
  return (
    <div className="grid w-full max-w-[320px] grid-cols-5">
      {checkpoints.map((label, index) => {
        const reached = index < props.done;
        const next = index === props.done;
        return (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <div className="flex h-2 items-center">
              <span
                className={`size-[7px] shrink-0 rounded-full ${
                  reached
                    ? "bg-[#1F6FEB]"
                    : next
                      ? "bg-white shadow-[inset_0_0_0_1.5px_#1F6FEB]"
                      : "bg-white shadow-[inset_0_0_0_1px_#14141440]"
                }`}
              />
              {index < checkpoints.length - 1 ? (
                <span
                  className={`h-px flex-1 ${index < props.done - 1 ? "bg-[#1F6FEB80]" : "bg-[#1414141F]"}`}
                />
              ) : null}
            </div>
            <span
              className={`truncate text-[10px] leading-[13px] ${next ? BLUE : reached ? TEXT_MUTED : TEXT_FAINT}`}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const rollouts: { group: Group; changes: Change[] }[] = [
  {
    group: "Attention",
    changes: [
      {
        title: "Batch webhook retries per endpoint",
        repo: "acme/platform",
        number: 4821,
        author: "maya",
        merged: "3h ago",
        envs: [
          { env: "staging", status: "Verified" },
          { env: "production", status: "Issues found" },
        ],
      },
      {
        title: "Move session cache to the Redis cluster",
        repo: "acme/web",
        number: 4816,
        author: "jon",
        merged: "5h ago",
        envs: [{ env: "staging", status: "Deploy failed" }],
      },
    ],
  },
  {
    group: "Monitoring",
    changes: [
      {
        title: "Stream invoice PDFs from object storage",
        repo: "acme/billing",
        number: 4833,
        author: "priya",
        merged: "2h ago",
        envs: [
          { env: "staging", status: "Verified" },
          { env: "production", status: "Monitoring" },
        ],
        checks: { env: "production", done: 3 },
      },
      {
        title: "Cache feature flag lookups at the edge",
        repo: "acme/web",
        number: 4829,
        author: "sam",
        merged: "40m ago",
        envs: [{ env: "production", status: "Monitoring" }],
        checks: { env: "production", done: 2 },
      },
    ],
  },
  {
    group: "Pending",
    changes: [
      {
        title: "Rename ledger export columns",
        repo: "acme/billing",
        number: 4840,
        author: "lee",
        merged: "6m ago",
        envs: [{ env: "production", status: "Deploying" }],
      },
    ],
  },
  {
    group: "Verified",
    changes: [
      {
        title: "Add idempotency keys to refunds",
        repo: "acme/platform",
        number: 4802,
        author: "maya",
        merged: "4d ago",
        envs: [
          { env: "staging", status: "Verified" },
          { env: "production", status: "Verified" },
        ],
      },
    ],
  },
];

function ChangeRow(props: { change: Change }) {
  const change = props.change;
  return (
    <div className={`flex flex-col gap-2 border-t px-3 py-2.5 @lg:px-4 ${HAIRLINE}`}>
      <div className="flex flex-col gap-1.5 @lg:flex-row @lg:items-center @lg:gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <span className={`mt-[3px] ${TEXT_FAINT}`}>
            <MergeIcon />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{change.title}</p>
            <p className={`truncate text-[11px] ${TEXT_FAINT}`}>
              {change.repo} #{change.number} · {change.author} · merged {change.merged}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 pl-[18px] @lg:justify-end @lg:pl-0">
          {change.envs.map((env) => (
            <EnvChip key={env.env} env={env.env} status={env.status} />
          ))}
        </div>
      </div>
      {change.checks ? (
        <div className="flex items-start gap-3 pl-[18px]">
          <span className={`shrink-0 pt-px text-[10px] leading-[13px] ${TEXT_FAINT}`}>
            {change.checks.env}
          </span>
          <CheckTrack done={change.checks.done} />
        </div>
      ) : null}
    </div>
  );
}

/** Cursor's Rollouts page: merged pull requests grouped by health, with per-environment status and the check schedule. */
export function Monitoring() {
  return (
    <Window url="cursor.com/automations/rollouts">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 pt-3 pb-2.5 @lg:px-4">
        <span className="flex items-center gap-1.5 text-[14px] font-semibold tracking-[-0.2px]">
          <PulseIcon />
          Rollouts
        </span>
        <span className={`flex h-6 items-center rounded-[6px] p-0.5 ${LAYER_01} ${RING_BASE}`}>
          <span className={`flex h-5 items-center rounded-[4px] px-2 text-[11px] ${TEXT_MUTED}`}>
            Mine
          </span>
          <span className="flex h-5 items-center rounded-[4px] bg-white px-2 text-[11px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.14),0_1px_2px_rgba(0,0,0,0.06)]">
            Team
          </span>
        </span>
        <span
          className={`ml-auto flex h-6 items-center rounded-[6px] bg-white px-2 text-[11px] ${RING_BASE} ${TEXT_MUTED}`}
        >
          Services
        </span>
      </div>
      <div className="pb-1">
        {rollouts.map((section) => (
          <section key={section.group}>
            <div
              className={`flex items-center gap-2 border-t px-3 py-1.5 @lg:px-4 ${HAIRLINE} ${LAYER_01}`}
            >
              <span className={`size-1.5 rounded-full ${groupTone[section.group]}`} />
              <span className="text-[11px] font-medium">{section.group}</span>
              <span className={`text-[11px] tabular-nums ${TEXT_FAINT}`}>
                {section.changes.length}
              </span>
            </div>
            {section.changes.map((change) => (
              <ChangeRow key={change.number} change={change} />
            ))}
          </section>
        ))}
      </div>
    </Window>
  );
}

const errorRate = [
  0.4, 0.5, 0.4, 0.3, 0.4, 0.5, 0.4, 0.4, 0.3, 0.5, 0.4, 0.4, 0.5, 0.3, 0.4, 0.4, 0.5, 0.4, 0.3,
  0.4, 0.6, 1.1, 1.6, 2, 2.4, 2.6, 2.9, 3.1, 3, 3.2, 3.1, 3.1,
];

const chartPoints = errorRate.map((value, index) => ({
  x: (index * 300) / (errorRate.length - 1),
  y: 74 - value * 20,
}));

const chartLine = chartPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");

const signals = [
  {
    name: "Delivery error rate",
    metric: "webhooks.delivery.errors",
    before: "0.4%",
    after: "3.1%",
  },
  {
    name: "p95 delivery latency",
    metric: "webhooks.delivery.duration",
    before: "210 ms",
    after: "1.4 s",
  },
  { name: "Retry queue depth", metric: "webhooks.retry.queued", before: "1.2k", after: "18k" },
];

const agentSteps = [
  { verb: "Queried", detail: "Datadog · webhooks.delivery.errors" },
  { verb: "Read", detail: "workers/retry-batch.ts" },
  { verb: "Edited", detail: "workers/retry-batch.ts", add: 14, del: 5 },
];

const diffLines: { kind: "ctx" | "add" | "del"; text: string }[] = [
  { kind: "ctx", text: "  for (const retry of batch) {" },
  { kind: "del", text: "-   await send(retry, timer)" },
  { kind: "add", text: "+   await sleep(backoff(retry))" },
  { kind: "add", text: "+   await send(retry)" },
  { kind: "ctx", text: "  }" },
];

function ToolRow(props: {
  verb: string;
  detail: string;
  add?: number;
  del?: number;
  running?: boolean;
}) {
  return (
    <div className="flex min-h-5 items-center gap-1.5">
      <span className={`text-[10px] ${TEXT_FAINT}`}>&#x203A;</span>
      <span className={props.running ? TEXT_PRIMARY : TEXT_MUTED}>{props.verb}</span>
      <span className={`min-w-0 truncate ${MONO_STACK} text-[10.5px] ${TEXT_FAINT}`}>
        {props.detail}
      </span>
      {props.add !== undefined ? (
        <span className={`shrink-0 ${MONO_STACK} text-[10.5px] tabular-nums ${GREEN}`}>
          +{props.add}
        </span>
      ) : null}
      {props.del !== undefined ? (
        <span className={`shrink-0 ${MONO_STACK} text-[10.5px] tabular-nums ${RED}`}>
          &minus;{props.del}
        </span>
      ) : null}
    </div>
  );
}

function SectionLabel(props: { children: React.ReactNode }) {
  return <p className={`pb-1.5 text-[11px] font-medium ${TEXT_MUTED}`}>{props.children}</p>;
}

function ErrorChart() {
  return (
    <div className={`rounded-[8px] bg-white p-2.5 ${RING_BASE}`}>
      <div className="flex items-baseline justify-between gap-2 pb-2">
        <span className={`truncate ${MONO_STACK} text-[10px] ${TEXT_MUTED}`}>
          webhooks.delivery.errors
        </span>
        <span className={`shrink-0 text-[10px] ${TEXT_FAINT}`}>Datadog · production</span>
      </div>
      <div className="relative h-[80px]">
        <svg
          viewBox="0 0 300 80"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-4 bottom-0 h-[64px] w-full overflow-visible"
          aria-hidden="true"
        >
          <path d={`${chartLine} L300 80 L0 80 Z`} fill="#C4153C" fillOpacity="0.07" />
          <path
            d="M0 66H300"
            stroke="#14141433"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
          <path d="M193.5 0V80" stroke="#1414144D" vectorEffect="non-scaling-stroke" />
          <path
            d="M271 0V80"
            stroke="#1F6FEB"
            strokeDasharray="2 2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={chartLine}
            fill="none"
            stroke="#C4153C"
            strokeWidth="1.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className={`absolute top-0 right-[calc(35.5%+4px)] text-[10px] leading-[12px] ${TEXT_FAINT}`}
        >
          Deploy
        </span>
        <span
          className={`absolute top-0 right-[calc(9.7%+4px)] text-[10px] leading-[12px] ${BLUE}`}
        >
          20 min
        </span>
      </div>
    </div>
  );
}

function AgentPanel() {
  return (
    <aside className={`hidden w-[42%] shrink-0 flex-col border-l @xl:flex ${HAIRLINE} ${LAYER_01}`}>
      <div className={`flex h-10 shrink-0 items-center gap-1.5 border-b px-3 ${HAIRLINE}`}>
        <span className={TEXT_MUTED}>
          <CloudIcon />
        </span>
        <span className="truncate font-medium">Cloud agent</span>
        <span className={`ml-auto shrink-0 text-[11px] ${TEXT_FAINT}`}>fix/webhook-retries</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-3 py-3">
        <div className={`rounded-[8px] bg-white px-2.5 py-2 ${RING_BASE}`}>
          <p className={`text-[10px] ${TEXT_FAINT}`}>Fix issue</p>
          <p className="truncate">Webhook errors after batched retries</p>
        </div>
        <p className="text-[12px] leading-[18px]">
          Batching shares one backoff timer per endpoint, so every queued retry for a failing
          endpoint fires at once. I&rsquo;ll restore per-attempt backoff inside the batch.
        </p>
        <div className="flex flex-col gap-0.5">
          {agentSteps.map((step) => (
            <ToolRow key={step.verb + step.detail} {...step} />
          ))}
          <div className={`my-1 overflow-hidden rounded-[6px] bg-white ${RING_BASE}`}>
            {diffLines.map((line) => (
              <p
                key={line.text}
                className={`truncate px-2 py-px ${MONO_STACK} text-[10px] leading-[15px] whitespace-pre ${
                  line.kind === "add"
                    ? `bg-[#0A7A4314] ${GREEN}`
                    : line.kind === "del"
                      ? `bg-[#C4153C12] ${RED}`
                      : TEXT_FAINT
                }`}
              >
                {line.text}
              </p>
            ))}
          </div>
          <ToolRow verb="Running" detail="pnpm test retry-batch" running />
        </div>
      </div>
      <div className="p-2.5">
        <div
          className={`flex min-h-9 items-center gap-2 rounded-[10px] bg-white pr-1.5 pl-2.5 ${RING_BASE}`}
        >
          <span className={`flex-1 truncate text-[11px] ${TEXT_FAINT}`}>
            Add a follow-up&#x2026;
          </span>
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#141414] text-white">
            <ArrowUpIcon />
          </span>
        </div>
      </div>
    </aside>
  );
}

/** A Rollouts issue: the suspected change, the telemetry behind it, and the cloud agent started from Fix issue. */
export function Investigation() {
  return (
    <Window url="cursor.com/automations/rollouts">
      <div className="flex">
        <div className="flex min-w-0 flex-1 flex-col gap-3.5 px-3 py-3 @lg:px-4">
          <div className="flex flex-col gap-2">
            <p className={`flex min-w-0 items-center gap-1 text-[11px] ${TEXT_FAINT}`}>
              <span className="shrink-0">Rollouts</span>
              <ChevronRightIcon />
              <span className="truncate">acme/platform #4821</span>
              <ChevronRightIcon />
              <span className="shrink-0">Issue</span>
            </p>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="min-w-0 text-[15px] leading-[20px] font-semibold tracking-[-0.25px]">
                Webhook errors after batched retries
              </p>
              <div className="flex shrink-0 gap-1.5">
                <span className="flex h-6 items-center gap-1.5 rounded-[6px] bg-[#141414] px-2 text-[11px] text-white">
                  <CloudIcon />
                  View fix
                </span>
                <span
                  className={`flex h-6 items-center rounded-[6px] bg-white px-2 text-[11px] ${RING_BASE}`}
                >
                  Close
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span
                className={`flex h-5 items-center rounded-[5px] px-1.5 text-[11px] ${LAYER_01} ${TEXT_MUTED}`}
              >
                production
              </span>
              <span className={`text-[11px] ${TEXT_FAINT}`}>
                webhooks · 20 min check · maya notified
              </span>
            </div>
          </div>

          <div>
            <SectionLabel>Suspected change</SectionLabel>
            <div className={`flex flex-col gap-2 rounded-[8px] bg-white px-2.5 py-2 ${RING_BASE}`}>
              <div className="flex min-w-0 items-start gap-2">
                <span className={`mt-[3px] ${TEXT_FAINT}`}>
                  <MergeIcon />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">Batch webhook retries per endpoint</p>
                  <p className={`truncate text-[11px] ${TEXT_FAINT}`}>
                    acme/platform #4821 · maya · <span className={MONO_STACK}>9c41e7a</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 pl-[18px]">
                <EnvChip env="staging" status="Verified" />
                <EnvChip env="production" status="Issues found" />
              </div>
            </div>
          </div>

          <div>
            <SectionLabel>Evidence</SectionLabel>
            <div className="flex flex-col gap-2">
              <ErrorChart />
              <div className={`rounded-[8px] bg-white ${RING_BASE}`}>
                <div
                  className={`grid grid-cols-[minmax(0,1fr)_52px_52px] gap-2 border-b px-2.5 py-1.5 text-[10px] ${HAIRLINE} ${TEXT_FAINT}`}
                >
                  <span>Signal</span>
                  <span className="text-right">Baseline</span>
                  <span className="text-right">After</span>
                </div>
                {signals.map((signal) => (
                  <div
                    key={signal.metric}
                    className={`grid grid-cols-[minmax(0,1fr)_52px_52px] items-center gap-2 border-b px-2.5 py-1.5 last:border-b-0 ${HAIRLINE}`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{signal.name}</span>
                      <span className={`block truncate ${MONO_STACK} text-[10px] ${TEXT_FAINT}`}>
                        {signal.metric}
                      </span>
                    </span>
                    <span className={`text-right tabular-nums ${TEXT_MUTED}`}>{signal.before}</span>
                    <span className={`text-right font-medium tabular-nums ${RED}`}>
                      {signal.after}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <AgentPanel />
      </div>
    </Window>
  );
}
