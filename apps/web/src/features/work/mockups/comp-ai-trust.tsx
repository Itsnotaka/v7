"use client";

import { Fragment, useId, useState } from "react";

import { cn } from "~/lib/cn";

import {
  AppShell,
  BADGE,
  BottomFade,
  BUTTON_GHOST,
  BUTTON_OUTLINE,
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  CompWindow,
  DESTRUCTIVE,
  FIELD_LINE,
  FOCUS,
  Glyph,
  type GlyphName,
  HAIRLINE,
  MUTED_INK,
  ON_PRIMARY,
  PRIMARY_SURFACE,
  rovingKeyDown,
  SECONDARY,
  Toast,
  useOverflowFade,
  useToast,
  WARNING,
} from "./comp-ai-shared";

const ROW_BUTTON =
  "inline-flex h-[22px] min-w-[22px] items-center justify-center gap-1 rounded-[3px] px-1 text-[9.5px] font-medium whitespace-nowrap @min-[600px]:px-1.5";
const TABLE_HEAD =
  "sticky top-0 z-10 h-7 bg-white px-1.5 text-left align-middle font-medium whitespace-nowrap shadow-[inset_0_-1px_0_oklch(0.94_0_0)]";
const TABLE_CELL = "p-1.5 align-middle whitespace-nowrap";

type RequestStatus = "under_review" | "approved" | "denied";

type AccessRequest = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  purpose: string | null;
  days: number;
  submitted: string;
  status: RequestStatus;
  signed: boolean;
};

type Grant = {
  id: string;
  name: string;
  email: string;
  company: string;
  status: "active" | "expired" | "revoked";
  expires: string;
};

const initialRequests: AccessRequest[] = [
  {
    id: "tar_1",
    name: "Priya Raman",
    email: "priya@northwind.io",
    company: "Northwind Health",
    purpose: "SOC 2 report for our vendor security review",
    days: 30,
    submitted: "Apr 2",
    status: "under_review",
    signed: false,
  },
  {
    id: "tar_2",
    name: "Marcus Webb",
    email: "marcus.webb@globex.com",
    company: "Globex",
    purpose: "Annual third-party risk assessment",
    days: 90,
    submitted: "Mar 28",
    status: "approved",
    signed: false,
  },
  {
    id: "tar_3",
    name: "Elena Kovacs",
    email: "elena@initech.co",
    company: "Initech",
    purpose: "Procurement due diligence",
    days: 60,
    submitted: "Mar 14",
    status: "approved",
    signed: true,
  },
  {
    id: "tar_4",
    name: "Hana Sato",
    email: "hana.sato@umbrella.co",
    company: "Umbrella Corp",
    purpose: "Pen test summary for renewal",
    days: 7,
    submitted: "Mar 11",
    status: "under_review",
    signed: false,
  },
  {
    id: "tar_5",
    name: "Tom Fischer",
    email: "tom@hooli.dev",
    company: null,
    purpose: null,
    days: 30,
    submitted: "Mar 3",
    status: "denied",
    signed: false,
  },
];

const initialGrants: Grant[] = [
  {
    id: "tag_1",
    name: "Elena Kovacs",
    email: "elena@initech.co",
    company: "Initech",
    status: "active",
    expires: "May 13, 2026",
  },
  {
    id: "tag_2",
    name: "Jonas Berg",
    email: "jonas@contoso.com",
    company: "Contoso",
    status: "active",
    expires: "Jun 2, 2026",
  },
  {
    id: "tag_3",
    name: "Aiko Tan",
    email: "aiko.tan@wayne.co",
    company: "Wayne Enterprises",
    status: "expired",
    expires: "Jan 20, 2026",
  },
];

const statusLabel: Record<RequestStatus, string> = {
  under_review: "Under review",
  approved: "Approved",
  denied: "Denied",
};

const statusFilters = ["all", "under_review", "approved", "denied"] as const;
type StatusFilter = (typeof statusFilters)[number];

const views = [
  { id: "requests", label: "Access Requests" },
  { id: "grants", label: "Granted Access" },
] as const;
type View = (typeof views)[number]["id"];

function requestTone(status: RequestStatus) {
  if (status === "approved") return cn(PRIMARY_SURFACE, ON_PRIMARY);
  if (status === "denied") return DESTRUCTIVE;
  return SECONDARY;
}

function grantTone(status: Grant["status"]) {
  if (status === "active") return cn(PRIMARY_SURFACE, ON_PRIMARY);
  if (status === "revoked") return DESTRUCTIVE;
  return SECONDARY;
}

function NdaStatus(props: { request: AccessRequest }) {
  if (props.request.signed) {
    return <span className={cn(BADGE, PRIMARY_SURFACE, ON_PRIMARY)}>Signed</span>;
  }
  if (props.request.status === "approved") {
    return <span className={cn(BADGE, WARNING)}>Pending</span>;
  }
  return (
    <span className={MUTED_INK}>
      <span aria-hidden="true">&mdash;</span>
      <span className="sr-only">None</span>
    </span>
  );
}

function RowAction(props: {
  label: string;
  icon: GlyphName;
  className: string;
  onClick: () => void;
  disabled?: boolean;
  expanded?: boolean;
  controls?: string;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      aria-expanded={props.expanded}
      aria-controls={props.controls}
      className={cn(ROW_BUTTON, props.className)}
    >
      <Glyph name={props.icon} className="size-3 @min-[600px]:hidden" strokeWidth={2.25} />
      <span className="sr-only @min-[600px]:not-sr-only">{props.label}</span>
    </button>
  );
}

function Identity(props: { name: string; email: string; company: string | null }) {
  return (
    <div className="flex max-w-[96px] flex-col @min-[420px]:max-w-[118px] @min-[600px]:max-w-[132px]">
      <span className="truncate text-[10.5px] font-medium">{props.name}</span>
      <span className={cn("truncate text-[9.5px] leading-[13px]", MUTED_INK)}>{props.email}</span>
      {props.company ? (
        <span className={cn("truncate text-[9.5px] leading-[13px]", MUTED_INK)}>
          {props.company}
        </span>
      ) : null}
    </div>
  );
}

function EmptyRow(props: { colSpan: number; message: string }) {
  return (
    <tr>
      <td colSpan={props.colSpan} className={cn("px-1.5 py-8 text-center", MUTED_INK)}>
        {props.message}
      </td>
    </tr>
  );
}

export function TrustAccess() {
  const baseId = useId();
  const [view, setView] = useState<View>("requests");
  const [requests, setRequests] = useState(initialRequests);
  const [grants, setGrants] = useState(initialGrants);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const toast = useToast();
  const scroll = useOverflowFade<HTMLDivElement>();

  const needle = query.trim().toLowerCase();
  const matches = (fields: (string | null)[]) =>
    needle === "" || fields.some((field) => field?.toLowerCase().includes(needle));

  const visibleRequests = requests.filter(
    (request) =>
      (filter === "all" || request.status === filter) &&
      matches([request.name, request.email, request.company]),
  );
  const visibleGrants = grants.filter((grant) => matches([grant.name, grant.email, grant.company]));

  const update = (id: string, patch: Partial<AccessRequest>) =>
    setRequests((current) =>
      current.map((request) => (request.id === id ? { ...request, ...patch } : request)),
    );

  const approve = (request: AccessRequest) => {
    update(request.id, { status: "approved" });
    toast.show(`Approved ${request.name}. NDA sent; the signing link expires in 7 days.`);
  };

  const deny = (request: AccessRequest) => {
    update(request.id, { status: "denied" });
    toast.show(`Denied ${request.name}'s request.`);
  };

  const resend = (request: AccessRequest) => {
    toast.show(`NDA resent to ${request.email}.`);
  };

  const revoke = (grant: Grant) => {
    setGrants((current) =>
      current.map((item) => (item.id === grant.id ? { ...item, status: "revoked" } : item)),
    );
    toast.show(`Revoked ${grant.name}'s access.`);
  };

  const pendingCount = requests.filter((request) => request.status === "under_review").length;

  return (
    <CompWindow url="app.trycomp.ai/acme/trust/access" label="Comp AI trust access requests">
      <AppShell active="trust">
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5 @min-[480px]:gap-3 @min-[480px]:p-4 @min-[480px]:pb-0">
          <h1 className="text-[16px]/6 font-medium tracking-[-0.025em] @min-[480px]:text-[20px]/7">
            Access Requests
          </h1>
          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div
              role="tablist"
              aria-label="Access"
              onKeyDown={(event) =>
                rovingKeyDown(
                  event,
                  views.map((item) => item.id),
                  view,
                  setView,
                )
              }
              className={cn(
                "inline-flex h-6 w-fit shrink-0 items-center rounded-[5px] border bg-white p-[2px]",
                FIELD_LINE,
              )}
            >
              {views.map((item) => {
                const selected = item.id === view;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${item.id}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    data-roving={item.id}
                    onClick={() => setView(item.id)}
                    className={cn(
                      "flex h-full items-center gap-1 rounded-[4px] px-2 text-[10px] font-medium transition-[background-color,color] duration-150 ease-out",
                      FOCUS,
                      selected
                        ? cn(PRIMARY_SURFACE, "text-white shadow-sm")
                        : cn(MUTED_INK, "hover:text-[oklch(0.145_0_0)]"),
                    )}
                  >
                    {item.label}
                    {item.id === "requests" && pendingCount > 0 ? (
                      <span
                        className={cn(
                          "rounded-full px-1 text-[8.5px]/3 tabular-nums",
                          selected ? "bg-white/20" : "bg-[oklch(0.94_0_0)]",
                        )}
                      >
                        {pendingCount}
                        <span className="sr-only"> under review</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <div
              id={`${baseId}-panel`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${view}`}
              className="flex min-h-0 flex-1 flex-col gap-2 @min-[480px]:gap-2.5"
            >
              <div className="flex shrink-0 items-center gap-2">
                <label className="relative max-w-md min-w-0 flex-1">
                  <span className="sr-only">Search</span>
                  <Glyph
                    name="search"
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2",
                      MUTED_INK,
                    )}
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name or email"
                    className={cn(
                      "h-6 w-full rounded-[3px] border bg-white pr-2 pl-6 text-[10.5px] transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-[oklch(0.45_0_0)] focus-visible:border-[oklch(0.3797_0.077172_167.6784/0.6)] [&::-webkit-search-cancel-button]:hidden",
                      FIELD_LINE,
                      FOCUS,
                      "focus-visible:ring-offset-0",
                    )}
                  />
                </label>
                {view === "requests" ? (
                  <label className="relative w-[100px] shrink-0 @min-[480px]:w-[140px]">
                    <span className="sr-only">Status</span>
                    <select
                      value={filter}
                      onChange={(event) => setFilter(event.target.value as StatusFilter)}
                      className={cn(
                        "h-6 w-full cursor-pointer appearance-none rounded-[5px] border bg-white pr-6 pl-2 text-[10.5px] hover:bg-[oklch(0.985_0_0)]",
                        FIELD_LINE,
                        FOCUS,
                        "focus-visible:ring-offset-0",
                      )}
                    >
                      {statusFilters.map((status) => (
                        <option key={status} value={status}>
                          {status === "all" ? "All statuses" : statusLabel[status]}
                        </option>
                      ))}
                    </select>
                    <Glyph
                      name="chevronDown"
                      className={cn(
                        "pointer-events-none absolute top-1/2 right-1.5 size-3 -translate-y-1/2",
                        MUTED_INK,
                      )}
                    />
                  </label>
                ) : null}
              </div>
              <div className="relative min-h-0 flex-1">
                <div
                  ref={scroll.ref}
                  onScroll={scroll.onScroll}
                  className="h-full scrollbar-none overflow-y-auto overscroll-contain pb-3"
                >
                  {view === "requests" ? (
                    <table className="w-full text-[10px] leading-[14px]">
                      <thead>
                        <tr className={MUTED_INK}>
                          <th scope="col" className={TABLE_HEAD}>
                            Identity
                          </th>
                          <th
                            scope="col"
                            className={cn(TABLE_HEAD, "hidden @min-[480px]:table-cell")}
                          >
                            Duration
                          </th>
                          <th scope="col" className={TABLE_HEAD}>
                            Status
                          </th>
                          <th
                            scope="col"
                            className={cn(TABLE_HEAD, "hidden @min-[420px]:table-cell")}
                          >
                            NDA Status
                          </th>
                          <th scope="col" className={TABLE_HEAD}>
                            <span className="sr-only @min-[600px]:not-sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleRequests.length === 0 ? (
                          <EmptyRow colSpan={5} message="No requests match your filters." />
                        ) : null}
                        {visibleRequests.map((request) => {
                          const open = previewId === request.id;
                          const detailId = `${baseId}-detail-${request.id}`;
                          const ndaPending = request.status === "approved" && !request.signed;
                          return (
                            <Fragment key={request.id}>
                              <tr
                                className={cn(
                                  "transition-colors duration-150 hover:bg-[oklch(0.985_0_0)]",
                                  !open && "border-b",
                                  HAIRLINE,
                                )}
                              >
                                <td className={TABLE_CELL}>
                                  <Identity
                                    name={request.name}
                                    email={request.email}
                                    company={request.company}
                                  />
                                </td>
                                <td
                                  className={cn(
                                    TABLE_CELL,
                                    "hidden tabular-nums @min-[480px]:table-cell",
                                  )}
                                >
                                  {request.days}d
                                </td>
                                <td className={TABLE_CELL}>
                                  <span
                                    className={cn(
                                      BADGE,
                                      "transition-colors duration-200",
                                      requestTone(request.status),
                                    )}
                                  >
                                    {statusLabel[request.status]}
                                  </span>
                                </td>
                                <td className={cn(TABLE_CELL, "hidden @min-[420px]:table-cell")}>
                                  <NdaStatus request={request} />
                                </td>
                                <td className={TABLE_CELL}>
                                  <div className="flex items-center gap-1">
                                    {request.status === "under_review" ? (
                                      <>
                                        <RowAction
                                          label="Approve"
                                          icon="check"
                                          onClick={() => approve(request)}
                                          className={cn(BUTTON_PRIMARY, "text-white")}
                                        />
                                        <RowAction
                                          label="Deny"
                                          icon="close"
                                          onClick={() => deny(request)}
                                          className={BUTTON_OUTLINE}
                                        />
                                      </>
                                    ) : null}
                                    {ndaPending ? (
                                      <RowAction
                                        label="Resend NDA"
                                        icon="send"
                                        onClick={() => resend(request)}
                                        className={BUTTON_SECONDARY}
                                      />
                                    ) : null}
                                    <RowAction
                                      label="Preview"
                                      icon="eye"
                                      expanded={open}
                                      controls={detailId}
                                      onClick={() => setPreviewId(open ? null : request.id)}
                                      className={cn(
                                        BUTTON_GHOST,
                                        open && "bg-[oklch(0.965_0_0)]",
                                        request.status === "under_review" &&
                                          "hidden @min-[420px]:inline-flex",
                                      )}
                                    />
                                  </div>
                                </td>
                              </tr>
                              {open ? (
                                <tr id={detailId} className={cn("border-b", HAIRLINE)}>
                                  <td colSpan={5} className="px-1.5 pb-2">
                                    <dl
                                      className={cn(
                                        "grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-[4px] px-2 py-1.5 text-[9.5px] leading-[13px] transition-opacity duration-200 starting:opacity-0",
                                        "bg-[oklch(0.975_0_0)]",
                                      )}
                                    >
                                      <dt className={MUTED_INK}>Purpose</dt>
                                      <dd>{request.purpose ?? "Not provided"}</dd>
                                      <dt className={MUTED_INK}>Requested</dt>
                                      <dd>
                                        {request.days} days, submitted {request.submitted}
                                      </dd>
                                      <dt className={MUTED_INK}>Access</dt>
                                      <dd>
                                        {request.signed
                                          ? "Live. The NDA is signed."
                                          : request.status === "approved"
                                            ? "Starts when the NDA is signed."
                                            : request.status === "denied"
                                              ? "None. Request denied."
                                              : "None until approved and the NDA is signed."}
                                      </dd>
                                    </dl>
                                  </td>
                                </tr>
                              ) : null}
                            </Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-[10px] leading-[14px]">
                      <thead>
                        <tr className={MUTED_INK}>
                          <th scope="col" className={TABLE_HEAD}>
                            Identity
                          </th>
                          <th scope="col" className={TABLE_HEAD}>
                            Status
                          </th>
                          <th
                            scope="col"
                            className={cn(TABLE_HEAD, "hidden @min-[420px]:table-cell")}
                          >
                            Expires
                          </th>
                          <th scope="col" className={TABLE_HEAD}>
                            <span className="sr-only @min-[600px]:not-sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleGrants.length === 0 ? (
                          <EmptyRow colSpan={4} message="No grants match your search." />
                        ) : null}
                        {visibleGrants.map((grant) => (
                          <tr
                            key={grant.id}
                            className={cn(
                              "border-b transition-colors duration-150 hover:bg-[oklch(0.985_0_0)]",
                              HAIRLINE,
                            )}
                          >
                            <td className={TABLE_CELL}>
                              <Identity
                                name={grant.name}
                                email={grant.email}
                                company={grant.company}
                              />
                            </td>
                            <td className={TABLE_CELL}>
                              <span className={cn(BADGE, "capitalize", grantTone(grant.status))}>
                                {grant.status}
                              </span>
                            </td>
                            <td
                              className={cn(
                                TABLE_CELL,
                                "hidden tabular-nums @min-[420px]:table-cell",
                                grant.status !== "active" && MUTED_INK,
                              )}
                            >
                              {grant.expires}
                            </td>
                            <td className={TABLE_CELL}>
                              {grant.status === "active" ? (
                                <RowAction
                                  label="Revoke"
                                  icon="ban"
                                  onClick={() => revoke(grant)}
                                  className={cn(
                                    BUTTON_OUTLINE,
                                    "text-[oklch(0.58_0.22_27)] hover:bg-[oklch(0.58_0.22_27/0.06)]",
                                  )}
                                />
                              ) : null}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <BottomFade show={scroll.fade} />
              </div>
            </div>
          </div>
        </div>
        <Toast message={toast.message} id={toast.id} />
      </AppShell>
    </CompWindow>
  );
}
