"use client";

import { Button } from "@nyte-ai/ui/button";
import { Icon } from "@nyte-ai/ui/icon";
import { useState } from "react";

import { cn } from "~/lib/cn";

import { BG_ELEVATED, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY } from "./nyte-ui";

export function Composer(props: { onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const empty = text.trim() === "";

  const send = () => {
    if (empty) return;
    props.onSend(text.trim());
    setText("");
  };

  return (
    <div className="flex flex-col gap-1">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className={cn(
          "flex items-end gap-1.5 rounded-[14px] p-[5px] shadow-[0_0_0_1px_var(--nyte-border-secondary-translucent),var(--nyte-shadow-sm)] transition-shadow duration-100 focus-within:shadow-[0_0_0_1px_var(--nyte-border-primary-translucent),var(--nyte-shadow-sm)] motion-reduce:transition-none",
          BG_ELEVATED,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-[22px] shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--nyte-border-secondary-translucent)]",
            TEXT_SECONDARY,
          )}
        >
          <Icon name="plus" size={12} />
        </span>
        <textarea
          value={text}
          rows={1}
          aria-label="Message"
          placeholder="Add a follow-up"
          enterKeyHint="send"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          className={cn(
            "field-sizing-content max-h-[51px] min-h-[22px] min-w-0 flex-1 resize-none bg-transparent py-[2.5px] leading-[17px] outline-none placeholder:text-(--nyte-content-tertiary)",
            TEXT_PRIMARY,
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "hidden h-[22px] shrink-0 items-center gap-0.5 px-1 @[360px]:flex",
            TEXT_SECONDARY,
          )}
        >
          Opus 4.5
          <Icon name="chevron-down" size={10} />
        </span>
        <Button
          type="submit"
          size="xs"
          iconOnly
          pill
          variant="solid"
          tone="primary"
          icon="arrow-up"
          aria-label="Send"
          disabled={empty}
          disabledReason="Type a message to send"
          className="size-[22px] shrink-0"
        />
      </form>
      <div
        aria-hidden="true"
        className={cn("hidden items-center gap-3 px-1.5 text-[11px] @[360px]:flex", TEXT_TERTIARY)}
      >
        <span className="flex items-center gap-1">
          <Icon name="git-branch" size={11} />
          main
        </span>
        <span className="flex items-center gap-1">
          <Icon name="laptop" size={11} />
          This Mac
        </span>
      </div>
    </div>
  );
}
