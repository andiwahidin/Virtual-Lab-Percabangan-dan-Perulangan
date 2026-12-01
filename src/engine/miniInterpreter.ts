import {
  CodingUnitTestCase,
  InterpreterResult,
  InterpreterStep,
  InterpreterVariableState,
  Language,
  RuntimeValue,
  UnitTestOutcome,
} from '../types/lab';

// ============================================================================
// SAFE EXPRESSION EVALUATOR (Supports C, C++, and Python operators & literals)
// ============================================================================

type ExprToken =
  | { kind: 'num'; value: number }
  | { kind: 'str'; value: string }
  | { kind: 'bool'; value: boolean }
  | { kind: 'ident'; value: string }
  | { kind: 'op'; value: string }
  | { kind: 'paren'; value: '(' | ')' };

function tokenizeExpr(input: string): ExprToken[] {
  const tokens: ExprToken[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // String or char literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let str = '';
      while (i < input.length && input[i] !== quote) {
        if (input[i] === '\\' && i + 1 < input.length) {
          const next = input[i + 1];
          if (next === 'n') str += '\n';
          else if (next === 't') str += '\t';
          else str += next;
          i += 2;
        } else {
          str += input[i];
          i++;
        }
      }
      if (i >= input.length || input[i] !== quote) {
        throw new Error(`Tanda kutip ${quote} tidak ditutup pada ekspresi.`);
      }
      i++;
      tokens.push({ kind: 'str', value: str });
      continue;
    }

    // Number literal
    if (/[0-9]/.test(ch)) {
      let numStr = '';
      while (i < input.length && /[0-9.]/.test(input[i])) {
        numStr += input[i];
        i++;
      }
      tokens.push({ kind: 'num', value: Number(numStr) });
      continue;
    }

    // Two-character operators
    const two = input.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||', '//', '**'].includes(two)) {
      tokens.push({ kind: 'op', value: two });
      i += 2;
      continue;
    }

    // Single-character operators and parens
    if ('+-*/%<>!'.includes(ch)) {
      tokens.push({ kind: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ kind: 'paren', value: ch });
      i++;
      continue;
    }

    // Identifiers and keyword operators
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i];
        i++;
      }
      if (ident === 'true' || ident === 'True') {
        tokens.push({ kind: 'bool', value: true });
      } else if (ident === 'false' || ident === 'False') {
        tokens.push({ kind: 'bool', value: false });
      } else if (ident === 'and') {
        tokens.push({ kind: 'op', value: '&&' });
      } else if (ident === 'or') {
        tokens.push({ kind: 'op', value: '||' });
      } else if (ident === 'not') {
        tokens.push({ kind: 'op', value: '!' });
      } else {
        tokens.push({ kind: 'ident', value: ident });
      }
      continue;
    }

    throw new Error(`Karakter tidak dikenali dalam ekspresi: "${ch}"`);
  }

  return tokens;
}

export function evaluateExpression(
  expr: string,
  env: Record<string, RuntimeValue>
): RuntimeValue {
  const trimmed = expr.trim();
  if (!trimmed) return 0;

  // Handle Python f-string: f"..." or f'...'
  if (/^f["']/.test(trimmed) && trimmed[trimmed.length - 1] === trimmed[1]) {
    const inner = trimmed.slice(2, -1);
    return inner.replace(/\{([^}]+)\}/g, (_, innerExpr: string) => {
      const val = evaluateExpression(innerExpr, env);
      return String(val);
    });
  }

  const tokens = tokenizeExpr(trimmed);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseOr(): RuntimeValue {
    let left = parseAnd();
    while (peek()?.kind === 'op' && peek().value === '||') {
      consume();
      const right = parseAnd();
      left = Boolean(left) || Boolean(right);
    }
    return left;
  }

  function parseAnd(): RuntimeValue {
    let left = parseEquality();
    while (peek()?.kind === 'op' && peek().value === '&&') {
      consume();
      const right = parseEquality();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  function parseEquality(): RuntimeValue {
    let left = parseComparison();
    while (
      peek()?.kind === 'op' &&
      (peek().value === '==' || peek().value === '!=')
    ) {
      const op = consume().value;
      const right = parseComparison();
      left = op === '==' ? left === right : left !== right;
    }
    return left;
  }

  function parseComparison(): RuntimeValue {
    let left = parseAdditive();
    while (
      peek()?.kind === 'op' &&
      ['<', '<=', '>', '>='].includes(String(peek().value))
    ) {
      const op = consume().value;
      const right = parseAdditive();
      const l = Number(left);
      const r = Number(right);
      if (op === '<') left = l < r;
      else if (op === '<=') left = l <= r;
      else if (op === '>') left = l > r;
      else left = l >= r;
    }
    return left;
  }

  function parseAdditive(): RuntimeValue {
    let left = parseMultiplicative();
    while (
      peek()?.kind === 'op' &&
      (peek().value === '+' || peek().value === '-')
    ) {
      const op = consume().value;
      const right = parseMultiplicative();
      if (op === '+') {
        if (typeof left === 'string' || typeof right === 'string') {
          left = String(left) + String(right);
        } else {
          left = Number(left) + Number(right);
        }
      } else {
        left = Number(left) - Number(right);
      }
    }
    return left;
  }

  function parseMultiplicative(): RuntimeValue {
    let left = parseUnary();
    while (
      peek()?.kind === 'op' &&
      ['*', '/', '%', '//', '**'].includes(String(peek().value))
    ) {
      const op = consume().value;
      const right = parseUnary();
      const l = Number(left);
      const r = Number(right);
      if (op === '*') left = l * r;
      else if (op === '/') {
        if (r === 0) throw new Error('Pembagian dengan nol (division by zero).');
        left = l / r;
      } else if (op === '//') {
        if (r === 0) throw new Error('Pembagian dengan nol (division by zero).');
        left = Math.trunc(l / r);
      } else if (op === '%') {
        if (r === 0) throw new Error('Modulo dengan nol tidak diperbolehkan.');
        left = l % r;
      } else if (op === '**') {
        left = Math.pow(l, r);
      }
    }
    return left;
  }

  function parseUnary(): RuntimeValue {
    const tok = peek();
    if (tok?.kind === 'op' && (tok.value === '-' || tok.value === '+' || tok.value === '!')) {
      consume();
      const operand = parseUnary();
      if (tok.value === '-') return -Number(operand);
      if (tok.value === '+') return +Number(operand);
      return !Boolean(operand);
    }
    return parsePrimary();
  }

  function parsePrimary(): RuntimeValue {
    const tok = peek();
    if (!tok) throw new Error('Ekspresi tidak lengkap.');

    if (tok.kind === 'num' || tok.kind === 'str' || tok.kind === 'bool') {
      consume();
      return tok.value;
    }

    if (tok.kind === 'ident') {
      consume();
      // Built-in safe math helpers: abs, int, str, len
      if (peek()?.kind === 'paren' && peek().value === '(') {
        consume(); // '('
        const argVal = parseOr();
        if (peek()?.kind === 'paren' && peek().value === ')') consume();
        if (tok.value === 'abs') return Math.abs(Number(argVal));
        if (tok.value === 'int') return Math.trunc(Number(argVal));
        if (tok.value === 'str') return String(argVal);
        if (tok.value === 'len') return String(argVal).length;
        throw new Error(`Fungsi "${tok.value}()" belum didukung di interpreter mini.`);
      }

      if (!(tok.value in env)) {
        throw new Error(`Variabel "${tok.value}" belum dideklarasikan sebelum dipakai.`);
      }
      return env[tok.value];
    }

    if (tok.kind === 'paren' && tok.value === '(') {
      consume();
      const val = parseOr();
      if (peek()?.kind !== 'paren' || peek().value !== ')') {
        throw new Error('Kurung tutup ")" hilang pada ekspresi.');
      }
      consume();
      return val;
    }

    throw new Error(`Token tidak terduga dalam ekspresi: ${JSON.stringify(tok)}`);
  }

  const result = parseOr();
  if (pos < tokens.length) {
    const extra = tokens[pos];
    throw new Error(
      `Token tidak terduga "${'value' in extra ? String(extra.value) : ''}" di dalam ekspresi.`
    );
  }
  return result;
}

// ============================================================================
// AST NODES FOR STRUCTURED CONTROL FLOW
// ============================================================================

type Stmt =
  | { kind: 'assign'; line: number; raw: string; varName: string; varType?: string; expr: string; op: string }
  | { kind: 'incdec'; line: number; raw: string; varName: string; delta: 1 | -1 }
  | { kind: 'print'; line: number; raw: string; mode: 'printf' | 'cout' | 'python'; payload: string }
  | {
      kind: 'if';
      line: number;
      raw: string;
      branches: { line: number; raw: string; cond: string | null; body: Stmt[] }[];
    }
  | {
      kind: 'switch';
      line: number;
      raw: string;
      expr: string;
      fallthrough: boolean;
      cases: { line: number; raw: string; matchValue: string | null; body: Stmt[] }[];
    }
  | {
      kind: 'for-c';
      line: number;
      raw: string;
      initStmt: Stmt | null;
      cond: string;
      updateStmt: Stmt | null;
      body: Stmt[];
    }
  | {
      kind: 'for-py';
      line: number;
      raw: string;
      varName: string;
      rangeArgs: string[];
      body: Stmt[];
    }
  | { kind: 'while'; line: number; raw: string; cond: string; body: Stmt[] }
  | { kind: 'do-while'; line: number; condLine: number; raw: string; condRaw: string; cond: string; body: Stmt[] }
  | { kind: 'break'; line: number; raw: string }
  | { kind: 'continue'; line: number; raw: string }
  | { kind: 'return'; line: number; raw: string };

interface SourceLine {
  line: number;
  indent: number;
  text: string;
  raw: string;
}

function stripInlineComment(line: string, lang: Language): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    if (!inSingle && !inDouble) {
      if (lang === 'python' && ch === '#') return line.slice(0, i);
      if (lang !== 'python' && ch === '/' && line[i + 1] === '/') {
        return line.slice(0, i);
      }
    }
  }
  return line;
}

function splitTopLevelArgs(str: string, delimiter = ','): string[] {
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
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseSimpleStatement(
  text: string,
  line: number,
  raw: string,
  lang: Language
): Stmt | null {
  let cleaned = text.trim();
  if (!cleaned) return null;
  if (lang !== 'python' && cleaned.endsWith(';')) {
    cleaned = cleaned.slice(0, -1).trim();
  }
  if (!cleaned) return null;

  if (cleaned === 'break') return { kind: 'break', line, raw };
  if (cleaned === 'continue') return { kind: 'continue', line, raw };
  if (/^return\b/.test(cleaned)) return { kind: 'return', line, raw };

  // Print statements
  if (lang === 'python') {
    const pyPrint = cleaned.match(/^print\s*\((.*)\)$/);
    if (pyPrint) {
      return { kind: 'print', line, raw, mode: 'python', payload: pyPrint[1] };
    }
  } else {
    const cPrintf = cleaned.match(/^printf\s*\((.*)\)$/);
    if (cPrintf) {
      return { kind: 'print', line, raw, mode: 'printf', payload: cPrintf[1] };
    }
    const cppCout = cleaned.match(/^(?:std::)?cout\s*<<\s*(.+)$/);
    if (cppCout) {
      return { kind: 'print', line, raw, mode: 'cout', payload: cppCout[1] };
    }
  }

  // Increment / decrement: i++, ++i, i--, --i
  const incMatch = cleaned.match(/^(?:([a-zA-Z_]\w*)\s*(\+\+|--)|(\+\+|--)\s*([a-zA-Z_]\w*))$/);
  if (incMatch) {
    const varName = incMatch[1] || incMatch[4];
    const op = incMatch[2] || incMatch[3];
    return { kind: 'incdec', line, raw, varName, delta: op === '++' ? 1 : -1 };
  }

  // C/C++ typed declaration without initializer: char predikat;
  if (lang !== 'python') {
    const declOnly = cleaned.match(
      /^(?:const\s+)?(int|float|double|char\s*\*|char|bool|string|std::string)\s+([a-zA-Z_]\w*)$/
    );
    if (declOnly) {
      const vType = declOnly[1].replace(/\s+/g, '');
      const defaultVal =
        vType.includes('char') || vType.includes('string')
          ? '""'
          : vType === 'bool'
          ? 'false'
          : '0';
      return {
        kind: 'assign',
        line,
        raw,
        varType: vType,
        varName: declOnly[2],
        op: '=',
        expr: defaultVal,
      };
    }

    // Typed declaration with initializer: int x = 10; const char* status = "";
    const declInit = cleaned.match(
      /^(?:const\s+)?(int|float|double|char\s*\*|char|bool|string|std::string)\s+([a-zA-Z_]\w*)\s*=\s*(.+)$/
    );
    if (declInit) {
      return {
        kind: 'assign',
        line,
        raw,
        varType: declInit[1].replace(/\s+/g, ''),
        varName: declInit[2],
        op: '=',
        expr: declInit[3].trim(),
      };
    }
  }

  // Assignment / compound assignment: x = ..., x += ..., x -= ..., x *= ..., x /= ...
  const assignMatch = cleaned.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=|%=|=)\s*(.+)$/);
  if (assignMatch) {
    return {
      kind: 'assign',
      line,
      raw,
      varName: assignMatch[1],
      op: assignMatch[2],
      expr: assignMatch[3].trim(),
    };
  }

  throw new Error(`Baris ${line}: Sintaks "${cleaned}" tidak dikenali oleh interpreter.`);
}

// ============================================================================
// PYTHON INDENTATION PARSER
// ============================================================================

function parsePython(source: string): Stmt[] {
  const rawLines = source.split('\n');
  const lines: SourceLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const stripped = stripInlineComment(rawLines[i], 'python');
    const trimmed = stripped.trim();
    if (!trimmed) continue;
    const indent = stripped.match(/^\s*/)?.[0].replace(/\t/g, '    ').length ?? 0;
    lines.push({ line: i + 1, indent, text: trimmed, raw: rawLines[i].trim() });
  }

  let idx = 0;

  function parseBlock(minIndent: number): Stmt[] {
    const stmts: Stmt[] = [];
    while (idx < lines.length && lines[idx].indent >= minIndent) {
      const cur = lines[idx];

      // if / elif / else
      const ifMatch = cur.text.match(/^if\s+(.+):$/);
      if (ifMatch) {
        const branches: { line: number; raw: string; cond: string | null; body: Stmt[] }[] = [];
        idx++;
        const firstBody = parseChildBlock(cur.indent);
        branches.push({ line: cur.line, raw: cur.raw, cond: ifMatch[1].trim(), body: firstBody });

        while (idx < lines.length && lines[idx].indent === cur.indent) {
          const elifMatch = lines[idx].text.match(/^elif\s+(.+):$/);
          if (elifMatch) {
            const bLine = lines[idx];
            idx++;
            const bBody = parseChildBlock(cur.indent);
            branches.push({ line: bLine.line, raw: bLine.raw, cond: elifMatch[1].trim(), body: bBody });
            continue;
          }
          if (/^else\s*:$/.test(lines[idx].text)) {
            const bLine = lines[idx];
            idx++;
            const bBody = parseChildBlock(cur.indent);
            branches.push({ line: bLine.line, raw: bLine.raw, cond: null, body: bBody });
            break;
          }
          break;
        }
        stmts.push({ kind: 'if', line: cur.line, raw: cur.raw, branches });
        continue;
      }

      // match-case
      const matchStmt = cur.text.match(/^match\s+(.+):$/);
      if (matchStmt) {
        idx++;
        const cases: { line: number; raw: string; matchValue: string | null; body: Stmt[] }[] = [];
        const caseIndent = idx < lines.length ? lines[idx].indent : cur.indent + 4;
        while (idx < lines.length && lines[idx].indent >= caseIndent) {
          const cLine = lines[idx];
          const caseMatch = cLine.text.match(/^case\s+(.+):$/);
          if (!caseMatch) break;
          idx++;
          const cBody = parseChildBlock(cLine.indent);
          const pattern = caseMatch[1].trim();
          cases.push({
            line: cLine.line,
            raw: cLine.raw,
            matchValue: pattern === '_' ? null : pattern,
            body: cBody,
          });
        }
        stmts.push({
          kind: 'switch',
          line: cur.line,
          raw: cur.raw,
          expr: matchStmt[1].trim(),
          fallthrough: false,
          cases,
        });
        continue;
      }

      // for i in range(...)
      const forPy = cur.text.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\s*\((.+)\)\s*:$/);
      if (forPy) {
        idx++;
        const body = parseChildBlock(cur.indent);
        stmts.push({
          kind: 'for-py',
          line: cur.line,
          raw: cur.raw,
          varName: forPy[1],
          rangeArgs: splitTopLevelArgs(forPy[2]),
          body,
        });
        continue;
      }

      // while
      const whileMatch = cur.text.match(/^while\s+(.+):$/);
      if (whileMatch) {
        idx++;
        const body = parseChildBlock(cur.indent);
        stmts.push({
          kind: 'while',
          line: cur.line,
          raw: cur.raw,
          cond: whileMatch[1].trim(),
          body,
        });
        continue;
      }

      // Simple statement
      idx++;
      const s = parseSimpleStatement(cur.text, cur.line, cur.raw, 'python');
      if (s) stmts.push(s);
    }
    return stmts;
  }

  function parseChildBlock(parentIndent: number): Stmt[] {
    if (idx < lines.length && lines[idx].indent > parentIndent) {
      return parseBlock(lines[idx].indent);
    }
    return [];
  }

  return parseBlock(0);
}

// ============================================================================
// C / C++ BRACE-BASED PARSER
// ============================================================================

interface CLine {
  line: number;
  text: string;
  raw: string;
}

function stripCBlockComments(source: string): string[] {
  let out = '';
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  let inBlock = false;
  let inLine = false;

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false;
        i += 2;
      } else {
        if (ch === '\n') out += '\n';
        i++;
      }
      continue;
    }

    if (inLine) {
      if (ch === '\n') {
        inLine = false;
        out += '\n';
      }
      i++;
      continue;
    }

    if (inSingle) {
      out += ch;
      if (ch === '\\' && next !== undefined) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === "'") inSingle = false;
      i++;
      continue;
    }

    if (inDouble) {
      out += ch;
      if (ch === '\\' && next !== undefined) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === '"') inDouble = false;
      i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlock = true;
      i += 2;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLine = true;
      i += 2;
      continue;
    }
    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;

    out += ch;
    i++;
  }

  return out.split('\n');
}

function parseCpp(source: string, lang: Language): Stmt[] {
  const rawLines = source.split('\n');
  const commentStrippedLines = stripCBlockComments(source);
  const lines: CLine[] = [];

  for (let i = 0; i < commentStrippedLines.length; i++) {
    const stripped = commentStrippedLines[i].trim();
    if (!stripped) continue;
    // Skip preprocessor & namespace boilerplate
    if (
      stripped.startsWith('#include') ||
      stripped.startsWith('using namespace')
    ) {
      continue;
    }
    lines.push({ line: i + 1, text: stripped, raw: rawLines[i].trim() });
  }

  // If wrapped in int main() { ... }, unwrap main body
  let start = 0;
  let end = lines.length;
  if (
    lines.length > 0 &&
    /^(?:int|void)\s+main\s*\([^)]*\)\s*\{?$/.test(lines[0].text)
  ) {
    start = 1;
    if (lines[0].text.endsWith('{') && lines[lines.length - 1].text === '}') {
      end = lines.length - 1;
    } else if (lines[1]?.text === '{' && lines[lines.length - 1].text === '}') {
      start = 2;
      end = lines.length - 1;
    }
  }

  const slice = lines.slice(start, end);
  let idx = 0;

  function parseBracedBlock(): Stmt[] {
    const stmts: Stmt[] = [];
    while (idx < slice.length) {
      const t = slice[idx].text;
      if (t === '}' || t.startsWith('}')) {
        break;
      }
      const stmt = parseOneStmt();
      if (stmt) stmts.push(stmt);
    }
    return stmts;
  }

  function parseOneStmt(): Stmt | null {
    if (idx >= slice.length) return null;
    const cur = slice[idx];
    const t = cur.text;

    if (t === '{') {
      idx++;
      const block = parseBracedBlock();
      if (idx < slice.length && slice[idx].text === '}') idx++;
      return block[0] ?? null;
    }

    // if / else if / else
    const ifMatch = t.match(/^if\s*\((.+)\)\s*(\{)?(.*)$/);
    if (ifMatch) {
      const branches: { line: number; raw: string; cond: string | null; body: Stmt[] }[] = [];
      const cond = ifMatch[1].trim();
      const hasOpenBrace = Boolean(ifMatch[2]);
      const trailing = ifMatch[3].trim();
      idx++;
      let body: Stmt[] = [];
      if (hasOpenBrace) {
        if (trailing && trailing !== '}') {
          const inlineS = parseSimpleStatement(trailing.replace(/\}$/, ''), cur.line, cur.raw, lang);
          if (inlineS) body.push(inlineS);
          if (!trailing.endsWith('}')) {
            body = body.concat(parseBracedBlock());
            consumeClosingBraceIfStandalone();
          }
        } else if (!trailing.endsWith('}')) {
          body = parseBracedBlock();
          consumeClosingBraceIfStandalone();
        }
      } else if (trailing) {
        const s = parseSimpleStatement(trailing, cur.line, cur.raw, lang);
        if (s) body = [s];
      } else if (idx < slice.length && slice[idx].text === '{') {
        idx++;
        body = parseBracedBlock();
        consumeClosingBraceIfStandalone();
      } else {
        const single = parseOneStmt();
        if (single) body = [single];
      }

      branches.push({ line: cur.line, raw: cur.raw, cond, body });

      // Check for chained else if / else
      while (idx < slice.length) {
        const nextLine = slice[idx];
        const nextText = nextLine.text.replace(/^\}\s*/, '');
        const elseIfMatch = nextText.match(/^else\s+if\s*\((.+)\)\s*(\{)?(.*)$/);
        if (elseIfMatch) {
          idx++;
          let bBody: Stmt[] = [];
          const hasB = Boolean(elseIfMatch[2]);
          const tr = elseIfMatch[3].trim();
          if (hasB) {
            if (tr && tr !== '}') {
              const s = parseSimpleStatement(tr.replace(/\}$/, ''), nextLine.line, nextLine.raw, lang);
              if (s) bBody.push(s);
            }
            if (!tr.endsWith('}')) {
              bBody = bBody.concat(parseBracedBlock());
              consumeClosingBraceIfStandalone();
            }
          } else if (tr) {
            const s = parseSimpleStatement(tr, nextLine.line, nextLine.raw, lang);
            if (s) bBody = [s];
          } else {
            const single = parseOneStmt();
            if (single) bBody = [single];
          }
          branches.push({
            line: nextLine.line,
            raw: nextLine.raw,
            cond: elseIfMatch[1].trim(),
            body: bBody,
          });
          continue;
        }

        const elseMatch = nextText.match(/^else\s*(\{)?(.*)$/);
        if (elseMatch) {
          idx++;
          let bBody: Stmt[] = [];
          const hasB = Boolean(elseMatch[1]);
          const tr = elseMatch[2].trim();
          if (hasB) {
            if (tr && tr !== '}') {
              const s = parseSimpleStatement(tr.replace(/\}$/, ''), nextLine.line, nextLine.raw, lang);
              if (s) bBody.push(s);
            }
            if (!tr.endsWith('}')) {
              bBody = bBody.concat(parseBracedBlock());
              consumeClosingBraceIfStandalone();
            }
          } else if (tr) {
            const s = parseSimpleStatement(tr, nextLine.line, nextLine.raw, lang);
            if (s) bBody = [s];
          } else {
            const single = parseOneStmt();
            if (single) bBody = [single];
          }
          branches.push({
            line: nextLine.line,
            raw: nextLine.raw,
            cond: null,
            body: bBody,
          });
          break;
        }
        break;
      }

      return { kind: 'if', line: cur.line, raw: cur.raw, branches };
    }

    // switch (...) {
    const switchMatch = t.match(/^switch\s*\((.+)\)\s*\{?$/);
    if (switchMatch) {
      idx++;
      if (idx < slice.length && slice[idx].text === '{') idx++;
      const cases: { line: number; raw: string; matchValue: string | null; body: Stmt[] }[] = [];

      while (idx < slice.length && slice[idx].text !== '}') {
        const cLine = slice[idx];
        const caseM = cLine.text.match(/^case\s+([^:]+):(.*)$/);
        const defM = cLine.text.match(/^default\s*:(.*)$/);
        if (caseM || defM) {
          const matchVal = caseM ? caseM[1].trim() : null;
          const inlineBody = (caseM ? caseM[2] : defM![1]).trim();
          idx++;
          const body: Stmt[] = [];
          if (inlineBody) {
            const parts = splitTopLevelArgs(inlineBody, ';');
            for (const p of parts) {
              const s = parseSimpleStatement(p, cLine.line, cLine.raw, lang);
              if (s) body.push(s);
            }
          }
          while (
            idx < slice.length &&
            slice[idx].text !== '}' &&
            !/^case\s+/.test(slice[idx].text) &&
            !/^default\s*:/.test(slice[idx].text)
          ) {
            const s = parseOneStmt();
            if (s) body.push(s);
          }
          cases.push({ line: cLine.line, raw: cLine.raw, matchValue: matchVal, body });
        } else {
          idx++;
        }
      }
      if (idx < slice.length && slice[idx].text === '}') idx++;
      return {
        kind: 'switch',
        line: cur.line,
        raw: cur.raw,
        expr: switchMatch[1].trim(),
        fallthrough: true,
        cases,
      };
    }

    // for (init; cond; update) {
    const forMatch = t.match(/^for\s*\(([^;]*);([^;]*);([^)]*)\)\s*(\{)?$/);
    if (forMatch) {
      const initStmt = forMatch[1].trim()
        ? parseSimpleStatement(forMatch[1].trim(), cur.line, cur.raw, lang)
        : null;
      const cond = forMatch[2].trim() || 'true';
      const updateStmt = forMatch[3].trim()
        ? parseSimpleStatement(forMatch[3].trim(), cur.line, cur.raw, lang)
        : null;
      const hasBrace = Boolean(forMatch[4]);
      idx++;
      let body: Stmt[] = [];
      if (hasBrace) {
        body = parseBracedBlock();
        if (idx < slice.length && slice[idx].text === '}') idx++;
      } else if (idx < slice.length && slice[idx].text === '{') {
        idx++;
        body = parseBracedBlock();
        if (idx < slice.length && slice[idx].text === '}') idx++;
      } else {
        const single = parseOneStmt();
        if (single) body = [single];
      }
      return {
        kind: 'for-c',
        line: cur.line,
        raw: cur.raw,
        initStmt,
        cond,
        updateStmt,
        body,
      };
    }

    // while (cond) {
    const whileMatch = t.match(/^while\s*\((.+)\)\s*(\{)?$/);
    if (whileMatch) {
      const hasBrace = Boolean(whileMatch[2]);
      idx++;
      let body: Stmt[] = [];
      if (hasBrace) {
        body = parseBracedBlock();
        if (idx < slice.length && slice[idx].text === '}') idx++;
      } else if (idx < slice.length && slice[idx].text === '{') {
        idx++;
        body = parseBracedBlock();
        if (idx < slice.length && slice[idx].text === '}') idx++;
      } else {
        const single = parseOneStmt();
        if (single) body = [single];
      }
      return {
        kind: 'while',
        line: cur.line,
        raw: cur.raw,
        cond: whileMatch[1].trim(),
        body,
      };
    }

    // do { ... } while (cond);
    const doMatch = t.match(/^do\s*\{?$/);
    if (doMatch) {
      idx++;
      if (idx < slice.length && slice[idx].text === '{') idx++;
      const body = parseBracedBlock();
      let cond = 'false';
      let condLine = cur.line;
      let condRaw = '';
      if (idx < slice.length) {
        const wLine = slice[idx];
        const closeWhile = wLine.text.match(/^\}?\s*while\s*\((.+)\)\s*;?$/);
        if (closeWhile) {
          cond = closeWhile[1].trim();
          condLine = wLine.line;
          condRaw = wLine.raw;
          idx++;
        } else if (wLine.text === '}') {
          idx++;
          if (idx < slice.length) {
            const nextW = slice[idx].text.match(/^while\s*\((.+)\)\s*;?$/);
            if (nextW) {
              cond = nextW[1].trim();
              condLine = slice[idx].line;
              condRaw = slice[idx].raw;
              idx++;
            }
          }
        }
      }
      return {
        kind: 'do-while',
        line: cur.line,
        condLine,
        raw: cur.raw,
        condRaw,
        cond,
        body,
      };
    }

    // Simple statement
    idx++;
    return parseSimpleStatement(t, cur.line, cur.raw, lang);
  }

  function consumeClosingBraceIfStandalone() {
    if (idx < slice.length && slice[idx].text === '}') {
      idx++;
    }
  }

  const rootStmts: Stmt[] = [];
  while (idx < slice.length) {
    if (slice[idx].text === '}') {
      idx++;
      continue;
    }
    const s = parseOneStmt();
    if (s) rootStmts.push(s);
  }
  return rootStmts;
}

// ============================================================================
// STEP-BY-STEP INTERPRETER RUNTIME
// ============================================================================

const MAX_EXECUTION_STEPS = 120;

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {}

function formatValue(val: RuntimeValue): string {
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  return String(val);
}

function inferType(val: RuntimeValue, declared?: string): string {
  if (declared) return declared;
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'string') return val.length === 1 ? 'char/str' : 'str';
  return Number.isInteger(val) ? 'int' : 'float';
}

function formatPrintf(payload: string, env: Record<string, RuntimeValue>): string {
  const args = splitTopLevelArgs(payload);
  if (args.length === 0) return '';
  let fmt = String(evaluateExpression(args[0], env));
  let argIndex = 1;
  fmt = fmt.replace(/%(d|i|f|s|c|%)/g, (_, spec: string) => {
    if (spec === '%') return '%';
    if (argIndex >= args.length) return '';
    const v = evaluateExpression(args[argIndex++], env);
    return String(v);
  });
  return fmt.replace(/\n$/, '');
}

function formatCout(payload: string, env: Record<string, RuntimeValue>): string {
  // Split by << outside quotes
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
  if (cur.trim()) parts.push(cur.trim());

  return parts
    .map((p) => {
      if (p === 'endl' || p === 'std::endl') return '';
      return String(evaluateExpression(p, env));
    })
    .join('')
    .replace(/\n$/, '');
}

function formatPythonPrint(payload: string, env: Record<string, RuntimeValue>): string {
  const args = splitTopLevelArgs(payload);
  const printedParts: string[] = [];
  for (const a of args) {
    if (/^(end|sep)\s*=/.test(a)) continue;
    printedParts.push(String(evaluateExpression(a, env)));
  }
  return printedParts.join(' ');
}

export function runMiniInterpreter(
  source: string,
  lang: Language,
  inputOverrides?: Record<string, RuntimeValue>
): InterpreterResult {
  let ast: Stmt[];
  try {
    ast = lang === 'python' ? parsePython(source) : parseCpp(source, lang);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const lineMatch = msg.match(/Baris (\d+)/);
    return {
      success: false,
      error: {
        line: lineMatch ? Number(lineMatch[1]) : 1,
        message: msg,
      },
      steps: [],
      finalVariables: {},
      output: [],
    };
  }

  const env: Record<string, RuntimeValue> = {};
  const varTypes: Record<string, string> = {};
  const varOrder: string[] = [];
  const output: string[] = [];
  const steps: InterpreterStep[] = [];
  const overriddenOnce = new Set<string>();
  let truncated = false;

  const setVar = (name: string, val: RuntimeValue, declaredType?: string): string | undefined => {
    const prev = name in env ? formatValue(env[name]) : undefined;
    if (!varOrder.includes(name)) varOrder.push(name);
    env[name] = val;
    varTypes[name] = inferType(val, declaredType ?? varTypes[name]);
    return prev;
  };

  const snapshotVars = (changedVar?: string, prevVal?: string): InterpreterVariableState[] =>
    varOrder.map((name) => ({
      name,
      type: varTypes[name] ?? 'int',
      value: formatValue(env[name]),
      previousValue: name === changedVar ? prevVal : undefined,
      changed: name === changedVar,
    }));

  const recordStep = (
    line: number,
    codeLine: string,
    action: string,
    explanation: string,
    opts?: {
      changedVar?: string;
      prevVal?: string;
      conditionExpr?: string;
      conditionResult?: boolean;
    }
  ) => {
    if (steps.length >= MAX_EXECUTION_STEPS) {
      truncated = true;
      throw new Error('__MAX_STEPS__');
    }
    steps.push({
      stepNumber: steps.length + 1,
      lineNumber: line,
      codeLine,
      action,
      conditionExpr: opts?.conditionExpr,
      conditionResult: opts?.conditionResult,
      variables: snapshotVars(opts?.changedVar, opts?.prevVal),
      output: [...output],
      explanation,
    });
  };

  function execBlock(stmts: Stmt[]) {
    for (const stmt of stmts) {
      execStmt(stmt);
    }
  }

  function execStmt(stmt: Stmt) {
    switch (stmt.kind) {
      case 'assign': {
        let newVal: RuntimeValue;
        if (
          stmt.op === '=' &&
          inputOverrides &&
          stmt.varName in inputOverrides &&
          !overriddenOnce.has(stmt.varName)
        ) {
          newVal = inputOverrides[stmt.varName];
          overriddenOnce.add(stmt.varName);
        } else {
          const rhs = evaluateExpression(stmt.expr, env);
          if (stmt.op === '=') {
            newVal = rhs;
          } else {
            const cur = env[stmt.varName];
            if (cur === undefined) {
              throw new Error(`Baris ${stmt.line}: Variabel "${stmt.varName}" belum punya nilai awal.`);
            }
            if (stmt.op === '+=') {
              newVal =
                typeof cur === 'string' || typeof rhs === 'string'
                  ? String(cur) + String(rhs)
                  : Number(cur) + Number(rhs);
            } else if (stmt.op === '-=') newVal = Number(cur) - Number(rhs);
            else if (stmt.op === '*=') newVal = Number(cur) * Number(rhs);
            else if (stmt.op === '/=') newVal = Number(cur) / Number(rhs);
            else newVal = Number(cur) % Number(rhs);
          }
        }
        const prev = setVar(stmt.varName, newVal, stmt.varType);
        recordStep(
          stmt.line,
          stmt.raw,
          prev === undefined ? 'Deklarasi Variabel' : 'Ubah Nilai Variabel',
          prev === undefined
            ? `Variabel ${stmt.varName} dibuat dengan nilai ${formatValue(newVal)}.`
            : `Variabel ${stmt.varName} diperbarui dari ${prev} menjadi ${formatValue(newVal)}.`,
          { changedVar: stmt.varName, prevVal: prev }
        );
        break;
      }

      case 'incdec': {
        if (!(stmt.varName in env)) {
          throw new Error(`Baris ${stmt.line}: Variabel "${stmt.varName}" belum dideklarasikan.`);
        }
        const prevNum = Number(env[stmt.varName]);
        const nextNum = prevNum + stmt.delta;
        const prev = setVar(stmt.varName, nextNum);
        recordStep(
          stmt.line,
          stmt.raw,
          stmt.delta > 0 ? 'Increment (+1)' : 'Decrement (-1)',
          `Nilai ${stmt.varName} berubah dari ${prevNum} menjadi ${nextNum}.`,
          { changedVar: stmt.varName, prevVal: prev }
        );
        break;
      }

      case 'print': {
        let text = '';
        if (stmt.mode === 'printf') text = formatPrintf(stmt.payload, env);
        else if (stmt.mode === 'cout') text = formatCout(stmt.payload, env);
        else text = formatPythonPrint(stmt.payload, env);
        output.push(text);
        recordStep(
          stmt.line,
          stmt.raw,
          'Output Konsol',
          `Mencetak "${text}" ke layar konsol.`
        );
        break;
      }

      case 'if': {
        for (const branch of stmt.branches) {
          if (branch.cond === null) {
            recordStep(
              branch.line,
              branch.raw,
              'Cabang Else',
              'Semua kondisi sebelumnya bernilai SALAH, masuk ke blok else.'
            );
            execBlock(branch.body);
            break;
          }
          const condRes = Boolean(evaluateExpression(branch.cond, env));
          recordStep(
            branch.line,
            branch.raw,
            'Evaluasi Kondisi',
            condRes
              ? `Kondisi (${branch.cond}) bernilai BENAR. Masuk ke blok percabangan ini.`
              : `Kondisi (${branch.cond}) bernilai SALAH. Lewati blok ini.`,
            { conditionExpr: branch.cond, conditionResult: condRes }
          );
          if (condRes) {
            execBlock(branch.body);
            break;
          }
        }
        break;
      }

      case 'switch': {
        const target = evaluateExpression(stmt.expr, env);
        recordStep(
          stmt.line,
          stmt.raw,
          'Evaluasi Switch/Match',
          `Mencocokkan nilai ${stmt.expr} = ${formatValue(target)} dengan daftar case.`
        );
        let matchedIndex = -1;
        let defaultIndex = -1;
        for (let i = 0; i < stmt.cases.length; i++) {
          const c = stmt.cases[i];
          if (c.matchValue === null) {
            defaultIndex = i;
          } else {
            const cVal = evaluateExpression(c.matchValue, env);
            if (cVal === target) {
              matchedIndex = i;
              break;
            }
          }
        }
        const startIdx = matchedIndex !== -1 ? matchedIndex : defaultIndex;
        if (startIdx !== -1) {
          try {
            for (let i = startIdx; i < stmt.cases.length; i++) {
              const c = stmt.cases[i];
              const isFallthrough = i > startIdx;
              recordStep(
                c.line,
                c.raw,
                isFallthrough ? 'Fall-Through Case' : c.matchValue === null ? 'Blok Default' : `Cocok Case ${c.matchValue}`,
                isFallthrough
                  ? 'Tanpa break, eksekusi jatuh (fall-through) ke case berikutnya!'
                  : c.matchValue === null
                  ? 'Tidak ada case cocok, menjalankan blok default / case _.'
                  : `Nilai cocok dengan case ${c.matchValue}.`
              );
              execBlock(c.body);
              if (!stmt.fallthrough) break; // Python match-case stops automatically
            }
          } catch (sig) {
            if (!(sig instanceof BreakSignal)) throw sig;
          }
        }
        break;
      }

      case 'for-c': {
        if (stmt.initStmt) execStmt(stmt.initStmt);
        try {
          while (true) {
            const condRes = Boolean(evaluateExpression(stmt.cond, env));
            recordStep(
              stmt.line,
              stmt.raw,
              'Cek Kondisi For',
              condRes
                ? `Kondisi (${stmt.cond}) BENAR. Menjalankan badan perulangan.`
                : `Kondisi (${stmt.cond}) SALAH. Keluar dari perulangan for.`,
              { conditionExpr: stmt.cond, conditionResult: condRes }
            );
            if (!condRes) break;
            try {
              execBlock(stmt.body);
            } catch (sig) {
              if (sig instanceof ContinueSignal) {
                // proceed to update
              } else {
                throw sig;
              }
            }
            if (stmt.updateStmt) execStmt(stmt.updateStmt);
          }
        } catch (sig) {
          if (!(sig instanceof BreakSignal)) throw sig;
        }
        break;
      }

      case 'for-py': {
        const evalArgs = stmt.rangeArgs.map((a) => Number(evaluateExpression(a, env)));
        let start = 0;
        let stop = 0;
        let step = 1;
        if (evalArgs.length === 1) {
          stop = evalArgs[0];
        } else if (evalArgs.length === 2) {
          start = evalArgs[0];
          stop = evalArgs[1];
        } else {
          start = evalArgs[0];
          stop = evalArgs[1];
          step = evalArgs[2];
        }
        if (step === 0) {
          throw new Error(`Baris ${stmt.line}: Nilai langkah (step) range() tidak boleh 0.`);
        }
        try {
          for (
            let val = start;
            step > 0 ? val < stop : val > stop;
            val += step
          ) {
            const prev = setVar(stmt.varName, val, 'int');
            recordStep(
              stmt.line,
              stmt.raw,
              'Iterasi For Range',
              `Mengambil nilai berikutnya dari range: ${stmt.varName} = ${val} (syarat ${val} ${step > 0 ? '<' : '>'} ${stop} BENAR).`,
              {
                changedVar: stmt.varName,
                prevVal: prev,
                conditionExpr: `${val} ${step > 0 ? '<' : '>'} ${stop}`,
                conditionResult: true,
              }
            );
            try {
              execBlock(stmt.body);
            } catch (sig) {
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
          }
          recordStep(
            stmt.line,
            stmt.raw,
            'Selesai For Range',
            `Semua angka dalam range(${evalArgs.join(', ')}) telah selesai ditelusuri.`,
            { conditionExpr: 'range selesai', conditionResult: false }
          );
        } catch (sig) {
          if (!(sig instanceof BreakSignal)) throw sig;
        }
        break;
      }

      case 'while': {
        try {
          while (true) {
            const condRes = Boolean(evaluateExpression(stmt.cond, env));
            recordStep(
              stmt.line,
              stmt.raw,
              'Cek Kondisi While',
              condRes
                ? `Kondisi (${stmt.cond}) BENAR. Masuk ke badan while.`
                : `Kondisi (${stmt.cond}) SALAH. Perulangan while berhenti.`,
              { conditionExpr: stmt.cond, conditionResult: condRes }
            );
            if (!condRes) break;
            try {
              execBlock(stmt.body);
            } catch (sig) {
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
          }
        } catch (sig) {
          if (!(sig instanceof BreakSignal)) throw sig;
        }
        break;
      }

      case 'do-while': {
        try {
          while (true) {
            recordStep(
              stmt.line,
              stmt.raw,
              'Masuk Blok Do',
              'Menjalankan badan do-while terlebih dahulu sebelum mengecek kondisi.'
            );
            try {
              execBlock(stmt.body);
            } catch (sig) {
              if (!(sig instanceof ContinueSignal)) throw sig;
            }
            const condRes = Boolean(evaluateExpression(stmt.cond, env));
            recordStep(
              stmt.condLine,
              stmt.condRaw || `while (${stmt.cond});`,
              'Cek Kondisi Post-Test',
              condRes
                ? `Kondisi (${stmt.cond}) BENAR. Ulangi dari blok do.`
                : `Kondisi (${stmt.cond}) SALAH. Keluar dari do-while.`,
              { conditionExpr: stmt.cond, conditionResult: condRes }
            );
            if (!condRes) break;
          }
        } catch (sig) {
          if (!(sig instanceof BreakSignal)) throw sig;
        }
        break;
      }

      case 'break':
        recordStep(stmt.line, stmt.raw, 'Perintah Break', 'Keluar seketika dari blok perulangan atau switch.');
        throw new BreakSignal();

      case 'continue':
        recordStep(stmt.line, stmt.raw, 'Perintah Continue', 'Melompat langsung ke iterasi perulangan berikutnya.');
        throw new ContinueSignal();

      case 'return':
        recordStep(stmt.line, stmt.raw, 'Selesai (Return)', 'Program selesai dieksekusi dan mengembalikan kontrol.');
        throw new ReturnSignal();
    }
  }

  try {
    execBlock(ast);
  } catch (err) {
    if (err instanceof ReturnSignal) {
      // normal termination
    } else if (err instanceof Error && err.message === '__MAX_STEPS__') {
      // truncated safely
    } else {
      const msg = err instanceof Error ? err.message : String(err);
      const lineMatch = msg.match(/Baris (\d+)/);
      return {
        success: false,
        error: {
          line: lineMatch ? Number(lineMatch[1]) : 1,
          message: msg,
        },
        steps,
        finalVariables: { ...env },
        output: [...output],
      };
    }
  }

  return {
    success: true,
    steps,
    finalVariables: { ...env },
    output,
    truncated,
  };
}

// ============================================================================
// AUTOMATED UNIT TEST RUNNER FOR INTERACTIVE LKPD
// ============================================================================

export function runCodingUnitTests(
  source: string,
  lang: Language,
  tests: CodingUnitTestCase[]
): UnitTestOutcome[] {
  return tests.map((tc) => {
    const inputsSummary = Object.entries(tc.inputOverrides)
      .map(([k, v]) => `${k} = ${v}`)
      .join(', ');

    const expectedParts: string[] = [];
    if (tc.expectedVariables) {
      Object.entries(tc.expectedVariables).forEach(([k, v]) =>
        expectedParts.push(`${k} = ${v}`)
      );
    }
    if (tc.expectedOutputContains) {
      expectedParts.push(`Output memuat: "${tc.expectedOutputContains.join('", "')}"`);
    }
    if (tc.expectedOutputExact) {
      expectedParts.push(`Output tepat: [${tc.expectedOutputExact.join(' | ')}]`);
    }
    const expectedSummary = expectedParts.join(' · ') || 'Eksekusi tanpa error';

    const res = runMiniInterpreter(source, lang, tc.inputOverrides);

    if (!res.success) {
      return {
        testId: tc.id,
        name: tc.name,
        description: tc.description,
        passed: false,
        inputsSummary,
        expectedSummary,
        actualSummary: 'Gagal dijalankan (Error sintaks/runtime)',
        errorMessage: res.error?.message,
      };
    }

    if (res.truncated) {
      return {
        testId: tc.id,
        name: tc.name,
        description: tc.description,
        passed: false,
        inputsSummary,
        expectedSummary,
        actualSummary: 'Dihentikan otomatis (>120 langkah — indikasi infinite loop)',
        errorMessage: 'Periksa kembali kondisi berhenti atau pembaruan variabel di dalam loop.',
      };
    }

    let passed = true;
    const actualParts: string[] = [];

    if (tc.expectedVariables) {
      for (const [k, expectedVal] of Object.entries(tc.expectedVariables)) {
        const actualVal = res.finalVariables[k];
        actualParts.push(`${k} = ${actualVal !== undefined ? actualVal : '(tidak ditemukan)'}`);
        if (String(actualVal).trim().toLowerCase() !== String(expectedVal).trim().toLowerCase()) {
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
        res.output.some((line, i) => line.trim() !== tc.expectedOutputExact![i].trim())
      ) {
        passed = false;
      }
    }

    return {
      testId: tc.id,
      name: tc.name,
      description: tc.description,
      passed,
      inputsSummary,
      expectedSummary,
      actualSummary: actualParts.join(' · ') || 'Selesai',
    };
  });
}
