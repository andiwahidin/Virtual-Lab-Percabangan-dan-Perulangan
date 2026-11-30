import { ArrowRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Language } from '../types/lab';

interface CodeViewerProps {
  lines: string[];
  activeLine: number;
  language: Language;
  conditionBadge?: {
    expr: string;
    result: boolean | null | undefined;
  };
  title?: string;
}

const KEYWORDS: Record<Language, Set<string>> = {
  c: new Set([
    'int',
    'char',
    'float',
    'double',
    'void',
    'if',
    'else',
    'switch',
    'case',
    'default',
    'break',
    'continue',
    'for',
    'while',
    'do',
    'return',
    'const',
  ]),
  cpp: new Set([
    'int',
    'char',
    'float',
    'double',
    'bool',
    'string',
    'void',
    'if',
    'else',
    'switch',
    'case',
    'default',
    'break',
    'continue',
    'for',
    'while',
    'do',
    'return',
    'using',
    'namespace',
    'std',
    'cout',
    'endl',
    'true',
    'false',
  ]),
  python: new Set([
    'if',
    'elif',
    'else',
    'match',
    'case',
    'for',
    'in',
    'range',
    'while',
    'break',
    'continue',
    'and',
    'or',
    'not',
    'True',
    'False',
    'print',
  ]),
};

function renderHighlightedLine(line: string, lang: Language) {
  const trimmed = line.trim();
  if (
    (lang === 'python' && trimmed.startsWith('#')) ||
    (lang !== 'python' && trimmed.startsWith('//'))
  ) {
    return <span className="text-sky-300/55 italic">{line}</span>;
  }
  if (lang !== 'python' && trimmed.startsWith('#include')) {
    return <span className="text-cyan-300 font-medium">{line}</span>;
  }

  const tokenRegex =
    /(f?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|#.*$|\b[a-zA-Z_]\w*\b|\b\d+(?:\.\d+)?\b)/g;
  const parts: Array<{ text: string; start: number }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), start: lastIndex });
    }
    parts.push({ text: match[0], start: match.index });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), start: lastIndex });
  }

  const kw = KEYWORDS[lang];
  return parts.map((p, idx) => {
    const t = p.text;
    if (
      (lang !== 'python' && t.startsWith('//')) ||
      (lang === 'python' && t.startsWith('#'))
    ) {
      return (
        <span key={idx} className="text-sky-300/55 italic">
          {t}
        </span>
      );
    }
    if (/^f?["']/.test(t)) {
      return (
        <span key={idx} className="text-emerald-300">
          {t}
        </span>
      );
    }
    if (/^\d/.test(t)) {
      return (
        <span key={idx} className="text-yellow-300 font-medium">
          {t}
        </span>
      );
    }
    if (kw.has(t)) {
      return (
        <span key={idx} className="text-sky-300 font-semibold">
          {t}
        </span>
      );
    }
    return <span key={idx}>{t}</span>;
  });
}

export function CodeViewer({
  lines,
  activeLine,
  language,
  conditionBadge,
  title,
}: CodeViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const langLabel =
    language === 'c'
      ? 'C (ISO C99)'
      : language === 'cpp'
      ? 'C++ (ISO C++17)'
      : 'Python 3.10+';

  return (
    <div className="bg-[#051626] border border-sky-400/30 rounded-xl overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 border-b border-sky-400/20 bg-[#08223a] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-sky-200/80 min-w-0">
          <span className="font-semibold text-white truncate">
            {title ?? 'Kode Sumber'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono whitespace-nowrap">{langLabel}</span>
          {activeLine > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-yellow-400 font-semibold whitespace-nowrap">
                Baris {activeLine}
              </span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-sky-200 hover:text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto py-3 font-mono text-[13px] leading-6">
        {lines.map((line, index) => {
          const lineNum = index + 1;
          const isActive = lineNum === activeLine;
          return (
            <div
              key={lineNum}
              className={`px-3 flex items-start gap-3 transition-colors duration-150 ${
                isActive
                  ? 'bg-yellow-400/18 text-white'
                  : 'text-slate-100/90 hover:bg-white/[0.03]'
              }`}
            >
              <span className="w-9 shrink-0 flex items-center justify-end gap-1 select-none text-xs tabular-nums pt-0.5">
                {isActive && (
                  <ArrowRight
                    className="w-3.5 h-3.5 text-yellow-400 shrink-0"
                    aria-label="Baris aktif"
                  />
                )}
                <span
                  className={
                    isActive
                      ? 'text-yellow-400 font-bold'
                      : 'text-sky-300/40'
                  }
                >
                  {lineNum}
                </span>
              </span>
              <pre className="whitespace-pre flex-1 min-w-0">
                {line === '' ? ' ' : renderHighlightedLine(line, language)}
              </pre>
            </div>
          );
        })}
      </div>

      {conditionBadge && (
        <div
          className={`px-4 py-2.5 border-t text-xs flex flex-wrap items-center justify-between gap-2 ${
            conditionBadge.result === true
              ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
              : conditionBadge.result === false
              ? 'bg-rose-500/15 border-rose-400/35 text-rose-200'
              : 'bg-yellow-400/15 border-yellow-400/35 text-yellow-200'
          }`}
        >
          <span className="font-mono font-medium">
            Evaluasi: {conditionBadge.expr}
          </span>
          <span className="font-semibold">
            {conditionBadge.result === true
              ? '✓ BENAR (True)'
              : conditionBadge.result === false
              ? '✕ SALAH (False)'
              : 'Memeriksa...'}
          </span>
        </div>
      )}
    </div>
  );
}
