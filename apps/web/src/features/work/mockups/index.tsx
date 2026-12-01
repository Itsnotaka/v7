import type { FC } from "react";

import type { MockupId } from "~/content/work";

import { AiPolicyEditor, Onboarding, TrustAccess } from "./comp-ai";
import { Investigation, Monitoring } from "./firetiger";
import { FlowWriting } from "./flow";
import { HonkHomeComposer, HonkSessionWorkbench } from "./honk";
import { NyteSession } from "./nyte";
import { OpenParadigm } from "./open-paradigm";
import { OpenpokeChat, OpenpokeConnections, OpenpokeHome } from "./openpoke";
import { PartykitDemo } from "./partykit";

const mockupRegistry = {
  "trust-access": TrustAccess,
  onboarding: Onboarding,
  "ai-policy-editor": AiPolicyEditor,
  investigation: Investigation,
  monitoring: Monitoring,
  "flow-writing": FlowWriting,
  "open-paradigm": OpenParadigm,
  "honk-session-workbench": HonkSessionWorkbench,
  "honk-home-composer": HonkHomeComposer,
  "openpoke-home": OpenpokeHome,
  "openpoke-chat": OpenpokeChat,
  "openpoke-connections": OpenpokeConnections,
  "partykit-demo": PartykitDemo,
  "nyte-session": NyteSession,
} satisfies Record<MockupId, FC>;

export function getMockup(id: MockupId) {
  const Comp = mockupRegistry[id];
  return Comp ? <Comp /> : null;
}

const mockupsByName = new Map<string, FC>(Object.entries(mockupRegistry));

export function getMockupByName(name: string) {
  const Comp = mockupsByName.get(name);
  return Comp ? <Comp /> : null;
}
