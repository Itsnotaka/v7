export type MockupId =
  | "trust-access"
  | "onboarding"
  | "ai-policy-editor"
  | "investigation"
  | "monitoring"
  | "flow-writing"
  | "open-paradigm"
  | "honk-session-workbench"
  | "honk-home-composer"
  | "openpoke-home"
  | "openpoke-chat"
  | "openpoke-connections"
  | "partykit-demo"
  | "nyte-session";

type WorkKind = "Work" | "Side Project";

type WorkPreview =
  | {
      kind: "image";
      src: string;
      alt?: string;
      aspect?: number;
    }
  | {
      kind: "video";
      src: string;
      aspect?: number;
    }
  | {
      kind: "mockup";
      mockup: MockupId;
      aspect?: number;
    };

export interface WorkItem {
  slug: string;
  kind: WorkKind;
  owner: string;
  title: string;
  image?: string;
  preview?: WorkPreview;
}

const workItems: WorkItem[] = [
  {
    slug: "comp-ai",
    kind: "Work",
    owner: "Comp AI",
    title: "Comp AI",
    image: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwRXkZR8KlN5dmtQeHvYup4acDA86UbCxMBXrk",
  },
  {
    slug: "firetiger",
    kind: "Work",
    owner: "Firetiger",
    title: "Firetiger",
    image: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwPqSK5HD5A7SIaJfyXjozVE1TUvLQrxMBe0gY",
  },
  {
    slug: "partykit",
    kind: "Work",
    owner: "PartyKit (Acquired by Cloudflare)",
    title: "PartyKit",
    image: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwZrff2Fhf6QMwxWIC2TO8ryuHY4DtoSPUj3El",
  },
  {
    slug: "interface-projects",
    kind: "Side Project",
    owner: "Personal",
    title: "Interface projects",
    image: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwFiVgavP4hHdNezftZq6ICgxiEAyS8Qor3J1D",
  },
  {
    slug: "openpoke",
    kind: "Side Project",
    owner: "Personal",
    title: "OpenPoke",
    image: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMweadwJRkD6W8J0wGYe9ovIcVXgZLs7djf4xpM",
    preview: {
      kind: "video",
      src: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMweadwJRkD6W8J0wGYe9ovIcVXgZLs7djf4xpM",
      aspect: 1058 / 720,
    },
  },
  {
    slug: "open-paradigm",
    kind: "Side Project",
    owner: "Personal",
    title: "Open Paradigm",
    image: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwUXrES39zl04DOiSP5VAsKh8JNa6YIyXZbrF3",
    preview: {
      kind: "video",
      src: "https://om32oh4l85.ufs.sh/f/ZSTWlVhf6QMwUXrES39zl04DOiSP5VAsKh8JNa6YIyXZbrF3",
      aspect: 1056 / 720,
    },
  },
  {
    slug: "honk",
    kind: "Side Project",
    owner: "Interfaces Lab",
    title: "Honk",
    preview: {
      kind: "mockup",
      mockup: "honk-session-workbench",
      aspect: 16 / 10,
    },
  },
];

export function getWorkItems() {
  return workItems;
}

export function getWorkItem(slug: string) {
  return workItems.find((item) => item.slug === slug);
}
