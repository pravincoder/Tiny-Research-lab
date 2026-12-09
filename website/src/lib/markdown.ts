import fs from "node:fs";
import path from "node:path";

export interface ResearchFrontmatter {
  title: string;
  slug: string;
  status: "Completed" | "In Progress" | "Experimental" | "Planned";
  note: string;
  summary: string;
  sources: string[];
  configs: string[];
  tests: string[];
  notebooks: string[];
}

export type MarkdownBlock =
  | { type: "heading"; level: 2 | 3; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "blockquote"; text: string }
  | { type: "code"; language: string; code: string };

export interface ParsedResearchDoc {
  frontmatter: ResearchFrontmatter;
  blocks: MarkdownBlock[];
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw };
  }

  const yamlBlock = match[1];
  const body = match[2];
  const data: Record<string, string | string[]> = {};
  let currentListKey: string | null = null;

  for (const line of yamlBlock.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (trimmed.startsWith("- ") && currentListKey) {
      const val = trimmed.slice(2).trim().replace(/^["']|["']$/g, "");
      const arr = data[currentListKey];
      if (Array.isArray(arr)) {
        arr.push(val);
      }
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const rawValue = kvMatch[2].trim();
      if (!rawValue) {
        data[key] = [];
        currentListKey = key;
      } else {
        currentListKey = null;
        if (rawValue === "[]") {
          data[key] = [];
        } else {
          data[key] = rawValue.replace(/^["']|["']$/g, "");
        }
      }
    }
  }

  return { data, body };
}

export function parseMarkdownBlocks(body: string): MarkdownBlock[] {
  const lines = body.split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      blocks.push({
        type: "code",
        language,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // Headings (## and ###)
    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      blocks.push({ type: "heading", level: 3, text, id: slugifyHeading(text) });
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      blocks.push({ type: "heading", level: 2, text, id: slugifyHeading(text) });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({ type: "blockquote", text: quoteLines.join(" ") });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: true, items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("> ") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }

  return blocks;
}

const RESEARCH_DIR = path.resolve(process.cwd(), "src/content/research");
const LEARN_DIR = path.resolve(process.cwd(), "src/content/learn");

function loadDocFromDir(dir: string, slug: string): ParsedResearchDoc | null {
  const filePath = path.join(dir, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, body } = parseFrontmatter(raw);
  const asArray = (val: string | string[] | undefined): string[] =>
    Array.isArray(val) ? val : val ? [val] : [];

  const statusVal = String(data.status ?? "Planned");
  const validStatuses = ["Completed", "In Progress", "Experimental", "Planned"];
  const status = (
    validStatuses.includes(statusVal) ? statusVal : "Planned"
  ) as ResearchFrontmatter["status"];

  return {
    frontmatter: {
      title: String(data.title ?? slug),
      slug: String(data.slug ?? slug),
      status,
      note: String(data.note ?? ""),
      summary: String(data.summary ?? ""),
      sources: asArray(data.sources),
      configs: asArray(data.configs),
      tests: asArray(data.tests),
      notebooks: asArray(data.notebooks),
    },
    blocks: parseMarkdownBlocks(body),
  };
}

export function getResearchSlugs(): string[] {
  if (!fs.existsSync(RESEARCH_DIR)) return [];
  return fs
    .readdirSync(RESEARCH_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .sort();
}

export function getResearchDoc(slug: string): ParsedResearchDoc | null {
  return loadDocFromDir(RESEARCH_DIR, slug);
}

export function getLearnDoc(slug: string): ParsedResearchDoc | null {
  return loadDocFromDir(LEARN_DIR, slug);
}
