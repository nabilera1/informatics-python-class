/* 모든 화면이 함께 쓰는 것. 저장소마다 다른 값은 config.js의 SITE에 있다 */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k, d = null) { try { return JSON.parse(localStorage.getItem(`${SITE.key}-${k}`)) ?? d; } catch (_) { return d; } }, set(k, v) { try { if (v === null) localStorage.removeItem(`${SITE.key}-${k}`); else localStorage.setItem(`${SITE.key}-${k}`, JSON.stringify(v)); } catch (_) { /* 저장할 수 없는 창 */ } } };
const isDone = (id) => !!store.get('done', {})[id];
const setDone = (id) => { const d = store.get('done', {}); d[id] = 1; store.set('done', d); };
const color = (t) => hljs.highlight(t, { language: 'python' }).value;
const tick = '<svg class="tick" viewBox="0 0 20 20" width="18" height="18" role="img" aria-label="풀었음"><path d="M3 11l5 5L18 4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

(() => {
  const here = document.body.dataset.page, html = document.documentElement;
  document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">본문으로</a><header class="top"><div class="wrap"><a class="brand" href="index.html">${SITE.name}</a><button type="button" class="menu" aria-expanded="false">메뉴</button><nav aria-label="주요 메뉴">${SITE.nav.map(([k, u, t]) => `<a href="${u}"${k === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><button type="button" class="mode"></button></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="foot"><div class="wrap"><div><h2>저자 연락처</h2><p>김동균(<a href="mailto:nabilera1@naver.com">nabilera1@naver.com</a>)<br>웹사이트 : <a href="https://teacher.wikidocs.net/">teacher.wikidocs.net</a><br>블로그 : <a href="https://blog.naver.com/nabilera1">blog.naver.com/nabilera1</a></p></div><p>${SITE.foot.map(([u, t]) => `<a href="${u}">${t}</a>`).join('<br>')}</p></div></footer>`);
  const menu = document.querySelector('.menu'), bar = document.querySelector('.top nav'), mode = document.querySelector('.mode');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', bar.classList.toggle('open')));
  const label = () => { mode.textContent = html.dataset.theme === 'dark' ? '밝은 화면' : '어두운 화면'; }; label();
  mode.addEventListener('click', () => { html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(`${SITE.key}-theme`, html.dataset.theme); } catch (_) { /* 저장할 수 없는 창 */ } label(); document.dispatchEvent(new Event('theme')); });
})();

/* 색이 있는 코드 칸. 높이는 줄 수에 맞춰 자란다 */
function editor(box, code, name, onRun) {
  box.classList.add('ed');
  box.innerHTML = `<div class="in"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="${esc(name)}. 탭 키는 들여쓰기입니다. Esc를 누른 뒤 탭을 누르면 다음 칸으로 갑니다."></textarea></div>`;
  const area = box.querySelector('textarea'), pre = box.querySelector('pre'); let leave = false;
  const paint = () => { pre.innerHTML = color(area.value + '\n'); };
  area.value = code; paint();
  const ed = { area, onchange: null, get value() { return area.value; }, set value(t) { area.value = t; paint(); } };
  area.addEventListener('input', () => { paint(); ed.onchange?.(); });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { leave = true; return; } if (e.isComposing) return;
    const a = area.selectionStart, b = area.selectionEnd, head = area.value.slice(area.value.lastIndexOf('\n', a - 1) + 1, a), put = (t, from = a) => { e.preventDefault(); area.setRangeText(t, from, b, 'end'); area.dispatchEvent(new Event('input')); };
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); onRun?.(); }
    else if (e.key === 'Tab' && !leave && !e.shiftKey) put('    ');
    else if (e.key === 'Enter') put('\n' + head.match(/^ */)[0] + (/:\s*(#.*)?$/.test(head) ? '    ' : ''));
    else if (e.key === 'Backspace' && a === b && /^( {4})+$/.test(head)) put('', a - 4);
    leave = false;
  });
  return ed;
}

/* 실행 결과를 보여 준다 */
function showResult(res, r, ok) {
  res.innerHTML = '';
  const add = (tag, cls, t) => { const e = document.createElement(tag); e.className = cls; e.textContent = t; res.append(e); return e; };
  if (r.out) add('pre', 'io', r.out.replace(/\n$/, ''));
  r.pics?.forEach((p) => { const i = new Image(); i.src = 'data:image/png;base64,' + p; i.alt = '코드가 그린 그림'; i.className = 'pic'; res.append(i); });
  if (r.kind === 'test') { add('p', 'say no', '아직 아닙니다.'); add('pre', 'err', r.err || '점검을 통과하지 못했습니다.'); }
  else if (r.kind) { add('p', 'say no', PY.tips[r.kind] || '실행하다가 오류가 났습니다.'); if (r.err) add('pre', 'err', r.err); }
  else if (ok) add('p', 'say yes', ok);
  else if (!r.out && !r.pics?.length) add('p', 'say', '실행했습니다. 화면에 보여 줄 것이 없는 코드입니다.');
}

/* 실행할 수 있는 코드 하나 */
function cell(box, c, page) {
  box.className = 'cell';
  box.innerHTML = `<div class="edit"></div>${c.input !== undefined ? `<label class="give">입력(한 줄에 하나씩)<textarea rows="${Math.min(6, c.input.split('\n').length)}" spellcheck="false">${esc(c.input)}</textarea></label>` : ''}<div class="row"><button type="button" class="btn go">실행</button><button type="button" class="btn line stop" hidden>멈추기</button><button type="button" class="text back" hidden>처음 코드로</button></div><div class="res"></div>`;
  const $ = (s) => box.querySelector(s), res = $('.res'), first = () => { res.innerHTML = ''; if (c.out) showResult(res, { out: c.out, pics: [] }); if (c.pic) res.insertAdjacentHTML('beforeend', `<img class="pic" src="${c.pic}" alt="${esc(c.alt || '코드가 그린 그림')}" loading="lazy">`); };
  const run = async () => {
    if (PY.busy) return; $('.go').disabled = true; $('.stop').hidden = false; res.innerHTML = `<p class="say">${PY.warm ? '실행하고 있습니다.' : '파이썬을 준비하고 있습니다. 처음 한 번은 시간이 조금 걸립니다.'}</p>`;
    const r = await PY.run({ code: ed.value, input: $('.give textarea')?.value ?? '', page, files: c.files }); $('.go').disabled = false; $('.stop').hidden = true; showResult(res, r);
  };
  const ed = editor($('.edit'), c.code, '예제 코드', run); ed.onchange = () => { $('.back').hidden = ed.value === c.code; };
  first(); $('.go').addEventListener('click', run); $('.stop').addEventListener('click', () => PY.stop()); $('.back').addEventListener('click', () => { ed.value = c.code; $('.back').hidden = true; first(); });
}

/* 스스로 점검하는 연습 문제 */
function task(box, t, id) {
  box.className = 'task';
  box.innerHTML = `<h3>${esc(t.title)} <span class="mark">${isDone(id) ? tick : ''}</span></h3><div class="ask">${marked.parse(t.ask)}</div><div class="edit"></div><div class="row"><button type="button" class="btn go">점검하기</button><button type="button" class="btn line stop" hidden>멈추기</button><button type="button" class="text hint">힌트</button><button type="button" class="text ans">풀이 보기</button><button type="button" class="text back">처음 코드로</button></div><div class="more"></div><div class="res" aria-live="polite"></div>`;
  const $ = (s) => box.querySelector(s), res = $('.res'), key = 'code-' + id;
  const run = async () => {
    if (PY.busy) return; $('.go').disabled = true; $('.stop').hidden = false; res.innerHTML = `<p class="say">${PY.warm ? '점검하고 있습니다.' : '파이썬을 준비하고 있습니다. 처음 한 번은 시간이 조금 걸립니다.'}</p>`;
    const r = await PY.run({ code: ed.value, test: t.test, fresh: true, files: t.files }); $('.go').disabled = false; $('.stop').hidden = true;
    if (!r.kind) { setDone(id); $('.mark').innerHTML = tick; document.dispatchEvent(new Event('done')); } showResult(res, r, '맞았습니다. 모든 점검을 통과했습니다.');
  };
  const ed = editor($('.edit'), store.get(key) ?? t.start, t.title, run); ed.onchange = () => store.set(key, ed.value === t.start ? null : ed.value);
  $('.go').addEventListener('click', run); $('.stop').addEventListener('click', () => PY.stop());
  $('.hint').addEventListener('click', () => { $('.more').innerHTML = `<p class="tip">${marked.parseInline(t.hint)}</p>`; });
  $('.ans').addEventListener('click', () => { $('.more').innerHTML = `<pre class="io">${color(t.answer)}</pre>`; });
  $('.back').addEventListener('click', () => { ed.value = t.start; store.set(key, null); res.innerHTML = ''; });
}
/* 0~100 의 물결표가 취소선이 되지 않게 한다 */
if (window.marked) marked.use({ tokenizer: { del(src) { const m = /^~~(?=\S)([\s\S]*?\S)~~/.exec(src); return m ? { type: 'del', raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) } : undefined; } } });
