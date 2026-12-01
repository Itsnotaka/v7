/** Nyte, Daniel's main project. Copy follows the README at github.com/interfaces-lab/nyte. */
export const nyte = {
  name: "Nyte",
  url: "https://nyte.sh",
  repo: "https://github.com/interfaces-lab/nyte",
  tagline: "Coding agents that keep working after you close the window",
  description:
    "Nyte runs coding agents in a host on your machine, so a chat keeps going when no window is open. The desktop app, the terminal client and the iOS app all attach to that host: start a chat in one and it's already in the others.",
  install: "curl -fsSL https://nyte.sh/install | sh",
  license: "MIT",
} as const;
