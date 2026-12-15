"""
YourPrepBuddy tracer. Runs inside Pyodide.

run_trace(code, max_steps) executes the user's program under sys.settrace and
returns a JSON string shaped like Trace in src/types/trace.ts: one step per
line / call / return, each with the call stack, the objects they point at, and
everything printed so far.
"""
import sys, json, io, types, builtins

FILENAME = "<user>"
MAX_ITEMS = 40      # items shown per container
MAX_STR = 60        # characters shown per string
MAX_STDOUT = 8000   # characters of output kept


class _Stop(BaseException):
    """Raised from the tracer to stop a run that hit the step cap."""


def run_trace(code, max_steps=1000):
    steps = []
    ids = {}          # id(object) -> small stable number, kept for the whole run
    keep = []         # keeps objects alive so ids are never reused
    out = io.StringIO()
    state = {"truncated": False}

    def oid(v):
        k = id(v)
        if k not in ids:
            ids[k] = len(ids) + 1
            keep.append(v)
        return ids[k]

    def short(s):
        return s if len(s) <= MAX_STR else s[: MAX_STR - 1] + "…"

    def ser(v, heap):
        if v is None:
            return {"kind": "prim", "type": "None", "repr": "None"}
        t = type(v)
        if t is bool:
            return {"kind": "prim", "type": "bool", "repr": repr(v)}
        if t is int:
            return {"kind": "prim", "type": "int", "repr": repr(v)}
        if t is float:
            return {"kind": "prim", "type": "float", "repr": repr(v)}
        if t is str:
            return {"kind": "prim", "type": "str", "repr": short(repr(v))}
        if isinstance(v, (list, tuple, set, frozenset, dict, types.FunctionType, types.BuiltinFunctionType, type)) \
                or (hasattr(v, "__dict__") and not isinstance(v, types.ModuleType)):
            n = oid(v)
            if n not in heap:
                heap[n] = None  # placeholder so cycles stop here
                heap[n] = describe(v, n, heap)
            return {"kind": "ref", "id": n}
        return {"kind": "prim", "type": "other", "repr": short(repr(v))}

    def describe(v, n, heap):
        if isinstance(v, dict):
            return {"id": n, "type": "dict",
                    "entries": [[ser(k, heap), ser(x, heap)] for k, x in list(v.items())[:MAX_ITEMS]]}
        if isinstance(v, (list, tuple, set, frozenset)):
            kind = "list" if isinstance(v, list) else "tuple" if isinstance(v, tuple) else "set"
            return {"id": n, "type": kind, "items": [ser(x, heap) for x in list(v)[:MAX_ITEMS]]}
        if isinstance(v, type):
            return {"id": n, "type": "function", "name": "class " + v.__name__}
        if isinstance(v, (types.FunctionType, types.BuiltinFunctionType)):
            return {"id": n, "type": "function", "name": getattr(v, "__name__", "function")}
        attrs = {}
        for k, x in list(vars(v).items())[:MAX_ITEMS]:
            attrs[str(k)] = ser(x, heap)
        return {"id": n, "type": "instance", "className": type(v).__name__, "attrs": attrs}

    def visible(name, value):
        if name.startswith("__"):
            return False
        return not isinstance(value, types.ModuleType)

    def snapshot(event, frame, retval=None, error=None):
        heap = {}
        chain = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == FILENAME:
                chain.append(f)
            f = f.f_back
        chain.reverse()
        stack = []
        for fr in chain:
            loc = {}
            for k, v in list(fr.f_locals.items()):
                if visible(k, v):
                    loc[k] = ser(v, heap)
            stack.append({"name": fr.f_code.co_name, "line": fr.f_lineno, "locals": loc})
        step = {"line": frame.f_lineno, "event": event, "stack": stack, "heap": heap,
                "stdout": out.getvalue()[:MAX_STDOUT]}
        if event == "return":
            step["returnValue"] = ser(retval, heap)
        if error:
            step["error"] = error
        steps.append(step)
        if len(steps) >= max_steps:
            state["truncated"] = True
            raise _Stop()

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILENAME:
            return None
        if event == "call" and frame.f_code.co_name == "<module>":
            return tracer  # the top-level call carries no useful line number
        if event in ("call", "line", "return"):
            snapshot(event, frame, arg if event == "return" else None)
        return tracer

    def no_input(*_a, **_k):
        raise RuntimeError("input() is not supported in the visualizer yet. Put the value in a variable instead.")

    g = {"__name__": "__main__", "__builtins__": builtins}
    real_input, real_stdout = builtins.input, sys.stdout
    result = {"code": code, "steps": steps, "truncated": False}
    try:
        try:
            compiled = compile(code, FILENAME, "exec")
        except SyntaxError as e:
            result["error"] = {"type": "SyntaxError", "message": e.msg, "line": e.lineno}
            return json.dumps(result)
        builtins.input = no_input
        sys.stdout = out
        try:
            sys.settrace(tracer)
            exec(compiled, g)
        except _Stop:
            pass
        except BaseException as e:  # the user's program failed: show where
            sys.settrace(None)
            tb = e.__traceback__
            line = None
            while tb is not None:
                if tb.tb_frame.f_code.co_filename == FILENAME:
                    line = tb.tb_lineno
                tb = tb.tb_next
            err = {"type": type(e).__name__, "message": str(e), "line": line}
            if steps:
                last = dict(steps[-1])
                last.update({"event": "exception", "error": err, "line": line or last["line"], "stdout": out.getvalue()[:MAX_STDOUT]})
                steps.append(last)
            result["error"] = err
        finally:
            sys.settrace(None)
    finally:
        builtins.input, sys.stdout = real_input, real_stdout
    result["truncated"] = state["truncated"]
    return json.dumps(result)
