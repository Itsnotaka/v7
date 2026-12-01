"use client";

import type { SubmitEvent, KeyboardEvent } from "react";

import { Button } from "@nyte-ai/ui/button";
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireItem,
  QuestionnaireTitle,
} from "@nyte-ai/ui/questionnaire";
import { useId, useState } from "react";

import { cn } from "~/lib/cn";

import type { Choice } from "./nyte-script";

import { CHOICES, QUESTION } from "./nyte-script";
import { BG_ELEVATED, ENTER, TEXT_SECONDARY, TEXT_TERTIARY } from "./nyte-ui";

const FIELD = "push-wait";

export function QuestionTray(props: { onAnswer: (choice: Choice) => void; onDismiss: () => void }) {
  const id = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const choice = CHOICES.find((item) => item.value === selected);

  const submit = () => {
    if (choice !== undefined) props.onAnswer(choice);
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[12px] shadow-[0_0_0_1px_var(--nyte-border-secondary-translucent),var(--nyte-shadow-sm)]",
        BG_ELEVATED,
        TEXT_SECONDARY,
        ENTER,
      )}
    >
      <Questionnaire
        aria-labelledby={`${id}-title`}
        item={FIELD}
        items={[
          { name: FIELD, required: false, choices: CHOICES.map((item) => ({ value: item.value })) },
        ]}
        shortcuts={collapsed ? undefined : "numbers"}
        onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
          event.preventDefault();
          submit();
        }}
        onKeyDown={(event: KeyboardEvent<HTMLFormElement>) => {
          if (event.defaultPrevented || event.repeat || event.nativeEvent.isComposing) return;

          if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key === "Enter") {
            event.preventDefault();
            submit();
          } else if (event.key === "Escape") {
            event.preventDefault();
            props.onDismiss();
          }
        }}
        className="max-h-none gap-1 pt-1.5"
      >
        <QuestionnaireItem name={FIELD} required={false} aria-labelledby={`${id}-title`}>
          <div className="flex shrink-0 items-center gap-2 pr-1.5">
            <QuestionnaireDescription render={<span />} className="min-w-0 flex-1 truncate">
              Question
              <span className={TEXT_TERTIARY}> · Asked here and on your iPhone</span>
            </QuestionnaireDescription>
            <Button
              size="2xs"
              iconOnly
              icon={collapsed ? "chevron-right" : "chevron-down"}
              aria-label={collapsed ? "Show choices" : "Hide choices"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
            />
          </div>
          <QuestionnaireTitle render={<h2 />} id={`${id}-title`}>
            {QUESTION}
          </QuestionnaireTitle>
          <QuestionnaireChoices
            hidden={collapsed}
            role="radiogroup"
            aria-labelledby={`${id}-title`}
            className="gap-1 px-1"
          >
            {CHOICES.map((item) => (
              <QuestionnaireChoice
                key={item.value}
                value={item.value}
                checked={selected === item.value}
                onChange={() => setSelected(item.value)}
                className="min-h-0 items-center px-2 py-[5px] **:data-[slot=questionnaire-choice-label]:min-w-0 **:data-[slot=questionnaire-choice-label]:flex-row **:data-[slot=questionnaire-choice-label]:items-baseline **:data-[slot=questionnaire-choice-label]:gap-1.5"
              >
                <span className="shrink-0">{item.label}</span>
                <QuestionnaireChoiceDescription className="hidden min-w-0 truncate text-[11px] @[300px]:block">
                  {item.description}
                </QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
            ))}
          </QuestionnaireChoices>
          <div className="flex shrink-0 items-center justify-between gap-2 px-1.5 pb-1.5">
            <Button size="sm" onClick={props.onDismiss}>
              Dismiss
            </Button>
            <Button
              size="sm"
              variant="solid"
              type="button"
              onClick={submit}
              disabled={choice === undefined}
              disabledReason="Pick an answer first"
              aria-keyshortcuts="Meta+Enter Control+Enter"
            >
              Submit
            </Button>
          </div>
        </QuestionnaireItem>
      </Questionnaire>
    </div>
  );
}
