import React, { ReactNode } from "react";
import katex from "katex";

interface MathTextProps {
  content: string;
  className?: string;
}

/** Math as KaTeX HTML, or null when it cannot be drawn. */
function toHtml(math: string, displayMode: boolean): string | null {
  try {
    return katex.renderToString(math, { displayMode, throwOnError: false });
  } catch {
    return null;
  }
}

/** One line of text: $inline math$ and **bold**, in any mix. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+?\*\*|\$[^$\n]+?\$)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-bold text-slate-900">{inline(part.slice(2, -2))}</strong>;
    }
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) {
      const math = part.slice(1, -1).trim();
      const html = toHtml(math, false);
      return html
        ? <span key={i} className="inline-block px-0.5" dangerouslySetInnerHTML={{ __html: html }} />
        : <span key={i} className="font-mono text-xs">{math}</span>;
    }
    return part;
  });
}

/** Lesson and tutor text with $math$, $$display math$$, **bold** and "• " or "- " bullets. A bullet keeps its math on the same line. */
export function MathText({ content, className = "" }: MathTextProps) {
  if (!content) return null;

  const parts = content.split(/(\$\$[\s\S]+?\$\$)/g);
  const isBlock = (p?: string) => !!p && p.length > 4 && p.startsWith("$$") && p.endsWith("$$");

  return (
    <div className={`leading-relaxed text-slate-700 ${className}`}>
      {parts.map((part, idx) => {
        if (isBlock(part)) {
          const math = part.slice(2, -2).trim();
          const html = toHtml(math, true);
          return html
            ? <div key={idx} className="my-3 overflow-x-auto py-1" dangerouslySetInnerHTML={{ __html: html }} />
            : <div key={idx} className="my-2 font-mono text-sm text-slate-700">{math}</div>;
        }

        // Display math has its own space above and below, so the empty lines next to it are left out.
        let text = part;
        if (isBlock(parts[idx - 1])) text = text.replace(/^\s*\n/, "");
        if (isBlock(parts[idx + 1])) text = text.replace(/\n\s*$/, "");
        const lines = text.split("\n");
        return (
          <React.Fragment key={idx}>
            {lines.map((line, i) => {
              if (/^\s*[•-]\s/.test(line)) {
                return (
                  <div key={i} className="flex items-start gap-2 my-1 pl-1">
                    <span className="text-blue-500 font-bold leading-relaxed select-none">•</span>
                    <span className="flex-1 min-w-0">{inline(line.trim().replace(/^[•-]\s*/, ""))}</span>
                  </div>
                );
              }
              return (
                <React.Fragment key={i}>
                  {inline(line)}
                  {i < lines.length - 1 && <br />}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
}
