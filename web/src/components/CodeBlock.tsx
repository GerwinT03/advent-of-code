"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Highlight, themes, Prism, type Language } from "prism-react-renderer";
import Prismjs from "prismjs";
import "prismjs/components/prism-csharp";

// Register C# language with prism-react-renderer's Prism instance
if (typeof Prismjs.languages.csharp !== "undefined") {
  Prism.languages.csharp = Prismjs.languages.csharp;
}

type ExtendedLanguage = Language | "csharp";

interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: ExtendedLanguage;
}

export function CodeBlock({ code, filename, language = "typescript" }: CodeBlockProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <div className="overflow-hidden rounded-md border border-line bg-aoc-darker">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-2">
        <span className="truncate text-xs text-muted">{filename ?? language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-white"
        >
          {status === "copied" ? (
            <Check className="h-3 w-3 text-aoc-green" aria-hidden="true" />
          ) : (
            <Copy className="h-3 w-3" aria-hidden="true" />
          )}
          <span aria-live="polite">
            {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
          </span>
        </button>
      </div>
      <Highlight theme={themes.nightOwl} code={code.trim()} language={language as Language}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <div className="flex">
            <div
              className="shrink-0 select-none border-r border-line px-3 py-4 text-right text-faint"
              aria-hidden="true"
            >
              {tokens.map((_, i) => (
                <div key={i} className="text-xs leading-6">
                  {i + 1}
                </div>
              ))}
            </div>
            <pre className="flex-1 overflow-x-auto p-4">
              <code className="text-sm leading-6">
                {tokens.map((line, i) => (
                  <div key={i} {...getLineProps({ line })}>
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </div>
                ))}
              </code>
            </pre>
          </div>
        )}
      </Highlight>
    </div>
  );
}
