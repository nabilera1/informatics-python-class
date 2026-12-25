"""수업 원고(lessons/*.md)를 실행해 검증하고 docs/lessons.json 을 만든다. 저장소 맨 위에서 실행한다.

    python tools/build.py

원고의 특별한 상자
    ```run       바로 실행해 볼 코드. 결과를 미리 계산해 함께 담는다. 맨 윗줄에 #input: a|b, #files: 이름, #alt: 그림 설명 을 적을 수 있다
    ```task      연습 문제. '제목', 설명, 시작 코드, 점검 코드, 풀이, 힌트를 === 줄로 나눈다
    ```fig       그림(SVG나 HTML). 색은 var(--c) 같은 이름으로 쓴다
연습 문제는 풀이가 점검을 통과하고 시작 코드는 통과하지 못하는지 확인한다.
"""

import io
import json
import os
import re
import shutil
import sys
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

os.environ["MPLBACKEND"] = "AGG"
ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"


def plot_ready():
    import matplotlib
    from matplotlib import font_manager
    font_manager.fontManager.addfont(str(DOCS / "site" / "font.ttf"))
    matplotlib.rcParams.update({"font.family": "Pretendard", "axes.unicode_minus": False, "figure.figsize": (6.4, 3.8),
                                "axes.spines.top": False, "axes.spines.right": False})


def execute(code, space, given=""):
    lines, out = iter(given.split("\n")), io.StringIO()

    def ask(prompt=""):
        x = next(lines)
        print(f"{prompt}{x}")
        return x
    space["input"] = ask
    with redirect_stdout(out), redirect_stderr(out):
        exec(compile(code, "원고", "exec"), space)
    return out.getvalue().rstrip("\n")


def lesson(path):
    text = path.read_text(encoding="utf-8")
    head, body = text.split("\n---\n", 1)
    info = dict(re.findall(r"^(title|lead|files): *(.*)$", head, re.M))
    space, parts, key = {"__name__": "__main__"}, [], path.stem[:2]
    for i, (kind, inner, plain) in enumerate(re.findall(r"```(run|task|fig)\n(.*?)\n```(?=\n|\Z)|((?:(?!```(?:run|task|fig)\n).)+)", body, re.S)):
        if plain.strip():
            parts.append({"k": "text", "t": plain.strip()})
        elif kind == "fig":
            parts.append({"k": "fig", "t": inner})
        elif kind == "run":
            opt = dict(re.findall(r"^#(input|files|alt): ?(.*)\n", inner, re.M))
            code = re.sub(r"^#(input|files|alt):.*\n", "", inner, flags=re.M)
            p = {"k": "run", "code": code}
            if "input" in opt:
                p["input"] = opt["input"].replace("|", "\n")
            if "files" in opt:
                p["files"] = opt["files"].split()
            if "matplotlib" in code or ".plot" in code:
                plot_ready()
            p["out"] = execute(code, space, p.get("input", ""))
            if "matplotlib" in sys.modules:
                import matplotlib.pyplot as plt
                if plt.get_fignums():
                    (DOCS / "img").mkdir(exist_ok=True)
                    p["pic"], p["alt"] = f"img/{key}-{i}.png", opt["alt"]
                    plt.savefig(DOCS / p["pic"], dpi=130, bbox_inches="tight")
                    plt.close("all")
            parts.append(p)
        elif kind == "task":
            title, ask, start, test, answer, hint = (x.strip("\n") for x in inner.split("\n===\n"))
            opt = re.search(r"^#files: *(.*)\n", test, re.M)
            test = re.sub(r"^#files:.*\n", "", test, flags=re.M)
            fresh = {"__name__": "__main__"}
            execute(answer, fresh)
            execute(test, fresh)
            try:
                fresh = {"__name__": "__main__"}
                execute(start, fresh)
                execute(test, fresh)
            except Exception:
                pass
            else:
                raise AssertionError(f"{path.name} {title}: 시작 코드가 이미 점검을 통과합니다")
            parts.append({"k": "task", "title": title, "ask": ask, "start": start, "test": test, "answer": answer, "hint": hint, **({"files": opt[1].split()} if opt else {})})
    files = [f.strip() for f in info.get("files", "").split("|") if f.strip()]
    for f in files:
        assert (ROOT / f).exists(), (path.name, f)
    print(f"{path.name}: 실행 {sum(p['k'] == 'run' for p in parts)}개, 연습 {sum(p['k'] == 'task' for p in parts)}개")
    return {"id": key, "title": info["title"], "lead": info["lead"], "files": files, "parts": parts}


if __name__ == "__main__":
    work = ROOT / ".work"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir()
    for f in (DOCS / "data").glob("*") if (DOCS / "data").exists() else []:
        (work / f.name).write_bytes(f.read_bytes())
    sys.path.insert(0, str(work))
    sys.dont_write_bytecode = True
    os.chdir(work)                              # 예제가 만드는 파일이 저장소에 섞이지 않게 한다
    data = [lesson(p) for p in sorted((ROOT / "lessons").glob("*.md"))]
    (DOCS / "lessons.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("docs/lessons.json 을 만들었습니다")
