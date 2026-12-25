"""첫 화면의 '한 줄씩 따라가기' 장면을 만든다. 진짜로 실행하면서 줄 번호와 변수를 기록한다.

    python tools/trace.py
"""

import io
import json
import sys
from contextlib import redirect_stdout
from pathlib import Path

CODE = '''def add_tax(price):
    tax = price // 10
    return price + tax

total = 0
for price in [500, 1200]:
    total += add_tax(price)
print("합계", total)
'''
frames, out = [], io.StringIO()


def watch(frame, event, arg):
    if frame.f_code.co_filename != "예제":
        return None
    if event in ("line", "return"):
        inside = frame.f_code.co_name != "<module>"
        outer = frame.f_back if inside else frame
        keep = {k: v for k, v in outer.f_globals.items() if not k.startswith("__") and not callable(v)}
        frames.append({"line": frame.f_lineno, "g": dict(keep), "l": dict(frame.f_locals) if inside else None,
                       "out": out.getvalue(), "back": arg if inside and event == "return" else None})
    return watch


with redirect_stdout(out):
    sys.settrace(watch)
    exec(compile(CODE, "예제", "exec"), {})
    sys.settrace(None)
Path(__file__).resolve().parent.parent.joinpath("docs", "trace.json").write_text(json.dumps({"code": CODE.rstrip(), "frames": frames}, ensure_ascii=False), encoding="utf-8")
print(len(frames), "장면")
