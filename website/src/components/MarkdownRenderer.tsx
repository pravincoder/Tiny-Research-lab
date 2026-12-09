import type { ReactNode } from "react";
import type { MarkdownBlock } from "@/lib/markdown";
import { Callout } from "./Callout";
import { CodeBlock } from "./CodeBlock";

function renderInlineMarkdown(text: string): ReactNode[] {
  // Tokenize inline **bold**, `code`, and [label](href)
  const parts: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-navy">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-surface px-1.5 py-0.5 font-mono text-[12px] text-navy border border-border-subtle"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet underline underline-offset-4 hover:text-navy"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

interface MarkdownRendererProps {
  blocks: MarkdownBlock[];
}

export function MarkdownRenderer({ blocks }: MarkdownRendererProps) {
  return (
    <div className="space-y-5">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2
                  key={`${block.id}-${idx}`}
                  id={block.id}
                  className="pt-4 font-heading text-2xl font-semibold tracking-tight text-navy border-t border-border-subtle first:border-t-0 first:pt-0"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <h3
                key={`${block.id}-${idx}`}
                id={block.id}
                className="pt-2 font-heading text-lg font-semibold text-navy"
              >
                {block.text}
              </h3>
            );

          case "paragraph":
            return (
              <p
                key={`p-${idx}`}
                className="text-sm leading-relaxed text-ink-secondary sm:text-base"
              >
                {renderInlineMarkdown(block.text)}
              </p>
            );

          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={`l-${idx}`}
                className={`space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary sm:text-base ${
                  block.ordered ? "list-decimal" : "list-disc"
                }`}
              >
                {block.items.map((item, itemIdx) => (
                  <li key={`li-${itemIdx}`}>{renderInlineMarkdown(item)}</li>
                ))}
              </ListTag>
            );
          }

          case "blockquote":
            return (
              <Callout
                key={`bq-${idx}`}
                variant={
                  block.text.toLowerCase().includes("limitation")
                    ? "limitation"
                    : "note"
                }
              >
                {renderInlineMarkdown(block.text)}
              </Callout>
            );

          case "code":
            return (
              <CodeBlock
                key={`code-${idx}`}
                language={block.language}
                code={block.code}
              />
            );
        }
      })}
    </div>
  );
}
