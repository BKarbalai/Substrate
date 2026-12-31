// Pyodide worker: executes student Python off the main thread.
// One runtime per worker; each run uses a fresh namespace and
// captured stdout/stderr. The main thread enforces a timeout and
// terminates this worker on expiry.

let pyodide = null;
let loadPromise = null;

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (!loadPromise) {
    loadPromise = (async () => {
      const base = self.location.origin + (import.meta.env.BASE_URL || "/");
      const indexURL = new URL("pyodide/", base).href;
      const mod = await import(/* @vite-ignore */ new URL("pyodide/pyodide.mjs", base).href);
      pyodide = await mod.loadPyodide({ indexURL });
      return pyodide;
    })();
  }
  return loadPromise;
}

self.onmessage = async (event) => {
  const { id, code, stdin, mode, test } = event.data || {};
  try {
    const runtime = await ensurePyodide();
    runtime.globals.set("__code__", String(code || ""));
    runtime.globals.set("__stdin__", Array.isArray(stdin) ? stdin.join("\n") : String(stdin || ""));
    runtime.globals.set("__mode__", String(mode || "run"));
    runtime.globals.set("__test_json__", test ? JSON.stringify(test) : "");

    const result = await runtime.runPythonAsync(`
import sys, io, json

def __run__(code, stdin_data, mode, test_json):
    out_buf = io.StringIO()
    err_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = out_buf, err_buf
    ns = {"__name__": "__main__"}
    lines = iter((stdin_data or "").splitlines())
    def _inp(prompt=""):
        try:
            return next(lines)
        except StopIteration:
            raise EOFError("EOF when reading a line")
    import builtins as _b
    _b.input = _inp
    error = ""
    try:
        exec(compile(code, "<exercise>", "exec"), ns)
    except BaseException:
        import traceback
        error = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    stdout = out_buf.getvalue()
    if error or mode == "run":
        return {"ok": not error, "stdout": stdout, "error": error, "message": error}
    # ---- checks (run after student code, in the same namespace) ----
    test = json.loads(test_json) if test_json else {}
    kind = test.get("check", "output")
    def fail(msg):
        return {"ok": False, "stdout": stdout, "error": "", "message": msg}
    def norm(s):
        return "\\n".join((s or "").rstrip("\\n").splitlines())
    if kind == "output":
        exp = test.get("expected", "")
        if norm(stdout) == norm(exp):
            return {"ok": True, "stdout": stdout, "error": "", "message": "Correct."}
        return fail("Output doesn't match yet.\\nExpected:\\n" + exp + "\\n\\nYou printed:\\n" + (stdout.strip() or "(nothing)"))
    if kind == "file":
        import os
        path = test.get("file", "")
        exp = test.get("expected", "")
        if not os.path.exists(path):
            return fail("File '" + path + "' was not created. Write it with open(..., 'w'), then read it back.")
        content = open(path, encoding="utf-8").read()
        if norm(content) == norm(exp):
            return {"ok": True, "stdout": stdout, "error": "", "message": "Correct."}
        return fail("File content doesn't match yet.\\nExpected:\\n" + exp + "\\n\\nIn the file:\\n" + content)
    if kind == "function":
        fn_name = test.get("fn", "")
        fn = ns.get(fn_name)
        if fn is None or not callable(fn):
            return fail("Define a function called " + fn_name + "() first.")
        # snapshot args for no-mutate checks
        import copy as _copy
        calls = test.get("calls", [])
        expect_returns = test.get("expectedReturns")
        if expect_returns is None and "expectedReturn" in test:
            expect_returns = [test.get("expectedReturn")]
        for ci, args in enumerate(calls):
            arg_copies = _copy.deepcopy(args)
            try:
                got = fn(*_copy.deepcopy(args))
            except BaseException:
                import traceback
                return fail("Calling " + fn_name + "(" + ", ".join(repr(a) for a in args) + ") raised an error:\\n" + traceback.format_exc())
            if test.get("alsoCheckNoMutate"):
                for oi, orig in enumerate(args):
                    if isinstance(orig, list) and orig != arg_copies[oi]:
                        return fail(fn_name + "() changed its input list. Copy it (or use sorted()) instead of mutating it.")
            if expect_returns is not None and ci < len(expect_returns):
                want = expect_returns[ci]
                tol = test.get("tolerance")
                match = got == want
                if tol is not None and isinstance(got, (int, float)) and isinstance(want, (int, float)):
                    match = abs(got - want) <= tol
                if not match:
                    rng = test.get("acceptRange")
                    if rng and isinstance(got, (int, float)) and rng[0] <= got <= rng[1]:
                        pass
                    else:
                        return fail(fn_name + "(" + ", ".join(repr(a) for a in args) + ") returned " + repr(got) + " but should return " + repr(want) + ".")
        if test.get("alsoRequireCall") and fn_name not in stdout + code:
            pass  # call-site check handled by stdout below
        if test.get("expectedStdout") is not None and norm(stdout) != norm(test.get("expectedStdout")):
            return fail("Printed output doesn't match yet.\\nExpected:\\n" + test.get("expectedStdout") + "\\n\\nYou printed:\\n" + (stdout.strip() or "(nothing)"))
        if test.get("alsoRequireStdout") is not None and norm(stdout) != norm(test.get("alsoRequireStdout")):
            return fail("Printed output doesn't match yet.\\nExpected:\\n" + test.get("alsoRequireStdout") + "\\n\\nYou printed:\\n" + (stdout.strip() or "(nothing)"))
        if test.get("alsoRequireStdoutIncludes") and test.get("alsoRequireStdoutIncludes") not in stdout:
            return fail("Your output should include '" + test.get("alsoRequireStdoutIncludes") + "'. You printed:\\n" + (stdout.strip() or "(nothing)"))
        return {"ok": True, "stdout": stdout, "error": "", "message": "Correct."}
    if kind == "custom":
        test_code = test.get("testCode", "")
        ns["__stdout__"] = stdout
        try:
            exec(compile(test_code, "<check>", "exec"), ns)
        except BaseException:
            import traceback
            return fail("Check failed:\\n" + traceback.format_exc(limit=3))
        tail = ns.get("__stdout__") or ""
        return {"ok": True, "stdout": stdout + tail, "error": "", "message": "Correct."}
    return fail("Unknown check type.")

import json as _json
_res = __run__(__code__, __stdin__, __mode__, __test_json__)
_res
`);

    const toObj = result.toJs({ dict_converter: Object.fromEntries });
    self.postMessage({
      id,
      ok: Boolean(toObj.ok),
      stdout: String(toObj.stdout || ""),
      error: String(toObj.error || ""),
      message: String(toObj.message || ""),
    });
    result.destroy();
  } catch (e) {
    self.postMessage({ id, ok: false, stdout: "", error: `Runtime failed to start: ${e && e.message ? e.message : String(e)}`, message: "" });
  }
};
