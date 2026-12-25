/* 첫 화면: 코드를 한 줄씩 따라가는 그림과 수업 목록 */
(async () => {
  const T = await fetch('trace.json').then((r) => r.json()), box = document.getElementById('trace'), lines = T.code.split('\n'), F = T.frames; let k = 0, timer;
  box.innerHTML = `<div class="code">${lines.map((x, i) => `<div class="ln" data-i="${i + 1}"><i>${i + 1}</i>${color(x) || ' '}</div>`).join('')}</div><div class="mem"><p class="say" aria-live="polite"></p><div class="room"><b>전역 변수</b><div class="vars g"></div></div><div class="room fn"><b>add_tax의 방</b><div class="vars l"></div></div><div class="room"><b>화면</b><div class="vars o"></div></div></div><div class="row bar"><button type="button" class="btn play">재생</button><button type="button" class="btn line prev">이전 줄</button><button type="button" class="btn line next">다음 줄</button><input type="range" min="0" max="${F.length - 1}" value="0" aria-label="실행 순서"></div>`;
  const $ = (s) => box.querySelector(s);
  const words = (f, p) => {
    if (f.back !== null) return `${f.back}을 돌려주고 방이 사라집니다.`;
    return { 1: '함수를 기억해 둡니다. 아직 실행하지는 않습니다.', 2: `price에 ${f.g.price}을 담은 새 방이 생겼습니다. 이제 10분의 1을 구합니다.`, 3: `${f.l?.price} + ${f.l?.tax}을 계산할 차례입니다.`, 5: 'total을 0으로 시작합니다.', 6: p?.back != null ? `돌려받은 ${p.back}을 더해 total이 ${f.g.total}이 되었습니다. 다음 값을 꺼냅니다.` : '리스트에서 값을 하나씩 꺼냅니다.', 7: `꺼낸 ${f.g.price}을 add_tax에 넘깁니다.`, 8: f.out ? '화면에 나왔습니다. 끝!' : '꺼낼 값이 없어 반복이 끝났습니다. 합계를 보여 줍니다.' }[f.line];
  };
  const vars = (now, old) => Object.entries(now || {}).map(([n, v]) => `<span class="${!old || old[n] !== v ? 'new' : ''}">${n}<u>${v}</u></span>`).join('');
  const show = (i) => {
    k = Math.max(0, Math.min(F.length - 1, i)); const f = F[k], p = F[k - 1];
    box.querySelectorAll('.ln').forEach((e) => { const on = +e.dataset.i === f.line; e.classList.toggle('on', on); e.querySelector('svg')?.remove(); if (on) { const w = Math.max(60, lines[f.line - 1].length * 10.4 + 26); e.insertAdjacentHTML('beforeend', `<svg width="${w}" height="40" viewBox="0 0 ${w} 40" aria-hidden="true"><path d="M${w * 0.62} 4C${w * 0.3} 0 6 3 5 20C4 38 ${w * 0.35} 39 ${w * 0.6} 37C${w * 0.95} 35 ${w + 2} 27 ${w - 2} 16C${w - 8} 5 ${w * 0.7} 2 ${w * 0.45} 6"/></svg>`); } });
    $('.say').textContent = words(f, p); $('.g').innerHTML = vars(f.g, p?.g); $('.l').innerHTML = f.l ? vars(f.l, p?.l) : ''; $('.fn').style.opacity = f.l ? 1 : 0.35; $('.o').innerHTML = `<span>${esc(f.out)}</span>`;
    $('input').value = k; $('.prev').disabled = !k; $('.next').disabled = k === F.length - 1;
  };
  const stop = () => { clearInterval(timer); timer = null; $('.play').textContent = '재생'; };
  $('.play').addEventListener('click', () => { if (timer) { stop(); return; } if (k === F.length - 1) show(0); $('.play').textContent = '멈춤'; timer = setInterval(() => { if (k === F.length - 1) stop(); else show(k + 1); }, 1700); });
  $('.prev').addEventListener('click', () => { stop(); show(k - 1); }); $('.next').addEventListener('click', () => { stop(); show(k + 1); }); $('input').addEventListener('input', (e) => { stop(); show(+e.target.value); });
  show(4);
  const all = await fetch('lessons.json').then((r) => r.json());
  document.getElementById('less').innerHTML = all.map((x) => { const t = x.parts.map((p, i) => [p, i]).filter(([p]) => p.k === 'task'), n = t.filter(([, i]) => isDone(`${x.id}-${i}`)).length; return `<li class="${n === t.length ? 'full' : ''}"><a href="lesson.html?n=${x.id}"><i>${+x.id}</i><b>${esc(x.title)}</b><span>${esc(x.lead)}</span><small aria-label="연습 ${t.length}개 가운데 ${n}개 풀었음">${n === t.length ? '참 잘함' : `${n}/${t.length}`}</small></a></li>`; }).join('');
})();
