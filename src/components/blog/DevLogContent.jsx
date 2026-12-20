import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "../../utils/clipboard";

export function renderInlineCode(text) {
  const parts = String(text || "").split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code
        key={idx}
        className="font-mono-code rounded border border-white/10 bg-white/[0.06] px-1.5 py-0.5 text-[0.88em] text-[#E8470A]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  );
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code, "Code");
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="overflow-hidden border border-white/15 bg-[#070707]">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3.5 py-2">
        <span className="font-mono-code text-[10px] tracking-[0.2em] text-[#E8470A] uppercase">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${language || "code"} snippet`}
          className="font-mono-code inline-flex items-center gap-1 text-[10px] tracking-wider text-[#EAE4D5]/75 uppercase transition hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="font-mono-code overflow-x-auto p-4 text-xs leading-relaxed text-[#EAE4D5]/90 sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function DevLogContent({ sections = [] }) {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-[#EAE4D5]/80 sm:text-base">
      {sections.map((block, idx) => {
        const trimmed = String(block || "").trim();
        if (!trimmed) return null;

        // Fenced code block: ```lang\n...\n```
        const fenceMatch = trimmed.match(
          /^```([a-zA-Z0-9_-]*)\n([\s\S]*?)```$/
        );
        if (fenceMatch) {
          return (
            <CodeBlock
              key={idx}
              language={fenceMatch[1]}
              code={fenceMatch[2].replace(/\n$/, "")}
            />
          );
        }

        // Bullet list block if every non-empty line starts with "- " or "* "
        const lines = trimmed.split("\n").map((l) => l.trim());
        if (lines.length > 1 && lines.every((l) => /^[-*]\s+/.test(l))) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-5">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {renderInlineCode(line.replace(/^[-*]\s+/, ""))}
                </li>
              ))}
            </ul>
          );
        }

        return <p key={idx}>{renderInlineCode(trimmed)}</p>;
      })}
    </div>
  );
}
