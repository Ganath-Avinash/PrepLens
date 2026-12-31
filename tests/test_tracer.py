"""Tests for the Python tracer that runs in the browser. Run: python -m unittest discover tests"""
import importlib.util, json, pathlib, sys, unittest

path = pathlib.Path(__file__).parent.parent / "src/engine/python/tracer.py"
spec = importlib.util.spec_from_file_location("tracer", path)
tracer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tracer)


def trace(code, **kw):
    return json.loads(tracer.run_trace(code, **kw))


def last_locals(t):
    return t["steps"][-1]["stack"][0]["locals"]


class TracerTest(unittest.TestCase):
    def test_records_lines_values_and_output(self):
        t = trace("total = 0\nfor n in [3, 8, 15]:\n    total += n\nprint(total)")
        self.assertNotIn("error", t)
        self.assertEqual(t["steps"][0]["line"], 1)
        self.assertEqual(t["steps"][-1]["stdout"], "26\n")
        self.assertEqual(last_locals(t)["total"]["repr"], "26")

    def test_call_stack_grows_with_recursion_and_returns_the_result(self):
        t = trace("def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\nprint(fact(4))")
        self.assertEqual(max(len(s["stack"]) for s in t["steps"]), 5)
        returns = [s["returnValue"]["repr"] for s in t["steps"] if s["event"] == "return" and s["stack"][-1]["name"] == "fact"]
        self.assertEqual(returns, ["1", "2", "6", "24"])

    def test_two_names_for_one_list_share_an_id(self):
        t = trace("a = [1]\nb = a\nc = [1]\nd = 0")
        v = last_locals(t)
        self.assertEqual(v["a"]["id"], v["b"]["id"])
        self.assertNotEqual(v["a"]["id"], v["c"]["id"])

    def test_list_that_contains_itself(self):
        self.assertNotIn("error", trace("a = []\na.append(a)\nb = 1"))

    def test_endless_loop_is_stopped(self):
        t = trace("while True:\n    x = 1", max_steps=50)
        self.assertTrue(t["truncated"])
        self.assertEqual(len(t["steps"]), 50)

    def test_syntax_error_names_the_line(self):
        t = trace("x = 1\nif x\n    pass")
        self.assertEqual((t["error"]["type"], t["error"]["line"]), ("SyntaxError", 2))
        self.assertEqual(t["steps"], [])

    def test_crash_shows_where_and_keeps_earlier_steps(self):
        t = trace("nums = [4]\nprint('before')\nnums[3]")
        self.assertEqual((t["error"]["type"], t["error"]["line"]), ("IndexError", 3))
        self.assertEqual(t["steps"][-1]["event"], "exception")
        self.assertEqual(t["steps"][-1]["stdout"], "before\n")

    def test_input_is_refused_and_python_is_left_as_it_was(self):
        real_input, real_stdout = input, sys.stdout
        t = trace("x = input()")
        self.assertIn("not supported", t["error"]["message"])
        self.assertIs(input, real_input)
        self.assertIs(sys.stdout, real_stdout)
        self.assertIsNone(sys.gettrace())


if __name__ == "__main__":
    unittest.main()
