"""docs의 HTML 화면과 수업 활동 사본(docs/class)을 만든다. 저장소 맨 위에서 python tools/pages.py"""

import html
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS, C = ROOT / "docs", ROOT / "2025 정보과학"
NAME, URL, KEY = "정보과학 파이썬 교실", "https://nabilera1.github.io/informatics-python-class/", "redpen"
DESC = "고등학교 정보과학 수업의 파이썬 자료. 수업 10편과 연습 20문제를 브라우저에서 바로 실행하고 점검합니다"
KITS = [("시작하기", [("수업 개발 환경 안내", "00 start/0000 [공지] 파이썬 수업 개발 환경 안내 및 실습 꿀팁.html"), ("파이참 설치하기 (2026년 1월)", "00 start/0000 파이썬 IDE 파이참 설치하기 (최신 2026 1월 버전).html"),
                    ("정보과학 탐구", "00 start/0100 정보과학 탐구.html"), ("정보과학의 거인들", "00 start/0110 정보과학의 거인들.html"), ("발표 순서 정하기", "07 발표 순서 정하기/발표 순서 정하기.html")]),
        ("기초 점검 퀴즈", [("기초 실력 점검 20문항", "00 start/0010 파이썬 기초 실력 점검 (20문항).html"), ("반복문 10문항", "00 start/0010 파이썬 기초 실력점검 반복문(10문항).html"),
                       ("리스트 내포 퀴즈", "02 텍스트 게임 코드/001 퀴즈 리스트 내포 리스트 컴프리헨션.html"), ("리스트 메서드와 내장 함수", "02 텍스트 게임 코드/기타 랜덤 모듈 응용 프로그램/00 리스트 메서드 vs 내장 함수 비교 퀴즈.html"),
                       ("스택 퀴즈", "05 자료구조 기초/스택 퀴즈.html")]),
        ("텍스트 게임 활동", [("random 모듈 학습", "02 텍스트 게임 코드/000 공통 학습자료 파이썬 Random 모듈 정복.html"), ("random 모듈 퀴즈", "02 텍스트 게임 코드/기타 랜덤 모듈 응용 프로그램/퀴즈 랜덤 모듈 실습 후 도전하기.html"),
                        ("숫자 맞추기 시나리오", "02 텍스트 게임 코드/숫자 맞추기/000 숫자 맞추기 쉬운 레벨(시나리오).html"), ("숫자 맞추기 코드 분석", "02 텍스트 게임 코드/숫자 맞추기/010 퀴즈 숫자 맞추기 레벨 1_1.html"),
                        ("문자열 메서드 퀴즈", "02 텍스트 게임 코드/단어 맞추기 (행맨 유사)/단어 맞추기 퀴즈.html")])]


def page(name, title, body, scripts, desc=DESC):
    (DOCS / f"{name}.html").write_text(f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{URL}site/preview.png">
<link rel="icon" href="site/icon.svg" type="image/svg+xml">
<script>(function(){{var t;try{{t=localStorage.getItem('{KEY}-theme')}}catch(e){{}}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}})()</script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/nanum-pen-script@5.3.1/index.css">
<link rel="stylesheet" href="site/style.css">
</head>
<body data-page="{name if name != 'index' else 'home'}">
{body}
{"".join(f'<script src="site/{s}"></script>' + chr(10) for s in scripts)}</body>
</html>
""", encoding="utf-8")


def table(md):
    """출처.md의 표와 문단을 화면에 옮긴다"""
    out, rows = [], []

    def inline(s):
        s = html.escape(s, quote=False)
        s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
        s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', s)
        return re.sub(r"\*([^*]+)\*", r"<em>\1</em>", s)

    def flush():
        if rows:
            cells = [[inline(c.strip()) for c in r.strip("|").split("|")] for r in rows]
            out.append('<div class="scroll"><table><thead><tr>' + "".join(f"<th>{c}</th>" for c in cells[0]) + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in cells[2:]) + "</tbody></table></div>")
            rows.clear()
    for line in md.split("\n"):
        if line.startswith("|"):
            rows.append(line)
            continue
        flush()
        if line.startswith("#"):
            n = len(line) - len(line.lstrip("#"))
            out.append(f"<h{n}>{inline(line.lstrip('# '))}</h{n}>")
        elif line.strip():
            out.append(f"<p>{inline(line)}</p>")
    flush()
    return "\n".join(out)


(DOCS / "class").mkdir(exist_ok=True)
kits, n = [], 0
for group, items in KITS:
    links = []
    for title, src in items:
        n += 1
        shutil.copyfile(C / src, DOCS / "class" / f"{n:02}.html")
        links.append(f'<li><a href="class/{n:02}.html">{title}</a></li>')
    kits.append(f"<div><h3>{group}</h3><ul>{''.join(links)}</ul></div>")
page("index", f"{NAME} | 읽고, 실행하고, 스스로 채점하기", f"""<main id="main">
<section class="hero"><div class="wrap"><h1>코드를 손으로 짚으며 읽는 교실</h1><p class="lead">파이썬이 지금 어느 줄에 있고 변수에 무엇이 들어 있는지, 한 줄씩 따라가 보세요. 읽을 수 있으면 고칠 수 있습니다.</p><div class="trace" id="trace"></div></div></section>
<section class="band wrap"><h2>수업 10편, 연습 20문제</h2><p class="lead">기초 문법을 마친 다음에 볼 자료입니다. 편마다 그림으로 원리를 보고, 코드를 고쳐 실행하고, 연습 문제를 스스로 점검합니다. 설치는 필요 없습니다.</p><ol class="less" id="less"></ol></section>
<section class="band wrap" id="class"><h2>퀴즈와 활동</h2><p class="lead">수업 시간에 화면에 띄우고 함께 쓴 자료입니다.</p><div class="kits">{''.join(kits)}</div></section>
<section class="band wrap"><h2>50분 수업에 쓰는 방법</h2><div class="scroll"><table><thead><tr><th>시간</th><th>활동</th><th>교사의 질문</th></tr></thead><tbody>
<tr><td>5분</td><td>첫 예제의 결과를 실행하기 전에 종이에 적기</td><td>왜 그렇게 생각했나요?</td></tr>
<tr><td>15분</td><td>실행해서 견주고, 값을 하나 바꾸어 다시 예상하기</td><td>무엇을 바꾸면 결과가 달라질까요?</td></tr>
<tr><td>20분</td><td>연습 두 문제. 먼저 푼 학생은 점검 코드를 하나 더 만들기</td><td>어떤 입력에서 틀릴까요?</td></tr>
<tr><td>10분</td><td>'자주 하는 실수'를 자기 말로 설명하기</td><td>친구가 이 실수를 했다면 뭐라고 알려 줄까요?</td></tr></tbody></table></div></section>
</main>""", ["vendor/highlight.min.js", "config.js", "common.js", "home.js"])
page("lesson", f"수업 | {NAME}", '<div class="book wrap"><nav class="side" id="side" aria-label="수업 목록"></nav><main class="page" id="main"><p>불러오는 중입니다.</p></main></div>', ["vendor/marked.min.js", "vendor/highlight.min.js", "config.js", "py.js", "common.js", "lesson.js"])
page("source", f"출처와 이용 조건 | {NAME}", f'<main class="wrap page doc" id="main">{table((ROOT / "출처.md").read_text(encoding="utf-8"))}</main>', ["vendor/highlight.min.js", "config.js", "common.js"])
(DOCS / "404.html").write_text(f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>없는 주소입니다</title><style>body{{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;font:18px/1.7 "Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#1c2230}}h1{{font-size:28px;margin:0 0 8px}}</style></head>
<body><main><h1>없는 주소입니다</h1><p><a href="{URL.split('github.io')[1]}">첫 화면으로 돌아가기</a></p></main></body></html>
""", encoding="utf-8")
print("화면과 활동", n, "개를 만들었습니다")
