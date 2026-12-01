const site = "https://www.nameisdaniel.com";

export const resume = {
  title: "Interaction Designer",
  site,
  email: "daniel.fu@nyu.edu",
  phone: "+1 929 513 2767",
  linkedIn: "https://www.linkedin.com/in/nameisdaniel/",
  experience: [
    {
      organization: "Comp AI",
      role: "Founding Engineer",
      time: "Nov 2025–Jan 2026",
      href: `${site}/experiences/comp-ai`,
      summary:
        "Designed and built AI-assisted compliance workflows for policy editing, trust access, and onboarding, including a policy editor that pairs rich editing with agent chat and visual diff review.",
    },
    {
      organization: "Firetiger",
      role: "System Engineer",
      time: "May 2025–Sep 2025",
      note: "Acquired by Cursor",
      href: `${site}/experiences/firetiger`,
      summary:
        "Designed the primary interface for following autonomous agents through production incidents. Defined execution traces—research, queries, tool use, outcomes—so engineers can see how an agent reached a resolution.",
    },
    {
      organization: "PartyKit",
      role: "Community Engineer",
      time: "Aug 2023–Nov 2024",
      note: "Acquired by Cloudflare",
      href: `${site}/experiences/partykit`,
      summary:
        "Built real-time multiplayer demos and documented reusable interaction patterns for developers. Created Flow’s collaboration integration with live cursors and synced editing, later a PartyKit case study.",
    },
  ],
  projects: [
    {
      organization: "Nyte",
      role: "Creator",
      time: "Aug 2026–Present",
      href: "https://nyte.sh",
      summary:
        "A durable agent workspace. One server per machine owns every chat, so work survives closed windows and crashes and stays in one order across desktop, terminal, and phone, with files, git, and language servers shared between you and the agent.",
    },
    {
      organization: "Interface projects",
      time: "Jan 2019–Present",
      summary: `AI-native interfaces built as working products: [OpenPoke](${site}/experiences/openpoke) for multi-agent email, [Honk](${site}/experiences/honk) for steering coding agents, [Open Paradigm](${site}/experiences/open-paradigm) for AI spreadsheets, and [Flow](${site}/experiences/interface-projects) for collaborative writing.`,
    },
  ],
  education: {
    institution: "New York University",
    degree: "M.S. Computer Engineering · Human-Computer Interaction",
    time: "Graduating 2027",
  },
};
