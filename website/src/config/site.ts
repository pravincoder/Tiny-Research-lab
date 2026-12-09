import { REPO_CONFIG } from "./repo";

export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: "Tiny Research Lab",
  shortName: "Tiny Lab",
  tagline: "Build. Experiment. Understand. Share.",
  description:
    "An open community exploring language models through hands-on implementation, research experiments, technical explanations, and shared learning.",
  coreStatement:
    "Understand language models by building, measuring, and sharing small-scale experiments.",
  githubUrl: REPO_CONFIG.url,
  huggingFaceUrl: null as string | null,
  navItems: [
    { label: "Research", href: "/research/" },
    { label: "Experiments", href: "/experiments/" },
    { label: "Learn", href: "/learn/" },
    { label: "Codebase", href: "/codebase/" },
    { label: "Community", href: "/community/" },
    { label: "Roadmap", href: "/roadmap/" },
    { label: "About", href: "/about/" },
  ] satisfies NavItem[],
  footerColumns: [
    {
      title: "Research & Code",
      links: [
        { label: "Research", href: "/research/" },
        { label: "Experiments", href: "/experiments/" },
        { label: "Codebase", href: "/codebase/" },
        { label: "Benchmarks", href: "/benchmarks/" },
        { label: "Models", href: "/models/" },
      ],
    },
    {
      title: "Learning & Lab",
      links: [
        { label: "Learn", href: "/learn/" },
        { label: "Roadmap", href: "/roadmap/" },
        { label: "Community", href: "/community/" },
        { label: "About", href: "/about/" },
      ],
    },
  ],
} as const;
