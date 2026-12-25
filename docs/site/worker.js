/* 브라우저 안에서 파이썬을 실행하는 일꾼. 화면이 멈추지 않도록 따로 돈다 */
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/', SITE = new URL('./', self.location.href).href;
const MAIN = `
import base64, io, json, os, sys, time, traceback, warnings
os.environ["MPLBACKEND"] = "AGG"
os.makedirs("/home/pyodide/work", exist_ok=True)
os.chdir("/home/pyodide/work")
sys.path.insert(0, "/home/pyodide/work")
sys.dont_write_bytecode = True
spaces = {}
warnings.filterwarnings("ignore", message=r"(?s).*Pyarrow will become")
warnings.filterwarnings("ignore", message=".*non-GUI backend")

class TooLong(BaseException):
    pass

class Out(io.StringIO):
    def write(self, s):
        if self.tell() > 300_000:
            raise TooLong
        return super().write(s)

def pictures():
    if "matplotlib" not in sys.modules:
        return []
    import matplotlib.pyplot as plt
    out = []
    for n in plt.get_fignums():
        b = io.BytesIO()
        plt.figure(n).savefig(b, format="png", dpi=130, bbox_inches="tight")
        out.append(base64.b64encode(b.getvalue()).decode())
    plt.close("all")
    return out

def setup_plot():
    import matplotlib
    from matplotlib import font_manager
    matplotlib.use("AGG")
    font_manager.fontManager.addfont("/font.ttf")
    matplotlib.rcParams.update({"font.family": "Pretendard", "axes.unicode_minus": False, "figure.figsize": (6.4, 3.8), "axes.spines.top": False, "axes.spines.right": False})

def run(raw):
    d = json.loads(raw)
    space = {"__name__": "__main__"} if d.get("fresh") else spaces.setdefault(d["page"], {"__name__": "__main__"})
    given = iter(d.get("input", "").split("\\n"))
    out = Out()

    def ask(prompt=""):
        try:
            x = next(given)
        except StopIteration:
            raise EOFError("입력이 모자랍니다") from None
        print(f"{prompt}{x}")
        return x

    space["input"] = ask
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    kind = err = ""
    start = time.perf_counter()
    try:
        exec(compile(d["code"], "내 코드", "exec"), space)
        if d.get("test"):
            kind = "test"
            exec(compile(d["test"], "점검", "exec"), space)
            kind = ""
    except SystemExit:
        pass
    except TooLong:
        kind, err = "long", ""
    except BaseException as e:
        rows = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "내 코드"][-3:]
        text = "".join(traceback.format_exception_only(type(e), e)).strip()
        if kind == "test" and isinstance(e, AssertionError):
            err = str(e)
        else:
            kind = type(e).__name__
            err = "".join(f"{f.lineno}번째 줄 ({f.name})\\n" for f in rows if f.name) + text
    finally:
        spent = time.perf_counter() - start
        sys.stdout, sys.stderr = old
    return json.dumps({"out": out.getvalue(), "kind": kind, "err": err, "time": spent, "pics": pictures()}, ensure_ascii=False)
`;
let py, font = false; const have = new Set();
const loading = (async () => { importScripts(PYODIDE + 'pyodide.js'); py = await loadPyodide({ indexURL: PYODIDE }); py.runPython(MAIN); })();
loading.then(() => postMessage({ type: 'ready' }), (e) => postMessage({ type: 'fail', err: String(e) }));
onmessage = async ({ data: d }) => {
  try {
    await loading;
    for (const f of d.files || []) if (!have.has(f)) { const r = await fetch(new URL(f, new URL('../', SITE))); if (!r.ok) throw new Error('자료를 불러오지 못했습니다: ' + f); py.FS.writeFile('/home/pyodide/work/' + f.split('/').pop(), new Uint8Array(await r.arrayBuffer())); have.add(f); }
    postMessage({ type: 'step', id: d.id });
    await py.loadPackagesFromImports(d.code);
    if (/matplotlib|\.plot/.test(d.code) && !font) { await py.loadPackage('matplotlib'); const r = await fetch(SITE + 'font.ttf'); py.FS.writeFile('/font.ttf', new Uint8Array(await r.arrayBuffer())); py.runPython('setup_plot()'); font = true; }
    postMessage({ type: 'step', id: d.id });
    postMessage({ type: 'done', id: d.id, r: JSON.parse(py.globals.get('run')(JSON.stringify(d))) });
  } catch (e) { postMessage({ type: 'done', id: d.id, r: { kind: 'Crash', err: String(e.message || e).slice(-300), out: '', pics: [] } }); }
};
