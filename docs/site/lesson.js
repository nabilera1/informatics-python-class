/* 수업 한 편을 보여 주는 화면 */
(async () => {
  const main = document.getElementById('main'), side = document.getElementById('side'), all = await fetch('lessons.json').then((r) => r.json()).catch(() => null);
  if (!all) { main.innerHTML = '<p>수업을 불러오지 못했습니다. 새로 고침 해 주세요.</p>'; return; }
  const at = Math.max(0, all.findIndex((x) => x.id === new URLSearchParams(location.search).get('n'))), x = all[at];
  const draw = () => { side.innerHTML = `<ol>${all.map((y) => { const n = y.parts.filter((p) => p.k === 'task').length, k = y.parts.filter((p, i) => p.k === 'task' && isDone(`${y.id}-${i}`)).length; return `<li><a href="lesson.html?n=${y.id}"${y === x ? ' aria-current="page"' : ''}><span>${+y.id}. ${esc(y.title)}</span>${n ? `<small>${k}/${n}</small>` : ''}</a></li>`; }).join('')}</ol>`; };
  draw(); document.addEventListener('done', draw);
  document.title = `${x.title} | ${SITE.name}`;
  main.innerHTML = `<h1>${esc(x.title)}</h1><p class="lead">${esc(x.lead)}</p>`;
  x.parts.forEach((p, i) => {
    const box = document.createElement('div');
    main.append(box);
    if (p.k === 'text') { box.className = 'doc'; box.innerHTML = marked.parse(p.t); box.querySelectorAll('table').forEach((t) => { const w = document.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.append(t); }); box.querySelectorAll('pre code.language-python').forEach((c) => { c.innerHTML = color(c.textContent); }); }
    else if (p.k === 'fig') { box.className = 'fig'; box.innerHTML = p.t; }
    else if (p.k === 'run') cell(box, p, x.id); else task(box, p, `${x.id}-${i}`);
  });
  const files = x.files.length ? `<section class="files"><h2>수업에서 쓴 원본 파일</h2><ul>${x.files.map((f) => `<li><a href="${SITE.repo}/blob/main/${f.split('/').map(encodeURIComponent).join('/')}">${esc(f.split('/').pop())}</a></li>`).join('')}</ul></section>` : '';
  main.insertAdjacentHTML('beforeend', `${files}<nav class="pager" aria-label="앞뒤 수업">${all[at - 1] ? `<a href="lesson.html?n=${all[at - 1].id}">이전<br>${esc(all[at - 1].title)}</a>` : ''}${all[at + 1] ? `<a href="lesson.html?n=${all[at + 1].id}">다음<br>${esc(all[at + 1].title)}</a>` : ''}</nav>`);
})();
