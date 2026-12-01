import {
  CompileDiagnostic,
  InterpreterStep,
  RuntimeValue,
  StrictCompileResult,
} from '../types/lab';

export type PyodideLoadStatus = 'idle' | 'loading' | 'ready' | 'fallback';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    delete: (key: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_VERSION = '0.27.4';
const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const PYODIDE_SCRIPT_URL = `${PYODIDE_BASE_URL}pyodide.js`;
const PYODIDE_LOAD_TIMEOUT_MS = 22000;

let pyodidePromise: Promise<PyodideInstance> | null = null;
let pyodideStatus: PyodideLoadStatus = 'idle';
const statusListeners = new Set<(status: PyodideLoadStatus) => void>();

function setPyodideStatus(next: PyodideLoadStatus) {
  pyodideStatus = next;
  statusListeners.forEach((fn) => fn(next));
}

export function getPyodideStatus(): PyodideLoadStatus {
  return pyodideStatus;
}

export function subscribePyodideStatus(
  listener: (status: PyodideLoadStatus) => void
): () => void {
  statusListeners.add(listener);
  listener(pyodideStatus);
  return () => {
    statusListeners.delete(listener);
  };
}

function loadScript(src: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      reject(new Error('Lingkungan browser tidak tersedia.'));
      return;
    }
    if (window.loadPyodide) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`
    );
    const timer = window.setTimeout(() => {
      reject(new Error('Waktu muat Pyodide CDN habis.'));
    }, timeoutMs);

    const onLoad = () => {
      window.clearTimeout(timer);
      resolve();
    };
    const onError = () => {
      window.clearTimeout(timer);
      reject(new Error('Gagal mengunduh skrip Pyodide dari CDN.'));
    };

    if (existing) {
      existing.addEventListener('load', onLoad, { once: true });
      existing.addEventListener('error', onError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    document.head.appendChild(script);
  });
}

export async function ensurePyodideLoaded(): Promise<PyodideInstance | null> {
  if (typeof window === 'undefined') return null;

  if (!pyodidePromise) {
    setPyodideStatus('loading');
    pyodidePromise = (async () => {
      await loadScript(PYODIDE_SCRIPT_URL, PYODIDE_LOAD_TIMEOUT_MS);
      if (!window.loadPyodide) {
        throw new Error('Fungsi loadPyodide tidak ditemukan.');
      }
      const instance = await window.loadPyodide({
        indexURL: PYODIDE_BASE_URL,
      });
      setPyodideStatus('ready');
      return instance;
    })().catch((err) => {
      pyodidePromise = null;
      setPyodideStatus('fallback');
      throw err;
    });
  }

  try {
    return await pyodidePromise;
  } catch {
    return null;
  }
}

export function getPythonTroubleshootingTip(
  errorType: string,
  errorMsg: string
): string {
  const lower = errorMsg.toLowerCase();

  if (errorType === 'IndentationError' || errorType === 'TabError') {
    if (lower.includes('expected an indented block')) {
      return 'Setelah tanda titik dua ":" pada if/elif/else/for/while/match, baris di bawahnya WAJIB menjorok ke dalam (4 spasi).';
    }
    if (lower.includes('unexpected indent')) {
      return 'Baris ini menjorok terlalu jauh ke dalam tanpa diawali blok if/for/while. Sejajarkan spasi dengan baris sebelumnya.';
    }
    if (lower.includes('unindent does not match')) {
      return 'Jumlah spasi indentasi tidak konsisten. Gunakan selalu kelipatan 4 spasi secara konsisten.';
    }
    return 'Periksa kerapian spasi (indentasi) pada awal baris. Di Python, indentasi menentukan blok kode.';
  }

  if (errorType === 'SyntaxError') {
    if (lower.includes("expected ':'")) {
      return 'Pernyataan if, elif, else, for, while, match, dan case di Python wajib diakhiri tanda titik dua ":".';
    }
    if (lower.includes('unterminated string')) {
      return 'Ada tanda kutip (" atau \') yang belum ditutup di akhir teks string.';
    }
    if (lower.includes('was never closed')) {
      return 'Ada tanda kurung buka "(", "[", atau "{" yang belum memiliki pasangan kurung tutup.';
    }
    if (lower.includes('cannot assign') || lower.includes('maybe you meant \'==\'')) {
      return 'Gunakan "==" untuk membandingkan dua nilai dalam kondisi, bukan "=" (penugasan).';
    }
    return 'Periksa penulisan kata kunci Python (if/elif/else/for/while), tanda titik dua ":", kurung, atau pastikan tidak menulis sintaks C/C++ seperti "{", "}", atau "else if".';
  }

  if (errorType === 'NameError') {
    const match = errorMsg.match(/name '([^']+)' is not defined/);
    const varName = match ? match[1] : '';
    if (varName === 'true' || varName === 'false') {
      return `Di Python, nilai boolean ditulis dengan huruf kapital di awal: "${varName === 'true' ? 'True' : 'False'}".`;
    }
    if (varName) {
      return `Variabel atau fungsi "${varName}" belum dibuat sebelum dipakai, atau ada salah ketik (Python membedakan huruf besar dan kecil).`;
    }
    return 'Variabel belum diberi nilai awal sebelum dipakai, atau terdapat typo pada nama variabel/fungsi.';
  }

  if (errorType === 'TypeError') {
    return 'Terjadi operasi antara tipe data yang tidak cocok (misalnya menjumlahkan teks string dengan angka int tanpa konversi str() atau int()).';
  }

  if (errorType === 'ZeroDivisionError') {
    return 'Program mencoba membagi atau menghitung modulo dengan angka 0. Pastikan pembagi tidak bernilai 0.';
  }

  if (errorType === 'ValueError') {
    return 'Nilai argumen yang diberikan tidak valid untuk fungsi tersebut (misalnya step pada range() bernilai 0 atau konversi int() gagal).';
  }

  if (errorType === 'IndexError') {
    return 'Indeks yang diakses melebihi batas panjang data.';
  }

  return 'Periksa kembali baris yang ditandai pada pesan error Python di atas, lalu uji ulang.';
}

const PY_TRACER_HARNESS = `
import ast
import io
import json
import sys

def __lab_run__(source_code, overrides_json):
    source_lines = source_code.splitlines()
    overrides = json.loads(overrides_json) if overrides_json else {}

    # Phase 1: Native CPython syntax & AST compilation
    try:
        tree = ast.parse(source_code, filename="main.py", mode="exec")
    except SyntaxError as exc:
        lineno = exc.lineno or 1
        col = exc.offset or None
        err_type = type(exc).__name__
        code_line = source_lines[lineno - 1] if 1 <= lineno <= len(source_lines) else (exc.text or "").rstrip("\\n")
        return json.dumps({
            "success": False,
            "errorType": err_type,
            "line": lineno,
            "column": col,
            "codeLine": code_line,
            "message": f'File "main.py", line {lineno}: {err_type}: {exc.msg}',
            "rawMsg": str(exc.msg),
            "steps": [],
            "finalVariables": {},
            "output": [],
            "truncated": False,
        })

    # Optional Phase 1b: Apply AST overrides on first top-level assignment for unit testing
    if overrides:
        remaining = dict(overrides)
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                var_name = node.targets[0].id
                if var_name in remaining:
                    node.value = ast.Constant(value=remaining.pop(var_name))
            elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
                var_name = node.target.id
                if var_name in remaining:
                    node.value = ast.Constant(value=remaining.pop(var_name))
        if remaining:
            injected = []
            for k, v in remaining.items():
                assign_node = ast.Assign(
                    targets=[ast.Name(id=k, ctx=ast.Store())],
                    value=ast.Constant(value=v),
                )
                ast.fix_missing_locations(assign_node)
                injected.append(assign_node)
            tree.body = injected + tree.body
        ast.fix_missing_locations(tree)

    try:
        compiled = compile(tree, "main.py", "exec")
    except SyntaxError as exc:
        lineno = exc.lineno or 1
        col = exc.offset or None
        err_type = type(exc).__name__
        code_line = source_lines[lineno - 1] if 1 <= lineno <= len(source_lines) else ""
        return json.dumps({
            "success": False,
            "errorType": err_type,
            "line": lineno,
            "column": col,
            "codeLine": code_line,
            "message": f'File "main.py", line {lineno}: {err_type}: {exc.msg}',
            "rawMsg": str(exc.msg),
            "steps": [],
            "finalVariables": {},
            "output": [],
            "truncated": False,
        })

    # Phase 2: Traced execution with loop guard
    MAX_STEPS = 160
    steps = []
    stdout_buf = io.StringIO()
    prev_vars = {}
    var_order = []
    truncated = False

    class _LoopGuardExceeded(Exception):
        pass

    def _serialize_val(val):
        if isinstance(val, bool):
            return "True" if val else "False"
        return str(val)

    def _to_runtime_val(val):
        if isinstance(val, (bool, int, float, str)):
            return val
        return str(val)

    def _snapshot_vars(local_ns):
        nonlocal prev_vars
        cur = {}
        for k, v in local_ns.items():
            if k.startswith("__"):
                continue
            if callable(v) or isinstance(v, type):
                continue
            cur[k] = (_serialize_val(v), type(v).__name__)
            if k not in var_order:
                var_order.append(k)
        result = []
        changed_names = []
        for name in var_order:
            if name not in cur:
                continue
            val_str, type_name = cur[name]
            prev_val = prev_vars.get(name)
            is_changed = prev_val != val_str
            if is_changed:
                changed_names.append(f"{name} = {val_str}")
            result.append({
                "name": name,
                "type": type_name,
                "value": val_str,
                "previousValue": prev_val if is_changed else None,
                "changed": is_changed,
            })
        prev_vars = {k: v[0] for k, v in cur.items()}
        return result, changed_names

    def _classify_line(raw_line):
        stripped = raw_line.strip()
        if stripped.startswith(("if ", "elif ")):
            return ("Evaluasi Kondisi", f"Mengevaluasi kondisi percabangan: {stripped}")
        if stripped.startswith("else:"):
            return ("Cabang Else", "Masuk ke blok else karena kondisi sebelumnya bernilai False.")
        if stripped.startswith("match "):
            return ("Evaluasi Match", f"Mencocokkan nilai ekspresi pada: {stripped}")
        if stripped.startswith("case "):
            return ("Cabang Case", f"Memeriksa pola cabang: {stripped}")
        if stripped.startswith("for "):
            return ("Iterasi For", f"Menjalankan iterasi perulangan: {stripped}")
        if stripped.startswith("while "):
            return ("Cek Kondisi While", f"Memeriksa kondisi perulangan: {stripped}")
        if stripped.startswith("print("):
            return ("Output Konsol", f"Menjalankan perintah cetak: {stripped}")
        if stripped == "break":
            return ("Perintah Break", "Menghentikan perulangan dengan break.")
        if stripped == "continue":
            return ("Perintah Continue", "Melompat langsung ke iterasi berikutnya.")
        return ("Eksekusi Baris", f"Menjalankan perintah: {stripped}")

    pending = [None]

    def _flush_pending(local_ns):
        if pending[0] is None:
            return
        lineno, code_line = pending[0]
        pending[0] = None
        if len(steps) >= MAX_STEPS:
            nonlocal truncated
            truncated = True
            raise _LoopGuardExceeded()
        vars_snap, changed = _snapshot_vars(local_ns)
        out_text = stdout_buf.getvalue()
        out_lines = out_text.splitlines() if out_text else []
        action, base_expl = _classify_line(code_line)
        if changed:
            expl = f"{base_expl} Perubahan memori: {', '.join(changed)}."
        else:
            expl = base_expl
        steps.append({
            "stepNumber": len(steps) + 1,
            "lineNumber": lineno,
            "codeLine": code_line.strip(),
            "action": action,
            "variables": vars_snap,
            "output": out_lines,
            "explanation": expl,
        })

    def _trace(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event == "line":
            _flush_pending(frame.f_locals)
            lineno = frame.f_lineno
            code_line = source_lines[lineno - 1] if 1 <= lineno <= len(source_lines) else ""
            pending[0] = (lineno, code_line)
        elif event == "return":
            _flush_pending(frame.f_locals)
        return _trace

    exec_ns = {"__name__": "__main__"}
    old_stdout = sys.stdout
    sys.stdout = stdout_buf
    sys.settrace(_trace)
    runtime_error = None
    try:
        exec(compiled, exec_ns, exec_ns)
    except _LoopGuardExceeded:
        truncated = True
    except Exception as exc:
        tb = exc.__traceback__
        lineno = 1
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "main.py":
                lineno = tb.tb_lineno
            tb = tb.tb_next
        err_type = type(exc).__name__
        code_line = source_lines[lineno - 1] if 1 <= lineno <= len(source_lines) else ""
        runtime_error = {
            "errorType": err_type,
            "line": lineno,
            "column": None,
            "codeLine": code_line,
            "message": f'File "main.py", line {lineno}: {err_type}: {exc}',
            "rawMsg": str(exc),
        }
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout

    final_vars = {}
    for k, v in exec_ns.items():
        if k.startswith("__") or callable(v) or isinstance(v, type):
            continue
        final_vars[k] = _to_runtime_val(v)

    out_lines = stdout_buf.getvalue().splitlines() if stdout_buf.getvalue() else []

    if runtime_error is not None:
        return json.dumps({
            "success": False,
            "errorType": runtime_error["errorType"],
            "line": runtime_error["line"],
            "column": runtime_error["column"],
            "codeLine": runtime_error["codeLine"],
            "message": runtime_error["message"],
            "rawMsg": runtime_error["rawMsg"],
            "steps": steps,
            "finalVariables": final_vars,
            "output": out_lines,
            "truncated": truncated,
        })

    return json.dumps({
        "success": True,
        "steps": steps,
        "finalVariables": final_vars,
        "output": out_lines,
        "truncated": truncated,
    })
`;

let harnessInstalled = false;

interface PyodideRawResponse {
  success: boolean;
  errorType?: string;
  line?: number;
  column?: number | null;
  codeLine?: string;
  message?: string;
  rawMsg?: string;
  steps: InterpreterStep[];
  finalVariables: Record<string, RuntimeValue>;
  output: string[];
  truncated?: boolean;
}

export async function runPythonWithPyodide(
  source: string,
  inputOverrides?: Record<string, RuntimeValue>
): Promise<StrictCompileResult | null> {
  const startMs = performance.now();
  const pyodide = await ensurePyodideLoaded();
  if (!pyodide) return null;

  try {
    if (!harnessInstalled) {
      await pyodide.runPythonAsync(PY_TRACER_HARNESS);
      harnessInstalled = true;
    }

    pyodide.globals.set('__lab_source__', source);
    pyodide.globals.set(
      '__lab_overrides__',
      inputOverrides ? JSON.stringify(inputOverrides) : ''
    );
    const jsonResult = String(
      await pyodide.runPythonAsync(
        '__lab_run__(__lab_source__, __lab_overrides__)'
      )
    );
    pyodide.globals.delete('__lab_source__');
    pyodide.globals.delete('__lab_overrides__');

    const parsed = JSON.parse(jsonResult) as PyodideRawResponse;
    const durationMs = Math.max(1, Math.round(performance.now() - startMs));

    if (!parsed.success) {
      const errType = parsed.errorType ?? 'SyntaxError';
      const rawMsg = parsed.rawMsg ?? parsed.message ?? 'Kesalahan Python';
      const diag: CompileDiagnostic = {
        severity: 'error',
        line: parsed.line ?? 1,
        column: parsed.column ?? undefined,
        codeLine: parsed.codeLine ?? '',
        message: parsed.message ?? `${errType}: ${rawMsg}`,
        troubleshootingTip: getPythonTroubleshootingTip(errType, rawMsg),
      };
      return {
        success: false,
        engine: 'pyodide-wasm',
        engineLabel: `CPython ${PYODIDE_VERSION} (Pyodide WASM)`,
        diagnostics: [diag],
        steps: parsed.steps ?? [],
        finalVariables: parsed.finalVariables ?? {},
        output: parsed.output ?? [],
        truncated: parsed.truncated,
        durationMs,
      };
    }

    const diagnostics: CompileDiagnostic[] = [];
    if (parsed.truncated) {
      diagnostics.push({
        severity: 'warning',
        line: parsed.steps[parsed.steps.length - 1]?.lineNumber ?? 1,
        codeLine: parsed.steps[parsed.steps.length - 1]?.codeLine ?? '',
        message:
          'RuntimeWarning: Eksekusi dihentikan otomatis setelah 160 langkah (indikasi infinite loop).',
        troubleshootingTip:
          'Periksa kondisi while atau pembaruan variabel pencacah di dalam loop agar perulangan bisa mencapai kondisi berhenti.',
      });
    }

    return {
      success: true,
      engine: 'pyodide-wasm',
      engineLabel: `CPython ${PYODIDE_VERSION} (Pyodide WASM)`,
      diagnostics,
      steps: parsed.steps ?? [],
      finalVariables: parsed.finalVariables ?? {},
      output: parsed.output ?? [],
      truncated: parsed.truncated,
      durationMs,
    };
  } catch {
    return null;
  }
}
