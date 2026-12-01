"use client";

import { GeistSerifSquare } from "geist/font/serif/square";
import { type MotionValue, useMotionValue } from "motion/react";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

import { cn } from "~/lib/cn";

import type { Page } from "./pages";

import {
  GAP,
  REACH,
  SHRINK,
  SHRUNK,
  cameraTransform,
  carouselCamera,
  flightPath,
  pageAt,
  scrollFor,
  sinking,
  type Camera,
  type Viewport,
} from "./camera";
import { PageIndex } from "./page-index";
import { SignatureWall, signatureSheet } from "./signature-wall";
import { Sink } from "./sink";

const PULL = 240;

const TOUCH_PULL = 120;

const REST = 160;

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

type Opened = { index: number; closing: boolean };

type Flight = { frame: number; land: () => void };

const FLIGHT = { min: 450, max: 1400 };

export function Journey(props: { pages: Page[]; signatures: Signature[]; index?: boolean }) {
  const shell = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const size = useRef<Viewport>({ width: 0, height: 0 });
  const isOpen = useRef(false);
  const returnTo = useRef<number | undefined>(undefined);
  const pushed = useRef(false);
  const [opened, setOpened] = useState<Opened | undefined>();
  const [current, setCurrent] = useState(0);
  const flight = useRef<Flight | undefined>(undefined);
  const followNow = useRef<() => void>(() => {});
  const wall = useRef<HTMLDivElement>(null);
  const sunk = useMotionValue(0);
  const [measured, setMeasured] = useState<Viewport | undefined>();
  const count = props.pages.length;
  const single = count === 1;

  const soaked = useMemo(
    () =>
      measured &&
      signatureSheet(props.signatures, measured, {
        color: "white",
        opacity: 0.2,
        density: Math.min(window.devicePixelRatio || 1, 2),
      }),
    [props.signatures, measured],
  );

  useEffect(() => {
    const root = shell.current;
    const stage = root?.firstElementChild;

    if (!root || !(stage instanceof HTMLElement)) return;

    const follow = () => {
      pending.frame = 0;
      const element = world.current;

      if (!element || flight.current) return;
      paint(carouselCamera(window.scrollY, size.current, count), size.current, {
        root,
        world: element,
        wall: wall.current,
        sunk,
      });
      setCurrent(pageAt(window.scrollY, size.current, count));
    };

    followNow.current = follow;

    const pending = { frame: 0 };

    const measure = () => {
      const next = { width: stage.clientWidth, height: stage.clientHeight };
      const step = next.width * (1 + GAP);
      size.current = next;
      setMeasured((now) => (now?.width === next.width && now.height === next.height ? now : next));
      root.style.setProperty("--w", `${next.width}px`);
      root.style.setProperty("--h", `${next.height}px`);
      root.style.setProperty("--step", `${step}px`);
      root.style.setProperty(
        "--track",
        `${next.height * (1 + SHRINK) + (count - 1) * step * SHRUNK}px`,
      );
      follow();
    };

    const onScroll = () => {
      if (pending.frame === 0) pending.frame = requestAnimationFrame(follow);
    };

    const interrupt = () => flight.current?.land();

    const onWheel = (event: WheelEvent) => {
      interrupt();
      if (isOpen.current || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      window.scrollBy({
        top: event.deltaX * (event.deltaMode === 1 ? 16 : 1),
        behavior: "instant",
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", interrupt, { passive: true });
    window.addEventListener("pointerdown", interrupt, { passive: true });

    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending.frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", interrupt);
      window.removeEventListener("pointerdown", interrupt);
      flight.current?.land();
      document.documentElement.style.overflow = "";
    };
  }, [count, sunk]);

  const flyTo = (index: number) => {
    const element = world.current;
    const root = shell.current;
    const view = size.current;
    const target = Math.min(count - 1, Math.max(0, index));
    const top = scrollFor(target, view);

    flight.current?.land();

    if (!element || !root || reducedMotion()) {
      window.scrollTo({ top, behavior: "instant" });

      return;
    }

    const from = carouselCamera(window.scrollY, view, count);
    const to = carouselCamera(top, view, count);
    const path = flightPath(
      [from.x, from.y, view.width / from.zoom],
      [to.x, to.y, view.width / to.zoom],
    );
    const duration = Math.min(FLIGHT.max, Math.max(FLIGHT.min, path.duration * 0.6));
    const start = performance.now();
    setCurrent(target);

    const land = () => {
      cancelAnimationFrame(next.frame);
      flight.current = undefined;
      window.scrollTo({ top, behavior: "instant" });
      followNow.current();
    };

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const [x, y, width] = path.at(easeInOut(t));
      paint({ x, y, zoom: view.width / width }, view, {
        root,
        world: element,
        wall: wall.current,
        sunk,
      });

      if (t < 1) next.frame = requestAnimationFrame(step);
      else land();
    };

    const next: Flight = { frame: requestAnimationFrame(step), land };
    flight.current = next;
  };

  const stepBy = useEffectEvent((delta: number) => {
    if (isOpen.current) return;
    flyTo((flight.current ? current : pageAt(window.scrollY, size.current, count)) + delta);
  });

  useEffect(() => {
    if (!props.index) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select, [contenteditable]")
      ) {
        return;
      }

      const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (delta === undefined) return;
      event.preventDefault();
      stepBy(delta);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [props.index]);

  useEffect(() => {
    const index = returnTo.current;
    if (opened || index === undefined) return;

    returnTo.current = undefined;
    shell.current
      ?.querySelector<HTMLElement>(`[data-index="${index}"] > a`)
      ?.focus({ preventScroll: true });
  }, [opened]);

  const card = (index: number) =>
    shell.current?.querySelector(`[data-index="${index}"]`)?.getBoundingClientRect();

  const openPage = (index: number, push: boolean) => {
    const page = props.pages[index];
    if (!page || page.live) return;

    if (push) {
      window.history.pushState({ journey: pageKey(page) }, "", `?page=${pageKey(page)}`);
      pushed.current = true;
    }

    isOpen.current = true;
    document.documentElement.style.overflow = "hidden";
    setOpened({ index, closing: false });
  };

  const beginClose = () =>
    setOpened((now) => (now && !now.closing ? { index: now.index, closing: true } : now));

  const goBack = () => {
    if (pushed.current) {
      window.history.back();

      return;
    }

    window.history.replaceState(null, "", window.location.pathname);
    beginClose();
  };

  const followUrl = useEffectEvent(() => {
    const key = new URLSearchParams(window.location.search).get("page");
    const index = props.pages.findIndex((page) => pageKey(page) === key);

    if (index >= 0) {
      if (!isOpen.current) openPage(index, false);

      return;
    }

    pushed.current = false;
    if (isOpen.current) beginClose();
  });

  useEffect(() => {
    followUrl();
    window.addEventListener("popstate", followUrl);

    return () => window.removeEventListener("popstate", followUrl);
  }, []);

  const page = opened ? props.pages[opened.index] : undefined;

  return (
    <div
      ref={shell}
      className={cn(
        "group/journey relative h-(--track) font-journey-sans [--h:100svh] [--step:200vw] [--track:400svh] [--w:100vw] [--zoom:1] [html:has(&)]:overscroll-x-none",
        GeistSerifSquare.variable,
      )}
      data-open={opened ? "" : undefined}
    >
      <div className="sticky top-0 h-svh overflow-clip bg-journey-blue" inert={Boolean(opened)}>
        <div ref={wall} className="pointer-events-none absolute inset-0" aria-hidden="true">
          <SignatureWall signatures={props.signatures} arrangement="grid" reach={REACH} />
        </div>
        <div ref={world} className="absolute top-0 left-0 origin-top-left">
          {props.pages.map((item, index) => (
            <div
              key={item.id}
              className="absolute top-0 h-(--h) w-(--w) data-hidden:invisible"
              data-index={index}
              data-hidden={(opened?.index === index && !opened.closing) || undefined}
              style={{ left: `calc(${index} * var(--step))` }}
            >
              <div
                className={cn(
                  "@container-size absolute inset-0 overflow-hidden bg-journey-paper select-none",
                  !single && "group-not-data-intro/journey:pointer-events-none",
                )}
                inert={!item.live}
              >
                {index === 0 ? (
                  <Sink value={{ progress: sunk, texture: soaked, spare: single }}>
                    {item.face}
                  </Sink>
                ) : (
                  item.face
                )}
              </div>
              {single ? null : item.live ? (
                <button
                  type="button"
                  className={cn(pageTarget, "group-data-intro/journey:hidden")}
                  aria-label={`Back to ${item.title}`}
                  onClick={() =>
                    window.scrollTo({
                      top: 0,
                      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "instant"
                        : "smooth",
                    })
                  }
                />
              ) : (
                <a
                  href={item.href}
                  className={pageTarget}
                  aria-label={item.title}
                  onClick={(event) => {
                    if (
                      event.button !== 0 ||
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    ) {
                      return;
                    }

                    event.preventDefault();
                    openPage(index, true);
                  }}
                />
              )}
            </div>
          ))}
        </div>
        {props.index ? (
          <PageIndex
            titles={props.pages.map((item) => item.title)}
            current={current}
            onChoose={flyTo}
          />
        ) : null}
        <div className="absolute top-5 left-5 lg:top-8 lg:left-8">
          <span
            className="grid w-[2.1em] gap-[0.15em] bg-[oklch(0%_0_0deg)] py-[0.265em] pr-[0.234em] pl-[0.23em] font-journey-serif text-[20px]/none text-journey-ink no-text-box:gap-0 no-text-box:py-[0.19em] no-text-box:leading-[0.86]"
            role="img"
            aria-label="Min Chun Fu"
          >
            <span aria-hidden="true" className="flex justify-between">
              <span className="[text-box:trim-both_cap_alphabetic]">M</span>
              <span className="-mr-[0.024em] [text-box:trim-both_cap_alphabetic]">C</span>
            </span>
            <span aria-hidden="true" className="flex justify-between">
              <span className="[text-box:trim-both_cap_alphabetic]">F</span>
              <span className="[text-box:trim-both_cap_alphabetic]">U</span>
            </span>
          </span>
        </div>
      </div>

      {opened && page && !page.live ? (
        <Reader
          key={page.id}
          page={page}
          closing={opened.closing}
          card={() => card(opened.index)}
          onBack={goBack}
          onClosed={() => {
            isOpen.current = false;
            document.documentElement.style.overflow = "";
            returnTo.current = opened.index;
            setOpened(undefined);
          }}
        />
      ) : null}
    </div>
  );
}

function Reader(props: {
  page: Page;
  closing: boolean;
  card: () => DOMRect | undefined;
  onBack: () => void;
  onClosed: () => void;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);

  const cardTransform = () => {
    const rect = props.card();
    const width = sheet.current?.offsetWidth ?? 0;
    if (!rect || width === 0) return "none";

    return `translate(${rect.left}px, ${rect.top}px) scale(${rect.width / width})`;
  };

  const requestClose = () => {
    if (closing.current) return;
    closing.current = true;
    props.onBack();
  };

  const shrinkToCard = () => {
    const element = sheet.current;
    if (!element || element.dataset.shrinking) return;

    closing.current = true;
    element.dataset.shrinking = "";
    const from = getComputedStyle(element).transform;
    const to = cardTransform();
    element.style.transform = "";
    element.style.borderRadius = "";

    const animation = element.animate(
      [
        { transform: from, opacity: 1 },
        { transform: to, opacity: 1, offset: 0.8 },
        { transform: to, opacity: 0 },
      ],
      { duration: reducedMotion() ? 0 : 520, easing: EASE, fill: "forwards" },
    );

    animation.onfinish = props.onClosed;
  };

  const grow = useEffectEvent(() => {
    back.current?.focus({ preventScroll: true });
    const element = sheet.current;
    if (!element || reducedMotion()) return;

    element.animate([{ transform: cardTransform() }, { transform: "none" }], {
      duration: 560,
      easing: EASE,
    });
  });

  const shrink = useEffectEvent(shrinkToCard);

  const leave = useEffectEvent(requestClose);

  useLayoutEffect(() => grow(), []);

  useEffect(() => {
    if (props.closing) shrink();
  }, [props.closing]);

  useEffect(() => {
    const element = sheet.current;
    const list = scroller.current;
    if (!element || !list) return;

    const pull = {
      amount: 0,
      edge: 0,
      armed: false,
      last: -Infinity,
      timer: 0,
      startY: 0,
    };

    const show = (amount: number, limit: number) => {
      const progress = Math.min(1, amount / limit);
      const scale = 1 - 0.14 * progress;
      const x = ((1 - scale) * element.offsetWidth) / 2;
      const y = ((1 - scale) * element.offsetHeight) / 2;
      element.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      element.style.borderRadius = `${progress * 28}px`;
    };

    const settle = () => {
      if (pull.amount === 0 || closing.current) return;
      const from = element.style.transform;
      pull.amount = 0;
      element.style.transform = "";
      element.style.borderRadius = "";
      element.animate([{ transform: from }, { transform: "none" }], {
        duration: reducedMotion() ? 0 : 320,
        easing: EASE,
      });
    };

    const edgeFor = (direction: number) => {
      const top = list.scrollTop <= 0;
      const bottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 1;
      if (direction < 0 && top) return -1;
      if (direction > 0 && bottom) return 1;

      return 0;
    };

    const onWheel = (event: WheelEvent) => {
      if (closing.current) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      const fresh = event.timeStamp - pull.last > REST;
      pull.last = event.timeStamp;

      if (fresh) {
        pull.edge = edgeFor(delta);
        pull.armed = pull.edge !== 0;
      }

      if (!pull.armed) return;
      const outward = Math.sign(delta) === pull.edge;
      pull.amount = Math.max(0, pull.amount + (outward ? 1 : -1) * Math.abs(delta));

      if (pull.amount === 0) {
        pull.armed = false;
        element.style.transform = "";
        element.style.borderRadius = "";

        return;
      }

      event.preventDefault();
      show(pull.amount, PULL);

      if (pull.amount >= PULL) {
        leave();

        return;
      }

      window.clearTimeout(pull.timer);
      pull.timer = window.setTimeout(settle, REST);
    };

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pull.startY = touch.clientY;
      pull.amount = 0;
      const top = list.scrollTop <= 0;
      const bottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 1;
      pull.edge = top && bottom ? 2 : top ? -1 : bottom ? 1 : 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || pull.edge === 0 || closing.current) return;
      const moved = touch.clientY - pull.startY;
      const down = pull.edge !== 1 && moved > 0 ? moved : 0;
      const up = pull.edge !== -1 && moved < 0 ? -moved : 0;
      pull.amount = Math.max(down, up);

      if (pull.amount === 0) return;
      event.preventDefault();
      show(pull.amount, TOUCH_PULL);
    };

    const onTouchEnd = () => {
      if (pull.amount >= TOUCH_PULL) {
        leave();

        return;
      }

      settle();
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };

    list.addEventListener("wheel", onWheel, { passive: false });
    list.addEventListener("touchstart", onTouchStart, { passive: true });
    list.addEventListener("touchmove", onTouchMove, { passive: false });
    list.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(pull.timer);
      list.removeEventListener("wheel", onWheel);
      list.removeEventListener("touchstart", onTouchStart);
      list.removeEventListener("touchmove", onTouchMove);
      list.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div
      ref={sheet}
      className="fixed inset-0 z-10 origin-top-left overflow-hidden bg-journey-paper"
      role="dialog"
      aria-modal="true"
      aria-label={props.page.title}
    >
      <div ref={scroller} className="absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="@container-size relative h-svh overflow-hidden">{props.page.face}</div>
        {"sections" in props.page ? props.page.sections : null}
      </div>
      <nav
        className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-journey-night/84 p-1 text-[13px] text-journey-ink backdrop-blur-md"
        aria-label="Page"
      >
        <button ref={back} type="button" className={navButton} onClick={requestClose}>
          Back
        </button>
        <a className={navButton} data-primary="" href={props.page.href}>
          Open
        </a>
      </nav>
    </div>
  );
}

const pageTarget =
  "absolute inset-0 cursor-zoom-in focus-visible:outline-[length:calc(2px/var(--zoom))] focus-visible:outline-offset-[calc(4px/var(--zoom))] focus-visible:outline-journey-ink";

const navButton =
  "inline-flex h-8 flex-none cursor-pointer items-center rounded-full px-3.5 transition-[background-color,scale] duration-[150ms,120ms] ease-[ease-out] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-ink active:scale-97 data-primary:bg-journey-ink data-primary:font-medium data-primary:text-journey-night hover:not-data-primary:bg-[oklch(100%_0_0deg/0.1)] hover:data-primary:bg-[oklch(92%_0.02_264deg)]";

function paint(
  camera: Camera,
  view: Viewport,
  stage: {
    root: HTMLElement;
    world: HTMLElement;
    wall: HTMLElement | null;
    sunk: MotionValue<number>;
  },
) {
  stage.world.style.transform = cameraTransform(camera, view);
  stage.world.style.setProperty("--zoom", String(camera.zoom));
  stage.root.toggleAttribute("data-intro", camera.zoom > 0.995);
  stage.wall?.style.setProperty("scale", String(Math.min(1, Math.max(SHRUNK, camera.zoom))));
  stage.sunk.set(sinking(camera, view));
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pageKey(page: Page) {
  return page.id.split("/").filter(Boolean).at(-1) ?? "page";
}
