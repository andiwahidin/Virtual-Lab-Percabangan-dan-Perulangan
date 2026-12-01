import {
  CodingUnitTestCase,
  CompileDiagnostic,
  CompilerEngineId,
  Language,
  RuntimeValue,
  StrictCompileResult,
  UnitTestOutcome,
} from '../types/lab';
import { runMiniInterpreter } from './miniInterpreter';
import { runPythonWithPyodide } from './pyodideRunner';

export interface StrictCompileOptions {
  /** Require int main() wrapper in C/C++ (default true in Studio Simulasi) */
  requireMain?: boolean;
  /** Require #include <stdio.h> / <iostream> headers in C/C++ (default true in Studio Simulasi) */
  requireHeaders?: boolean;
  /** Variable overrides injected for automated test cases */
  inputOverrides?: Record<string, RuntimeValue>;
  /** Skip Pyodide WASM (useful for synchronous or offline tests) */
  forceLocalPython?: boolean;
}

const C_RESERVED_WORDS = new Set([
  'if',
  'else',
  'switch',
  'case',
  'default',
  'for',
  'while',
  'do',
  'break',
  'continue',
  'return',
  'int',
  'float',
  'double',
  'char',
  'bool',
  'void',
  'const',
  'string',
  'std',
  'cout',
  'endl',
  'printf',
  'true',
  'false',
  'using',
  'namespace',
  'main',
  'abs',
]);

const PYTHON_ONLY_KEYWORDS = ['elif', 'def', 'match', 'None', 'True', 'False'];

interface CleanedLine {
  line: number;
  raw: string;
  clean: string;
}

/**
 * Strips comments while checking for unterminated block comments and
 * unterminated string/char literals with exact 1-based line numbers.
 */
function preprocessCSource(
  source: string,
  fileLabel: string
): { lines: CleanedLine[]; diagnostics: CompileDiagnostic[] } {
  const rawLines = source.split('\n');
  const diagnostics: CompileDiagnostic[] = [];
  const cleanedChars: string[] = [];

  let i = 0;
  let line = 1;
  let inBlockComment = false;
  let blockCommentStartLine = 1;
  let inLineComment = false;
  let inDouble = false;
  let inSingle = false;
  let singleContent = '';

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        cleanedChars.push(' ', ' ');
        i += 2;
        continue;
      }
      if (ch === '\n') {
        line++;
        cleanedChars.push('\n');
      } else {
        cleanedChars.push(' ');
      }
      i++;
      continue;
    }

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        line++;
        cleanedChars.push('\n');
      }
      i++;
      continue;
    }

    if (inDouble) {
      if (ch === '\\' && next !== undefined && next !== '\n') {
        cleanedChars.push(ch, next);
        i += 2;
        continue;
      }
      if (ch === '\n') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLines[line - 1] ?? '',
          message: `${fileLabel}:${line}: error: missing terminating '"' character`,
          troubleshootingTip:
            'Tanda kutip ganda (") pembuka string belum ditutup sebelum akhir baris. Tambahkan tanda " di akhir teks.',
        });
        inDouble = false;
        line++;
        cleanedChars.push('\n');
        i++;
        continue;
      }
      if (ch === '"') {
        inDouble = false;
      }
      cleanedChars.push(ch);
      i++;
      continue;
    }

    if (inSingle) {
      if (ch === '\\' && next !== undefined && next !== '\n') {
        singleContent += ch + next;
        cleanedChars.push(ch, next);
        i += 2;
        continue;
      }
      if (ch === '\n') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLines[line - 1] ?? '',
          message: `${fileLabel}:${line}: error: missing terminating "'" character`,
          troubleshootingTip:
            "Tanda kutip tunggal (') pembuka karakter belum ditutup. Pastikan karakter ditulis seperti 'A'.",
        });
        inSingle = false;
        singleContent = '';
        line++;
        cleanedChars.push('\n');
        i++;
        continue;
      }
      if (ch === "'") {
        if (singleContent.length === 0) {
          diagnostics.push({
            severity: 'error',
            line,
            codeLine: rawLines[line - 1] ?? '',
            message: `${fileLabel}:${line}: error: empty character constant`,
            troubleshootingTip:
              "Literal char '' tidak boleh kosong. Isi dengan satu karakter seperti 'A' atau gunakan string \"\".",
          });
        }
        inSingle = false;
        singleContent = '';
      } else {
        singleContent += ch;
      }
      cleanedChars.push(ch);
      i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      blockCommentStartLine = line;
      cleanedChars.push(' ', ' ');
      i += 2;
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 2;
      continue;
    }

    if (ch === '"') {
      inDouble = true;
      cleanedChars.push(ch);
      i++;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      singleContent = '';
      cleanedChars.push(ch);
      i++;
      continue;
    }

    if (ch === '\n') {
      line++;
    }
    cleanedChars.push(ch);
    i++;
  }

  if (inBlockComment) {
    diagnostics.push({
      severity: 'error',
      line: blockCommentStartLine,
      codeLine: rawLines[blockCommentStartLine - 1] ?? '',
      message: `${fileLabel}:${blockCommentStartLine}: error: unterminated comment /* ...`,
      troubleshootingTip:
        'Komentar blok yang dibuka dengan /* belum ditutup dengan */. Tambahkan */ di akhir komentar.',
    });
  }

  if (inDouble) {
    diagnostics.push({
      severity: 'error',
      line,
      codeLine: rawLines[line - 1] ?? '',
      message: `${fileLabel}:${line}: error: missing terminating '"' character`,
      troubleshootingTip:
        'Ada tanda kutip ganda (") yang tidak ditutup di akhir baris.',
    });
  }

  if (inSingle) {
    diagnostics.push({
      severity: 'error',
      line,
      codeLine: rawLines[line - 1] ?? '',
      message: `${fileLabel}:${line}: error: missing terminating "'" character`,
      troubleshootingTip:
        "Ada tanda kutip tunggal (') yang tidak ditutup di akhir baris.",
    });
  }

  const cleanedLines = cleanedChars.join('').split('\n');
  const lines: CleanedLine[] = rawLines.map((raw, idx) => ({
    line: idx + 1,
    raw,
    clean: (cleanedLines[idx] ?? '').trim(),
  }));

  return { lines, diagnostics };
}

/**
 * Strips string and char literal contents so delimiter/identifier scanning ignores text inside quotes.
 */
function maskStringLiterals(text: string): string {
  let out = '';
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inDouble) {
      if (ch === '\\' && next !== undefined) {
        out += '  ';
        i++;
        continue;
      }
      if (ch === '"') {
        inDouble = false;
        out += '"';
      } else {
        out += ' ';
      }
      continue;
    }
    if (inSingle) {
      if (ch === '\\' && next !== undefined) {
        out += '  ';
        i++;
        continue;
      }
      if (ch === "'") {
        inSingle = false;
        out += "'";
      } else {
        out += ' ';
      }
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      out += '"';
    } else if (ch === "'") {
      inSingle = true;
      out += "'";
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Checks balanced (), {}, [] across all cleaned lines.
 */
function checkBalancedDelimiters(
  lines: CleanedLine[],
  fileLabel: string
): CompileDiagnostic[] {
  const diagnostics: CompileDiagnostic[] = [];
  const stack: { ch: '(' | '{' | '['; line: number }[] = [];
  const pairs: Record<string, '(' | '{' | '['> = {
    ')': '(',
    '}': '{',
    ']': '[',
  };
  const closingFor: Record<string, string> = {
    '(': ')',
    '{': '}',
    '[': ']',
  };

  for (const item of lines) {
    if (!item.clean || item.clean.startsWith('#')) continue;
    const masked = maskStringLiterals(item.clean);
    for (let i = 0; i < masked.length; i++) {
      const ch = masked[i];
      if (ch === '(' || ch === '{' || ch === '[') {
        stack.push({ ch, line: item.line });
      } else if (ch === ')' || ch === '}' || ch === ']') {
        const expected = pairs[ch];
        if (stack.length === 0) {
          diagnostics.push({
            severity: 'error',
            line: item.line,
            codeLine: item.raw,
            message: `${fileLabel}:${item.line}: error: extraneous closing '${ch}' without matching '${expected}'`,
            troubleshootingTip: `Terdapat tanda penutup '${ch}' berlebih tanpa pembuka '${expected}'. Hapus '${ch}' yang berlebih atau periksa pasangan blok Anda.`,
          });
        } else {
          const top = stack[stack.length - 1];
          if (top.ch !== expected) {
            diagnostics.push({
              severity: 'error',
              line: item.line,
              codeLine: item.raw,
              message: `${fileLabel}:${item.line}: error: expected '${closingFor[top.ch]}' (opened at line ${top.line}) before '${ch}'`,
              troubleshootingTip: `Tanda '${top.ch}' pada baris ${top.line} seharusnya ditutup dengan '${closingFor[top.ch]}', bukan '${ch}'.`,
            });
          } else {
            stack.pop();
          }
        }
      }
    }
  }

  for (const unclosed of stack) {
    diagnostics.push({
      severity: 'error',
      line: unclosed.line,
      codeLine: lines[unclosed.line - 1]?.raw ?? '',
      message: `${fileLabel}:${unclosed.line}: error: expected '${closingFor[unclosed.ch]}' at end of input (matching '${unclosed.ch}' on line ${unclosed.line})`,
      troubleshootingTip: `Tanda pembuka '${unclosed.ch}' pada baris ${unclosed.line} belum ditutup dengan '${closingFor[unclosed.ch]}'.`,
    });
  }

  return diagnostics;
}

/**
 * Validates that a C/C++ expression is syntactically well-formed and returns all referenced identifiers.
 */
function validateCExpression(
  expr: string,
  line: number,
  rawLine: string,
  fileLabel: string,
  diagnostics: CompileDiagnostic[]
): string[] {
  const trimmed = expr.trim();
  const idents: string[] = [];

  if (!trimmed) {
    diagnostics.push({
      severity: 'error',
      line,
      codeLine: rawLine,
      message: `${fileLabel}:${line}: error: expected primary-expression (ekspresi kosong)`,
      troubleshootingTip:
        'Ekspresi nilai atau kondisi tidak boleh kosong. Lengkapi nilai, variabel, atau perbandingan yang benar.',
    });
    return idents;
  }

  // Detect invalid trailing/consecutive operators and unknown symbols
  type TokKind = 'val' | 'binop' | 'unop' | 'lparen' | 'rparen';
  const toks: { kind: TokKind; text: string }[] = [];
  let i = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const q = ch;
      i++;
      while (i < trimmed.length && trimmed[i] !== q) {
        if (trimmed[i] === '\\' && i + 1 < trimmed.length) i += 2;
        else i++;
      }
      if (i < trimmed.length) i++;
      toks.push({ kind: 'val', text: `${q}...${q}` });
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let num = '';
      let dots = 0;
      while (i < trimmed.length && /[0-9.]/.test(trimmed[i])) {
        if (trimmed[i] === '.') dots++;
        num += trimmed[i];
        i++;
      }
      if (dots > 1 || num.endsWith('.')) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: invalid numeric constant '${num}'`,
          troubleshootingTip: `Penulisan angka '${num}' tidak valid. Gunakan titik desimal maksimal satu kali (contoh: 3.14).`,
        });
      }
      toks.push({ kind: 'val', text: num });
      continue;
    }

    const two = trimmed.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) {
      toks.push({ kind: 'binop', text: two });
      i += 2;
      continue;
    }
    if (two === '//' || two === '**') {
      diagnostics.push({
        severity: 'error',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: error: invalid operator '${two}' in C/C++ expression`,
        troubleshootingTip:
          two === '**'
            ? 'Di C/C++ tidak ada operator pangkat "**". Gunakan perkalian berulang (misal x * x).'
            : 'Operator "//" adalah komentar di C/C++, bukan pembagian bulat seperti Python.',
      });
      i += 2;
      continue;
    }

    if (ch === '(') {
      toks.push({ kind: 'lparen', text: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      toks.push({ kind: 'rparen', text: ')' });
      i++;
      continue;
    }

    if (ch === '!') {
      toks.push({ kind: 'unop', text: '!' });
      i++;
      continue;
    }

    if ('+-*/%<>'.includes(ch)) {
      const prev = toks[toks.length - 1];
      if (
        (ch === '+' || ch === '-') &&
        (!prev || prev.kind === 'binop' || prev.kind === 'unop' || prev.kind === 'lparen')
      ) {
        toks.push({ kind: 'unop', text: ch });
      } else {
        toks.push({ kind: 'binop', text: ch });
      }
      i++;
      continue;
    }

    if (ch === '=') {
      toks.push({ kind: 'binop', text: '=' });
      i++;
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < trimmed.length && /[a-zA-Z0-9_]/.test(trimmed[i])) {
        id += trimmed[i];
        i++;
      }
      if (id === 'and' || id === 'or' || id === 'not') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: gunakan operator logika C/C++ ('&&', '||', '!') bukan '${id}'`,
          troubleshootingTip: `Di C/C++, operator logika ditulis '&&' (AND), '||' (OR), dan '!' (NOT), bukan kata kunci Python '${id}'.`,
        });
        toks.push({ kind: id === 'not' ? 'unop' : 'binop', text: id });
        continue;
      }
      if (id === 'True' || id === 'False') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: '${id}' was not declared in this scope (di C/C++ gunakan '${id.toLowerCase()}')`,
          troubleshootingTip: `Nilai boolean di C/C++ ditulis huruf kecil semua: '${id.toLowerCase()}', bukan '${id}'.`,
        });
      } else if (id !== 'true' && id !== 'false' && id !== 'abs') {
        idents.push(id);
      }
      toks.push({ kind: 'val', text: id });
      continue;
    }

    diagnostics.push({
      severity: 'error',
      line,
      codeLine: rawLine,
      message: `${fileLabel}:${line}: error: stray '${ch}' in program`,
      troubleshootingTip: `Karakter '${ch}' tidak valid di dalam ekspresi C/C++. Hapus atau ganti dengan operator yang benar.`,
    });
    i++;
  }

  // Structural check on token sequence
  if (toks.length === 0) {
    diagnostics.push({
      severity: 'error',
      line,
      codeLine: rawLine,
      message: `${fileLabel}:${line}: error: expected expression`,
      troubleshootingTip: 'Ekspresi kosong atau tidak lengkap.',
    });
    return idents;
  }

  for (let k = 0; k < toks.length; k++) {
    const cur = toks[k];
    const prev = toks[k - 1];
    const next = toks[k + 1];

    if (cur.kind === 'binop') {
      if (!prev || prev.kind === 'binop' || prev.kind === 'unop' || prev.kind === 'lparen') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: expected primary-expression before '${cur.text}' token`,
          troubleshootingTip: `Operator '${cur.text}' membutuhkan nilai atau variabel di sebelah kirinya.`,
        });
        break;
      }
      if (!next || next.kind === 'binop' || next.kind === 'rparen') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: expected primary-expression after '${cur.text}' token`,
          troubleshootingTip: `Operator '${cur.text}' membutuhkan nilai atau variabel di sebelah kanannya.`,
        });
        break;
      }
    }

    if (cur.kind === 'val' && prev && (prev.kind === 'val' || prev.kind === 'rparen')) {
      diagnostics.push({
        severity: 'error',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: error: expected operator or ';' before '${cur.text}'`,
        troubleshootingTip: `Ada dua nilai/variabel berurutan ('${prev.text}' dan '${cur.text}') tanpa operator di antaranya (misal +, -, *, ==, >=).`,
      });
      break;
    }
  }

  return idents;
}

function splitTopLevel(str: string, delimiter: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === delimiter && depth === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }
  if (current.trim() || parts.length > 0) parts.push(current.trim());
  return parts;
}

function splitCoutChain(payload: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    if (!inSingle && !inDouble && ch === '<' && payload[i + 1] === '<') {
      parts.push(cur.trim());
      cur = '';
      i++;
      continue;
    }
    cur += ch;
  }
  parts.push(cur.trim());
  return parts;
}

/**
 * Full strict front-end compiler validator for C and C++.
 */
function validateStrictCCpp(
  source: string,
  lang: 'c' | 'cpp',
  options: StrictCompileOptions
): CompileDiagnostic[] {
  const fileLabel = lang === 'cpp' ? 'main.cpp' : 'main.c';
  const requireMain = options.requireMain ?? true;
  const requireHeaders = options.requireHeaders ?? true;

  const { lines, diagnostics } = preprocessCSource(source, fileLabel);

  // Stop early if unterminated strings/comments corrupt token boundaries
  if (diagnostics.some((d) => d.severity === 'error')) {
    return diagnostics;
  }

  const nonEmpty = lines.filter((l) => l.clean.length > 0);
  if (nonEmpty.length === 0) {
    return [
      {
        severity: 'error',
        line: 1,
        codeLine: '',
        message: `${fileLabel}:1: error: source file is empty (belum ada kode untuk di-compile)`,
        troubleshootingTip: `Tulis program ${lang === 'cpp' ? 'C++' : 'C'} lengkap dimulai dari #include dan int main() { ... }.`,
      },
    ];
  }

  // Check balanced delimiters across entire source
  diagnostics.push(...checkBalancedDelimiters(lines, fileLabel));

  // Header & preprocessor checks
  const includedHeaders = new Set<string>();
  let hasUsingNamespaceStd = false;

  for (const item of nonEmpty) {
    if (item.clean.startsWith('#')) {
      const incMatch = item.clean.match(/^#include\s*(<[^>]+>|"[^"]+")$/);
      if (incMatch) {
        const hdr = incMatch[1].slice(1, -1).trim();
        includedHeaders.add(hdr);
      } else if (/^#define\b/.test(item.clean)) {
        // allowed
      } else {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: invalid preprocessing directive '${item.clean}'`,
          troubleshootingTip:
            lang === 'cpp'
              ? 'Penulisan header yang benar adalah #include <iostream> (menggunakan kurung siku < > dan tanpa titik koma).'
              : 'Penulisan header yang benar adalah #include <stdio.h> (menggunakan kurung siku < > dan tanpa titik koma).',
        });
      }
      continue;
    }

    if (/^using\s+namespace\s+std\s*;?$/.test(item.clean)) {
      if (lang === 'c') {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: 'using namespace std;' hanya berlaku di C++, bukan bahasa C`,
          troubleshootingTip:
            'Di bahasa C tidak menggunakan namespace std. Gunakan #include <stdio.h> dan printf(...).',
        });
      } else if (!item.clean.endsWith(';')) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected ';' after 'using namespace std'`,
          troubleshootingTip:
            "Akhiri baris 'using namespace std;' dengan tanda titik koma (;).",
        });
      } else {
        hasUsingNamespaceStd = true;
      }
    }
  }

  // Find int main() boundaries
  let mainHeaderIdx = -1;
  let mainBodyStart = 0;
  let mainBodyEnd = nonEmpty.length;

  for (let idx = 0; idx < nonEmpty.length; idx++) {
    const t = nonEmpty[idx].clean;
    if (/^(?:int|void)\s+main\s*\([^)]*\)\s*\{?$/.test(t)) {
      mainHeaderIdx = idx;
      break;
    }
    if (/^main\s*\([^)]*\)\s*\{?$/.test(t)) {
      diagnostics.push({
        severity: 'error',
        line: nonEmpty[idx].line,
        codeLine: nonEmpty[idx].raw,
        message: `${fileLabel}:${nonEmpty[idx].line}: error: return type of 'main' must be 'int' (tulis 'int main()')`,
        troubleshootingTip:
          "Tambahkan tipe kembalian 'int' di depan main(), yaitu: int main() {",
      });
      mainHeaderIdx = idx;
      break;
    }
  }

  if (requireMain && mainHeaderIdx === -1) {
    diagnostics.push({
      severity: 'error',
      line: nonEmpty[0].line,
      codeLine: nonEmpty[0].raw,
      message: `${fileLabel}:1: error: undefined reference to 'main' (fungsi int main() tidak ditemukan)`,
      troubleshootingTip: `Program ${lang === 'cpp' ? 'C++' : 'C'} wajib memiliki fungsi utama: int main() { ... return 0; }`,
    });
  }

  if (mainHeaderIdx !== -1) {
    // Reject executable statements written outside main() before mainHeaderIdx
    for (let idx = 0; idx < mainHeaderIdx; idx++) {
      const item = nonEmpty[idx];
      if (
        item.clean.startsWith('#') ||
        /^using\s+namespace\s+std\s*;?$/.test(item.clean)
      ) {
        continue;
      }
      diagnostics.push({
        severity: 'error',
        line: item.line,
        codeLine: item.raw,
        message: `${fileLabel}:${item.line}: error: statement '${item.clean}' tidak boleh berada di luar fungsi main()`,
        troubleshootingTip:
          'Pindahkan perintah atau deklarasi ini ke dalam blok fungsi int main() { ... }.',
      });
    }

    mainBodyStart = mainHeaderIdx + 1;
    if (
      !nonEmpty[mainHeaderIdx].clean.endsWith('{') &&
      nonEmpty[mainBodyStart]?.clean === '{'
    ) {
      mainBodyStart++;
    }
    // Find matching closing brace of main() from end
    if (nonEmpty[nonEmpty.length - 1]?.clean === '}') {
      mainBodyEnd = nonEmpty.length - 1;
    }
  }

  const bodyLines = nonEmpty.slice(mainBodyStart, mainBodyEnd);

  // Scope stack for strict variable declaration tracking
  const scopes: Set<string>[] = [new Set<string>()];
  const isDeclared = (name: string): boolean => {
    if (C_RESERVED_WORDS.has(name)) return true;
    for (let s = scopes.length - 1; s >= 0; s--) {
      if (scopes[s].has(name)) return true;
    }
    return false;
  };
  const declareVar = (name: string, line: number, rawLine: string) => {
    const curScope = scopes[scopes.length - 1];
    if (curScope.has(name)) {
      diagnostics.push({
        severity: 'error',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: error: redeclaration of variable '${name}' in the same scope`,
        troubleshootingTip: `Variabel '${name}' sudah dideklarasikan sebelumnya di blok ini. Jika ingin mengubah nilainya, tulis '${name} = ...;' tanpa mengulang tipe datanya.`,
      });
      return;
    }
    curScope.add(name);
  };

  // Track pending do-blocks so we strictly verify `} while (cond);`
  const doStack: { line: number; depth: number }[] = [];
  let braceDepth = 0;

  const checkReferencedVars = (
    vars: string[],
    line: number,
    rawLine: string
  ) => {
    for (const v of vars) {
      if (!isDeclared(v)) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: '${v}' was not declared in this scope`,
          troubleshootingTip: `Variabel '${v}' belum dideklarasikan sebelum dipakai, atau salah ketik. Deklarasikan terlebih dahulu (contoh: int ${v} = 0;).`,
        });
      }
    }
  };

  const checkConditionAssignmentWarning = (
    cond: string,
    line: number,
    rawLine: string
  ) => {
    const masked = maskStringLiterals(cond);
    // Detect single '=' not part of '==', '!=', '<=', '>='
    const strippedOps = masked.replace(/==|!=|<=|>=/g, '  ');
    if (strippedOps.includes('=')) {
      diagnostics.push({
        severity: 'warning',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: warning: menggunakan '=' (penugasan) di dalam kondisi; apakah maksud Anda '==' (perbandingan)?`,
        troubleshootingTip:
          "Operator '=' mengisi nilai variabel, sedangkan '==' membandingkan kesamaan nilai. Ganti '=' menjadi '==' di dalam kondisi.",
      });
    }
  };

  const validateSimpleStmt = (
    stmtText: string,
    line: number,
    rawLine: string,
    requireSemicolon: boolean
  ) => {
    const trimmed = stmtText.trim();
    if (!trimmed) return;

    // Detect Python syntax used inside C/C++
    for (const pyKw of PYTHON_ONLY_KEYWORDS) {
      if (new RegExp(`^${pyKw}\\b`).test(trimmed)) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: '${pyKw}' adalah sintaks Python, tidak dikenal di ${lang === 'cpp' ? 'C++' : 'C'}`,
          troubleshootingTip:
            pyKw === 'elif'
              ? "Di C/C++, gunakan 'else if (kondisi)' sebagai pengganti 'elif'."
              : pyKw === 'match'
              ? "Di C/C++, gunakan 'switch (variabel)' sebagai pengganti 'match'."
              : `Sesuaikan penulisan ini dengan aturan baku bahasa ${lang === 'cpp' ? 'C++' : 'C'}.`,
        });
        return;
      }
    }

    if (/^print\s*\(/.test(trimmed)) {
      diagnostics.push({
        severity: 'error',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: error: 'print' was not declared in this scope`,
        troubleshootingTip:
          lang === 'cpp'
            ? 'Fungsi print() milik Python. Di C++, gunakan cout << ... << endl;'
            : 'Fungsi print() milik Python. Di C, gunakan printf("...\\n");',
      });
      return;
    }

    // Semicolon enforcement!
    const hasSemi = trimmed.endsWith(';');
    if (requireSemicolon && !hasSemi) {
      diagnostics.push({
        severity: 'error',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: error: expected ';' at end of statement`,
        troubleshootingTip:
          'Setiap pernyataan di C/C++ wajib diakhiri dengan titik koma (;). Tambahkan ";" di ujung baris ini.',
      });
    }

    const core = hasSemi ? trimmed.slice(0, -1).trim() : trimmed;
    if (!core) return;

    // break / continue / return
    if (core === 'break' || core === 'continue') return;
    const retMatch = core.match(/^return(?:\s+(.+))?$/);
    if (retMatch) {
      if (retMatch[1]) {
        const refs = validateCExpression(retMatch[1], line, rawLine, fileLabel, diagnostics);
        checkReferencedVars(refs, line, rawLine);
      }
      return;
    }

    // printf(...)
    const printfMatch = core.match(/^printf\s*\((.*)\)$/);
    if (printfMatch) {
      if (
        requireHeaders &&
        !includedHeaders.has('stdio.h') &&
        !includedHeaders.has('cstdio')
      ) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: implicit declaration of function 'printf' (#include <stdio.h> belum ditulis)`,
          troubleshootingTip:
            lang === 'cpp'
              ? 'Tambahkan #include <cstdio> (atau #include <stdio.h>) di baris paling atas, atau gunakan cout.'
              : 'Tambahkan #include <stdio.h> pada baris paling atas program agar fungsi printf() dikenali.',
        });
      }
      const args = splitTopLevel(printfMatch[1], ',');
      if (args.length === 0 || !args[0]) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: too few arguments to function 'printf'`,
          troubleshootingTip:
            'Fungsi printf() membutuhkan minimal satu argumen teks format, contoh: printf("Halo\\n");',
        });
        return;
      }
      if (!args[0].startsWith('"')) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: argumen pertama printf() harus berupa string format dengan tanda kutip ganda "..."`,
          troubleshootingTip:
            'Tulis format teks dalam tanda kutip ganda, contoh: printf("Nilai = %d\\n", x);',
        });
      }
      for (let a = 1; a < args.length; a++) {
        const refs = validateCExpression(args[a], line, rawLine, fileLabel, diagnostics);
        checkReferencedVars(refs, line, rawLine);
      }
      return;
    }

    // cout >> mistake
    if (/^(?:std::)?cout\s*>>/.test(core)) {
      diagnostics.push({
        severity: 'error',
        line,
        codeLine: rawLine,
        message: `${fileLabel}:${line}: error: no match for 'operator>>' on 'cout' (gunakan '<<' untuk output)`,
        troubleshootingTip:
          "Operator untuk cout adalah '<<' (panah ke kiri), sedangkan '>>' hanya untuk cin.",
      });
      return;
    }

    // cout << ...
    const coutMatch = core.match(/^(std::)?cout\s*<<\s*(.+)$/);
    if (coutMatch) {
      if (lang === 'c') {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: 'cout' tidak tersedia di bahasa C (gunakan printf)`,
          troubleshootingTip:
            'Bahasa C menggunakan printf("...\\n"); bukan cout << ... (cout khusus C++).',
        });
        return;
      }
      if (requireHeaders && !includedHeaders.has('iostream')) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: 'cout' was not declared in this scope (#include <iostream> belum ditulis)`,
          troubleshootingTip:
            'Tambahkan #include <iostream> pada baris paling atas program C++.',
        });
      }
      const usesStdPrefix = Boolean(coutMatch[1]);
      if (requireHeaders && !usesStdPrefix && !hasUsingNamespaceStd) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: 'cout' was not declared in this scope; did you mean 'std::cout'?`,
          troubleshootingTip:
            "Tambahkan 'using namespace std;' setelah #include <iostream>, atau tulis 'std::cout'.",
        });
      }
      const parts = splitCoutChain(coutMatch[2]);
      for (const p of parts) {
        if (!p) {
          diagnostics.push({
            severity: 'error',
            line,
            codeLine: rawLine,
            message: `${fileLabel}:${line}: error: expected expression after '<<'`,
            troubleshootingTip:
              "Setelah operator '<<' harus diikuti teks, variabel, atau endl.",
          });
          continue;
        }
        if (p === 'endl' || p === 'std::endl') {
          if (requireHeaders && p === 'endl' && !hasUsingNamespaceStd) {
            diagnostics.push({
              severity: 'error',
              line,
              codeLine: rawLine,
              message: `${fileLabel}:${line}: error: 'endl' was not declared in this scope; did you mean 'std::endl'?`,
              troubleshootingTip:
                "Tambahkan 'using namespace std;' atau gunakan 'std::endl'.",
            });
          }
          continue;
        }
        const refs = validateCExpression(p, line, rawLine, fileLabel, diagnostics);
        checkReferencedVars(refs, line, rawLine);
      }
      return;
    }

    // Increment / Decrement: i++, ++i, i--, --i
    const incMatch = core.match(
      /^(?:([a-zA-Z_]\w*)\s*(\+\+|--)|(\+\+|--)\s*([a-zA-Z_]\w*))$/
    );
    if (incMatch) {
      const vName = incMatch[1] || incMatch[4];
      checkReferencedVars([vName], line, rawLine);
      return;
    }

    // Typed declaration with initializer
    const declInit = core.match(
      /^(?:const\s+)?(int|float|double|char\s*\*|char|bool|string|std::string)\s+([a-zA-Z_]\w*)\s*=\s*(.+)$/
    );
    if (declInit) {
      const typeName = declInit[1].replace(/\s+/g, '');
      const varName = declInit[2];
      const rhs = declInit[3].trim();
      if (lang === 'c' && (typeName === 'string' || typeName === 'std::string')) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: unknown type name '${typeName}' di bahasa C (gunakan 'const char*' atau 'char')`,
          troubleshootingTip:
            'Di bahasa C standar tidak ada tipe string. Gunakan "const char* nama = ...;" untuk teks atau "char" untuk 1 huruf.',
        });
      }
      const refs = validateCExpression(rhs, line, rawLine, fileLabel, diagnostics);
      checkReferencedVars(refs, line, rawLine);
      declareVar(varName, line, rawLine);
      return;
    }

    // Typed declaration without initializer
    const declOnly = core.match(
      /^(?:const\s+)?(int|float|double|char\s*\*|char|bool|string|std::string)\s+([a-zA-Z_]\w*)$/
    );
    if (declOnly) {
      const typeName = declOnly[1].replace(/\s+/g, '');
      const varName = declOnly[2];
      if (lang === 'c' && (typeName === 'string' || typeName === 'std::string')) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: unknown type name '${typeName}' di bahasa C`,
          troubleshootingTip:
            'Gunakan tipe data valid bahasa C: int, float, double, char, atau const char*.',
        });
      }
      declareVar(varName, line, rawLine);
      return;
    }

    // Assignment or compound assignment (variable MUST already be declared!)
    const assignMatch = core.match(
      /^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=|%=|=)\s*(.+)$/
    );
    if (assignMatch) {
      const varName = assignMatch[1];
      const rhs = assignMatch[3].trim();
      if (!isDeclared(varName)) {
        diagnostics.push({
          severity: 'error',
          line,
          codeLine: rawLine,
          message: `${fileLabel}:${line}: error: '${varName}' was not declared in this scope`,
          troubleshootingTip: `Di ${lang === 'cpp' ? 'C++' : 'C'}, setiap variabel baru wajib ditulis tipe datanya saat pertama dibuat (misalnya: int ${varName} = ...;).`,
        });
      }
      const refs = validateCExpression(rhs, line, rawLine, fileLabel, diagnostics);
      checkReferencedVars(refs, line, rawLine);
      return;
    }

    // Anything else is a genuine syntax error — NEVER silently skip!
    diagnostics.push({
      severity: 'error',
      line,
      codeLine: rawLine,
      message: `${fileLabel}:${line}: error: syntax error — perintah '${core}' tidak dikenali oleh compiler ${lang === 'cpp' ? 'C++' : 'C'}`,
      troubleshootingTip:
        'Periksa kemungkinan salah ketik kata kunci (if, else, switch, for, while, do, printf, cout, return), lupa operator, atau format pernyataan yang tidak valid.',
    });
  };

  for (let i = 0; i < bodyLines.length; i++) {
    const item = bodyLines[i];
    const t = item.clean;

    // Standalone braces
    if (t === '{') {
      braceDepth++;
      scopes.push(new Set<string>());
      continue;
    }
    if (t === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      if (scopes.length > 1) scopes.pop();

      // Check if closing a do { ... } block where `while (cond);` is on the next line
      const topDo = doStack[doStack.length - 1];
      if (topDo && topDo.depth === braceDepth) {
        const nextItem = bodyLines[i + 1];
        if (!nextItem || !/^while\s*\(/.test(nextItem.clean)) {
          diagnostics.push({
            severity: 'error',
            line: item.line,
            codeLine: item.raw,
            message: `${fileLabel}:${item.line}: error: expected 'while (kondisi);' after 'do { ... }' block`,
            troubleshootingTip:
              'Blok do { ... } wajib langsung diikuti oleh while (kondisi); di bagian akhirnya.',
          });
          doStack.pop();
        }
      }
      continue;
    }

    // } while (cond); closing a do-while on the same line
    const doWhileClose = t.match(/^(\}\s*)?while\s*\((.*)\)\s*(;)?$/);
    if (doWhileClose && doStack.length > 0) {
      const hasCloseBrace = Boolean(doWhileClose[1]);
      if (hasCloseBrace) {
        braceDepth = Math.max(0, braceDepth - 1);
        if (scopes.length > 1) scopes.pop();
      }
      const topDo = doStack[doStack.length - 1];
      if (topDo && topDo.depth === braceDepth) {
        doStack.pop();
        const cond = doWhileClose[2].trim();
        const hasSemi = Boolean(doWhileClose[3]);
        if (!hasSemi) {
          diagnostics.push({
            severity: 'error',
            line: item.line,
            codeLine: item.raw,
            message: `${fileLabel}:${item.line}: error: expected ';' after 'while (${cond})' in do-while loop`,
            troubleshootingTip:
              'Berbeda dengan while biasa, penutup do-while WAJIB diakhiri titik koma (;): } while (kondisi);',
          });
        }
        checkConditionAssignmentWarning(cond, item.line, item.raw);
        const refs = validateCExpression(cond, item.line, item.raw, fileLabel, diagnostics);
        checkReferencedVars(refs, item.line, item.raw);
        continue;
      }
    }

    // Trailing colon Python mistake on control flow
    if (/^(if|elif|else|for|while|switch|match)\b.*:$/.test(t)) {
      diagnostics.push({
        severity: 'error',
        line: item.line,
        codeLine: item.raw,
        message: `${fileLabel}:${item.line}: error: tanda titik dua ':' tidak digunakan untuk blok di ${lang === 'cpp' ? 'C++' : 'C'} (gunakan kurung kurawal '{ ... }')`,
        troubleshootingTip:
          'Di C/C++, blok percabangan dan perulangan menggunakan kurung kurawal { ... }, bukan tanda titik dua ":" seperti Python.',
      });
      continue;
    }

    // Strip leading `}` on `} else if (...) {` or `} else {`
    let working = t;
    if (working.startsWith('}')) {
      braceDepth = Math.max(0, braceDepth - 1);
      if (scopes.length > 1) scopes.pop();
      working = working.slice(1).trim();
      if (!working) continue;
    }

    // if / else if
    const ifMatch = working.match(/^(else\s+if|if)\s*(.*)$/);
    if (ifMatch) {
      const kw = ifMatch[1];
      const rest = ifMatch[2].trim();
      if (!rest.startsWith('(')) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected '(' after '${kw}'`,
          troubleshootingTip: `Kondisi pada '${kw}' di ${lang === 'cpp' ? 'C++' : 'C'} wajib dibungkus tanda kurung: ${kw} (kondisi) { ... }`,
        });
        continue;
      }
      // Extract matching (...) condition
      let depth = 0;
      let closePos = -1;
      const maskedRest = maskStringLiterals(rest);
      for (let p = 0; p < maskedRest.length; p++) {
        if (maskedRest[p] === '(') depth++;
        else if (maskedRest[p] === ')') {
          depth--;
          if (depth === 0) {
            closePos = p;
            break;
          }
        }
      }
      if (closePos === -1) {
        // Balanced delimiter pass already reports missing ')'
        continue;
      }
      const cond = rest.slice(1, closePos).trim();
      const afterCond = rest.slice(closePos + 1).trim();

      if (afterCond === ';') {
        diagnostics.push({
          severity: 'warning',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: warning: empty statement ';' immediately after '${kw} (${cond})'`,
          troubleshootingTip: `Tanda titik koma (;) langsung setelah '${kw} (...)' membuat kondisi tidak mengendalikan blok di bawahnya. Hapus ';' tersebut.`,
        });
      }

      checkConditionAssignmentWarning(cond, item.line, item.raw);
      const refs = validateCExpression(cond, item.line, item.raw, fileLabel, diagnostics);
      checkReferencedVars(refs, item.line, item.raw);

      if (afterCond.startsWith('{')) {
        braceDepth++;
        scopes.push(new Set<string>());
        const inlineInside = afterCond.slice(1).trim();
        if (inlineInside.endsWith('}')) {
          const inner = inlineInside.slice(0, -1).trim();
          if (inner) validateSimpleStmt(inner, item.line, item.raw, true);
          braceDepth = Math.max(0, braceDepth - 1);
          if (scopes.length > 1) scopes.pop();
        } else if (inlineInside) {
          validateSimpleStmt(inlineInside, item.line, item.raw, true);
        }
      } else if (afterCond && afterCond !== ';') {
        validateSimpleStmt(afterCond, item.line, item.raw, true);
      }
      continue;
    }

    // else
    const elseMatch = working.match(/^else\b(.*)$/);
    if (elseMatch) {
      const rest = elseMatch[1].trim();
      if (rest.startsWith('{')) {
        braceDepth++;
        scopes.push(new Set<string>());
        const inlineInside = rest.slice(1).trim();
        if (inlineInside.endsWith('}')) {
          const inner = inlineInside.slice(0, -1).trim();
          if (inner) validateSimpleStmt(inner, item.line, item.raw, true);
          braceDepth = Math.max(0, braceDepth - 1);
          if (scopes.length > 1) scopes.pop();
        } else if (inlineInside) {
          validateSimpleStmt(inlineInside, item.line, item.raw, true);
        }
      } else if (rest) {
        validateSimpleStmt(rest, item.line, item.raw, true);
      }
      continue;
    }

    // switch (expr) {
    const switchMatch = working.match(/^switch\s*(.*)$/);
    if (switchMatch) {
      const rest = switchMatch[1].trim();
      if (!rest.startsWith('(')) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected '(' after 'switch'`,
          troubleshootingTip:
            'Variabel yang diperiksa switch wajib di dalam tanda kurung: switch (menu) {',
        });
        continue;
      }
      const m = rest.match(/^\((.+)\)\s*(\{)?$/);
      if (!m) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: malformed switch header`,
          troubleshootingTip:
            'Gunakan format baku: switch (variabel) { case 1: ... break; default: ... }',
        });
        continue;
      }
      const refs = validateCExpression(m[1], item.line, item.raw, fileLabel, diagnostics);
      checkReferencedVars(refs, item.line, item.raw);
      if (m[2] === '{') {
        braceDepth++;
        scopes.push(new Set<string>());
      }
      continue;
    }

    // case / default inside switch
    if (/^case\b/.test(working)) {
      const caseM = working.match(/^case\s+([^:]+):(.*)$/);
      if (!caseM) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected ':' after case label`,
          troubleshootingTip:
            'Setiap label case di switch wajib diakhiri tanda titik dua ":", contoh: case 1:',
        });
        continue;
      }
      validateCExpression(caseM[1], item.line, item.raw, fileLabel, diagnostics);
      const inlineStmts = caseM[2].trim();
      if (inlineStmts) {
        const parts = splitTopLevel(inlineStmts, ';').filter(Boolean);
        for (const p of parts) {
          validateSimpleStmt(`${p};`, item.line, item.raw, true);
        }
      }
      continue;
    }

    if (/^default\b/.test(working)) {
      const defM = working.match(/^default\s*:(.*)$/);
      if (!defM) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected ':' after 'default'`,
          troubleshootingTip:
            'Label default wajib diakhiri tanda titik dua ":", yaitu: default:',
        });
        continue;
      }
      const inlineStmts = defM[1].trim();
      if (inlineStmts) {
        const parts = splitTopLevel(inlineStmts, ';').filter(Boolean);
        for (const p of parts) {
          validateSimpleStmt(`${p};`, item.line, item.raw, true);
        }
      }
      continue;
    }

    // for (init; cond; update) {
    if (/^for\b/.test(working)) {
      const forHeader = working.match(/^for\s*\((.*)\)\s*(\{|;)?(.*)$/);
      if (!forHeader) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: invalid 'for' loop header — gunakan for (inisialisasi; kondisi; update) {`,
          troubleshootingTip:
            'Perulangan for di C/C++ memiliki 3 bagian yang dipisah titik koma (;): for (int i = 1; i <= 5; i++) {',
        });
        continue;
      }
      const inside = forHeader[1];
      const parts = splitTopLevel(inside, ';');
      if (parts.length !== 3) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected 2 semicolons ';' inside 'for (...)' header (ditemukan ${Math.max(0, parts.length - 1)})`,
          troubleshootingTip:
            'Header for wajib terdiri dari 3 bagian dipisah 2 titik koma: for (int i = 1; i <= 5; i++)',
        });
        continue;
      }
      if (forHeader[2] === ';') {
        diagnostics.push({
          severity: 'warning',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: warning: empty body ';' immediately after 'for (...)'`,
          troubleshootingTip:
            "Tanda ';' tepat setelah header for(...) membuat badan loop di bawahnya tidak ikut diulang. Hapus ';' tersebut.",
        });
      }

      // Push loop scope before validating init so `int i = 1` is visible in cond/update/body
      scopes.push(new Set<string>());
      if (parts[0]) validateSimpleStmt(parts[0], item.line, item.raw, false);
      if (parts[1]) {
        checkConditionAssignmentWarning(parts[1], item.line, item.raw);
        const refs = validateCExpression(parts[1], item.line, item.raw, fileLabel, diagnostics);
        checkReferencedVars(refs, item.line, item.raw);
      }
      if (parts[2]) validateSimpleStmt(parts[2], item.line, item.raw, false);

      if (forHeader[2] === '{') {
        braceDepth++;
      } else {
        // single-statement for or `{` on next line
        const nextLine = bodyLines[i + 1]?.clean;
        if (nextLine !== '{') {
          if (forHeader[3]?.trim()) {
            validateSimpleStmt(forHeader[3].trim(), item.line, item.raw, true);
          }
          scopes.pop();
        }
      }
      continue;
    }

    // while (cond) {
    if (/^while\b/.test(working)) {
      const whileHeader = working.match(/^while\s*\((.*)\)\s*(\{|;)?(.*)$/);
      if (!whileHeader) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected '(' and condition after 'while'`,
          troubleshootingTip:
            'Kondisi while wajib berada di dalam tanda kurung: while (kondisi) {',
        });
        continue;
      }
      const cond = whileHeader[1].trim();
      if (whileHeader[2] === ';') {
        diagnostics.push({
          severity: 'warning',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: warning: empty body ';' immediately after 'while (${cond})'`,
          troubleshootingTip:
            "Tanda ';' setelah while(...) dapat menyebabkan infinite loop karena badan perulangan tidak dijalankan.",
        });
      }
      checkConditionAssignmentWarning(cond, item.line, item.raw);
      const refs = validateCExpression(cond, item.line, item.raw, fileLabel, diagnostics);
      checkReferencedVars(refs, item.line, item.raw);
      if (whileHeader[2] === '{') {
        braceDepth++;
        scopes.push(new Set<string>());
      }
      continue;
    }

    // do {
    const doMatch = working.match(/^do\b(.*)$/);
    if (doMatch) {
      const rest = doMatch[1].trim();
      if (rest && rest !== '{') {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `${fileLabel}:${item.line}: error: expected '{' after 'do'`,
          troubleshootingTip: "Tulis blok do-while dengan format: do { ... } while (kondisi);",
        });
        continue;
      }
      doStack.push({ line: item.line, depth: braceDepth });
      if (rest === '{') {
        braceDepth++;
        scopes.push(new Set<string>());
      }
      continue;
    }

    // Regular simple statement
    validateSimpleStmt(working, item.line, item.raw, true);
  }

  // Unmatched do blocks
  for (const unclosedDo of doStack) {
    diagnostics.push({
      severity: 'error',
      line: unclosedDo.line,
      codeLine: lines[unclosedDo.line - 1]?.raw ?? '',
      message: `${fileLabel}:${unclosedDo.line}: error: 'do' without matching 'while (kondisi);'`,
      troubleshootingTip:
        'Setiap blok do { ... } wajib ditutup dengan } while (kondisi);',
    });
  }

  return diagnostics;
}

/**
 * Strict local Python fallback validator (used only if Pyodide CDN is unreachable/offline).
 */
function validateStrictPythonLocal(source: string): CompileDiagnostic[] {
  const rawLines = source.split('\n');
  const diagnostics: CompileDiagnostic[] = [];

  const nonEmpty: { line: number; indent: number; clean: string; raw: string }[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i];
    // Strip # comments outside quotes and check unclosed quotes
    let inSingle = false;
    let inDouble = false;
    let commentIdx = -1;
    for (let c = 0; c < raw.length; c++) {
      const ch = raw[c];
      if (ch === '\\' && (inSingle || inDouble)) {
        c++;
        continue;
      }
      if (ch === "'" && !inDouble) inSingle = !inSingle;
      else if (ch === '"' && !inSingle) inDouble = !inDouble;
      else if (ch === '#' && !inSingle && !inDouble) {
        commentIdx = c;
        break;
      }
    }

    if (inSingle || inDouble) {
      diagnostics.push({
        severity: 'error',
        line: i + 1,
        codeLine: raw,
        message: `File "main.py", line ${i + 1}: SyntaxError: unterminated string literal`,
        troubleshootingTip:
          'Ada tanda kutip string (" atau \') yang belum ditutup pada baris ini.',
      });
      continue;
    }

    const withoutComment = commentIdx >= 0 ? raw.slice(0, commentIdx) : raw;
    const trimmed = withoutComment.trim();
    if (!trimmed) continue;

    const indent =
      withoutComment.match(/^\s*/)?.[0].replace(/\t/g, '    ').length ?? 0;
    nonEmpty.push({ line: i + 1, indent, clean: trimmed, raw });
  }

  if (nonEmpty.length === 0 && diagnostics.length === 0) {
    return [
      {
        severity: 'error',
        line: 1,
        codeLine: '',
        message: 'File "main.py", line 1: SyntaxError: kode Python masih kosong',
        troubleshootingTip: 'Tulis kode Python Anda pada editor sebelum menjalankan Compile.',
      },
    ];
  }

  const indentStack = [0];
  let expectIndent = false;
  let expectedAfterLine = 1;

  for (let idx = 0; idx < nonEmpty.length; idx++) {
    const item = nonEmpty[idx];
    const t = item.clean;
    const masked = maskStringLiterals(t);

    if (expectIndent) {
      if (item.indent <= indentStack[indentStack.length - 1]) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `File "main.py", line ${item.line}: IndentationError: expected an indented block after statement on line ${expectedAfterLine}`,
          troubleshootingTip:
            'Baris di dalam blok if/elif/else/for/while/match/case wajib menjorok ke dalam (4 spasi).',
        });
      } else {
        indentStack.push(item.indent);
      }
      expectIndent = false;
    } else {
      const topIndent = indentStack[indentStack.length - 1];
      if (item.indent > topIndent) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `File "main.py", line ${item.line}: IndentationError: unexpected indent`,
          troubleshootingTip:
            'Baris ini menjorok ke dalam tanpa diawali blok if/for/while. Sejajarkan spasinya.',
        });
      } else if (item.indent < topIndent) {
        while (
          indentStack.length > 1 &&
          indentStack[indentStack.length - 1] > item.indent
        ) {
          indentStack.pop();
        }
        if (indentStack[indentStack.length - 1] !== item.indent) {
          diagnostics.push({
            severity: 'error',
            line: item.line,
            codeLine: item.raw,
            message: `File "main.py", line ${item.line}: IndentationError: unindent does not match any outer indentation level`,
            troubleshootingTip:
              'Jumlah spasi indentasi tidak sejajar dengan blok mana pun. Gunakan kelipatan 4 spasi.',
          });
        }
      }
    }

    // Reject C/C++ syntax in Python
    if (
      /^(#include|using\s+namespace|int\s+main|printf\s*\(|cout\s*<<|switch\s*\()/.test(t) ||
      /^else\s+if\b/.test(t)
    ) {
      diagnostics.push({
        severity: 'error',
        line: item.line,
        codeLine: item.raw,
        message: `File "main.py", line ${item.line}: SyntaxError: sintaks C/C++ tidak valid di Python ('${t}')`,
        troubleshootingTip: /^else\s+if\b/.test(t)
          ? "Di Python, gunakan 'elif kondisi:' bukan 'else if'."
          : 'Gunakan sintaks Python (tanpa #include, tanpa kurung kurawal {}, gunakan print(), elif, dan indentasi).',
      });
      continue;
    }

    if (/[{}]/.test(masked) && !/^print\s*\(\s*f["']/.test(t) && !/=\s*f["']/.test(t)) {
      diagnostics.push({
        severity: 'error',
        line: item.line,
        codeLine: item.raw,
        message: `File "main.py", line ${item.line}: SyntaxError: tanda kurung kurawal '{' / '}' tidak dipakai untuk blok di Python`,
        troubleshootingTip:
          'Di Python, blok kode ditandai dengan titik dua ":" dan indentasi 4 spasi, bukan kurung kurawal { }.',
      });
      continue;
    }

    if (/(&&|\|\||\+\+|--)/.test(masked)) {
      diagnostics.push({
        severity: 'error',
        line: item.line,
        codeLine: item.raw,
        message: `File "main.py", line ${item.line}: SyntaxError: operator C/C++ tidak valid di Python`,
        troubleshootingTip:
          'Di Python gunakan "and", "or", "not", dan "+= 1" (bukan &&, ||, ++).',
      });
      continue;
    }

    // Block headers MUST end with ':'
    if (/^(if|elif|else|for|while|match|case)\b/.test(t)) {
      if (!t.endsWith(':')) {
        diagnostics.push({
          severity: 'error',
          line: item.line,
          codeLine: item.raw,
          message: `File "main.py", line ${item.line}: SyntaxError: expected ':'`,
          troubleshootingTip:
            'Pernyataan if, elif, else, for, while, match, dan case di Python wajib diakhiri tanda titik dua ":".',
        });
      }
      expectIndent = true;
      expectedAfterLine = item.line;
    }
  }

  if (expectIndent) {
    diagnostics.push({
      severity: 'error',
      line: expectedAfterLine,
      codeLine: rawLines[expectedAfterLine - 1] ?? '',
      message: `File "main.py", line ${expectedAfterLine}: IndentationError: expected an indented block after line ${expectedAfterLine}`,
      troubleshootingTip:
        'Blok setelah tanda ":" belum memiliki isi perintah yang menjorok ke dalam.',
    });
  }

  return diagnostics;
}

export function validateStrictCode(
  source: string,
  lang: Language,
  options: StrictCompileOptions = {}
): CompileDiagnostic[] {
  if (lang === 'python') {
    return validateStrictPythonLocal(source);
  }
  return validateStrictCCpp(source, lang, options);
}

/**
 * Compiles strictly and executes code (CPython WASM via Pyodide for Python,
 * Strict Front-End Compiler + Step Debugger for C & C++).
 */
export async function compileAndExecuteStrict(
  source: string,
  lang: Language,
  options: StrictCompileOptions = {}
): Promise<StrictCompileResult> {
  const startMs = performance.now();

  // 1. Python path: authentic CPython WebAssembly via Pyodide (with strict local fallback)
  if (lang === 'python' && !options.forceLocalPython) {
    const pyResult = await runPythonWithPyodide(source, options.inputOverrides);
    if (pyResult) {
      return pyResult;
    }
  }

  // 2. Strict front-end validation (C, C++, or offline Python fallback)
  const engine: CompilerEngineId =
    lang === 'c'
      ? 'strict-c'
      : lang === 'cpp'
      ? 'strict-cpp'
      : 'strict-python-local';
  const engineLabel =
    lang === 'c'
      ? 'Strict C Compiler (C99 Validator)'
      : lang === 'cpp'
      ? 'Strict C++ Compiler (C++17 Validator)'
      : 'Strict Python Validator (Mode Offline)';

  const diagnostics = validateStrictCode(source, lang, options);
  const errors = diagnostics.filter((d) => d.severity === 'error');

  if (errors.length > 0) {
    return {
      success: false,
      engine,
      engineLabel,
      diagnostics,
      steps: [],
      finalVariables: {},
      output: [],
      durationMs: Math.max(1, Math.round(performance.now() - startMs)),
    };
  }

  // 3. Passed strict compilation -> run instrumented step-by-step runtime
  const runtime = runMiniInterpreter(source, lang, options.inputOverrides);
  const rawLines = source.split('\n');

  if (!runtime.success) {
    const errLine = runtime.error?.line ?? 1;
    const errMsg = runtime.error?.message ?? 'Kesalahan runtime saat menjalankan kode.';
    const runtimeDiag: CompileDiagnostic = {
      severity: 'error',
      line: errLine,
      codeLine: rawLines[errLine - 1] ?? '',
      message: `${lang === 'python' ? 'main.py' : lang === 'cpp' ? 'main.cpp' : 'main.c'}:${errLine}: error: ${errMsg}`,
      troubleshootingTip:
        'Kode lolos pemeriksaan dasar tetapi gagal saat dieksekusi. Periksa ekspresi, pembagian dengan nol, atau struktur blok pada baris tersebut.',
    };
    return {
      success: false,
      engine,
      engineLabel,
      diagnostics: [...diagnostics, runtimeDiag],
      steps: runtime.steps,
      finalVariables: runtime.finalVariables,
      output: runtime.output,
      durationMs: Math.max(1, Math.round(performance.now() - startMs)),
    };
  }

  if (runtime.truncated) {
    diagnostics.push({
      severity: 'warning',
      line: runtime.steps[runtime.steps.length - 1]?.lineNumber ?? 1,
      codeLine: runtime.steps[runtime.steps.length - 1]?.codeLine ?? '',
      message:
        'RuntimeWarning: Eksekusi dihentikan otomatis (>120 langkah) karena indikasi infinite loop.',
      troubleshootingTip:
        'Perulangan tidak kunjung berhenti. Pastikan variabel kondisi diperbarui di dalam badan loop sehingga kondisi akhirnya menjadi salah.',
    });
  }

  return {
    success: true,
    engine,
    engineLabel,
    diagnostics,
    steps: runtime.steps,
    finalVariables: runtime.finalVariables,
    output: runtime.output,
    truncated: runtime.truncated,
    durationMs: Math.max(1, Math.round(performance.now() - startMs)),
  };
}

/**
 * Runs automated unit tests strictly:
 * Compilation MUST succeed first; if any compile error exists, every test reports the compile error.
 */
export async function runStrictUnitTests(
  source: string,
  lang: Language,
  tests: CodingUnitTestCase[],
  options: StrictCompileOptions = {}
): Promise<{
  compileResult: StrictCompileResult;
  outcomes: UnitTestOutcome[];
}> {
  const baseCompile = await compileAndExecuteStrict(source, lang, options);

  const buildInputsSummary = (tc: CodingUnitTestCase) =>
    Object.entries(tc.inputOverrides)
      .map(([k, v]) => `${k} = ${v}`)
      .join(', ');

  const buildExpectedSummary = (tc: CodingUnitTestCase) => {
    const parts: string[] = [];
    if (tc.expectedVariables) {
      Object.entries(tc.expectedVariables).forEach(([k, v]) =>
        parts.push(`${k} = ${v}`)
      );
    }
    if (tc.expectedOutputContains) {
      parts.push(`Output memuat: "${tc.expectedOutputContains.join('", "')}"`);
    }
    if (tc.expectedOutputExact) {
      parts.push(`Output tepat: [${tc.expectedOutputExact.join(' | ')}]`);
    }
    return parts.join(' · ') || 'Eksekusi tanpa error';
  };

  if (!baseCompile.success) {
    const firstErr = baseCompile.diagnostics.find((d) => d.severity === 'error');
    const outcomes: UnitTestOutcome[] = tests.map((tc) => ({
      testId: tc.id,
      name: tc.name,
      description: tc.description,
      passed: false,
      inputsSummary: buildInputsSummary(tc),
      expectedSummary: buildExpectedSummary(tc),
      actualSummary: 'Gagal Compile — perbaiki error di Konsol Compiler terlebih dahulu',
      errorMessage: firstErr?.message,
    }));
    return { compileResult: baseCompile, outcomes };
  }

  const outcomes: UnitTestOutcome[] = [];
  for (const tc of tests) {
    const inputsSummary = buildInputsSummary(tc);
    const expectedSummary = buildExpectedSummary(tc);

    const res = await compileAndExecuteStrict(source, lang, {
      ...options,
      inputOverrides: tc.inputOverrides,
    });

    if (!res.success) {
      const firstErr = res.diagnostics.find((d) => d.severity === 'error');
      outcomes.push({
        testId: tc.id,
        name: tc.name,
        description: tc.description,
        passed: false,
        inputsSummary,
        expectedSummary,
        actualSummary: 'Error saat menjalankan uji kasus',
        errorMessage: firstErr?.message,
      });
      continue;
    }

    if (res.truncated) {
      outcomes.push({
        testId: tc.id,
        name: tc.name,
        description: tc.description,
        passed: false,
        inputsSummary,
        expectedSummary,
        actualSummary: 'Dihentikan otomatis (indikasi infinite loop)',
        errorMessage:
          'Perulangan berjalan terus-menerus tanpa berhenti. Periksa syarat kondisi dan pembaruan pencacah.',
      });
      continue;
    }

    let passed = true;
    const actualParts: string[] = [];

    if (tc.expectedVariables) {
      for (const [k, expectedVal] of Object.entries(tc.expectedVariables)) {
        const actualVal = res.finalVariables[k];
        actualParts.push(
          `${k} = ${actualVal !== undefined ? actualVal : '(tidak ditemukan)'}`
        );
        if (
          String(actualVal).trim().toLowerCase() !==
          String(expectedVal).trim().toLowerCase()
        ) {
          passed = false;
        }
      }
    }

    const joinedOut = res.output.join('\n');
    if (tc.expectedOutputContains) {
      actualParts.push(`Output: "${res.output.join(' | ') || '(kosong)'}"`);
      for (const substr of tc.expectedOutputContains) {
        if (!joinedOut.toLowerCase().includes(substr.toLowerCase())) {
          passed = false;
        }
      }
    }

    if (tc.expectedOutputExact) {
      actualParts.push(`Output: [${res.output.join(' | ') || '(kosong)'}]`);
      if (
        res.output.length !== tc.expectedOutputExact.length ||
        res.output.some(
          (line, idx) => line.trim() !== tc.expectedOutputExact![idx].trim()
        )
      ) {
        passed = false;
      }
    }

    outcomes.push({
      testId: tc.id,
      name: tc.name,
      description: tc.description,
      passed,
      inputsSummary,
      expectedSummary,
      actualSummary: actualParts.join(' · ') || 'Selesai',
    });
  }

  return { compileResult: baseCompile, outcomes };
}
