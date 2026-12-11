(() => {
  const flash = (b, msg) => { const t = b.dataset.label || b.textContent; b.dataset.label = t; b.textContent = msg; setTimeout(() => { b.textContent = t }, 1600) };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    e.preventDefault();
    const txt = b.dataset.copy;
    const ok = () => flash(b, 'Copied'), bad = () => flash(b, 'Copy blocked: select the text');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, bad); else bad();
  });
  const grid = document.querySelector('[data-grid]'); if (!grid) return;
  const cards = [...grid.children];
  const q = document.getElementById('q'), sort = document.getElementById('sort'), count = document.getElementById('count'), empty = document.getElementById('empty');
  const p0 = new URLSearchParams(location.search);
  const st = { c: p0.get('c') || 'all', color: p0.get('color') || '', q: p0.get('q') || '', sort: p0.get('sort') === 'az' ? 'az' : 'featured' };
  function apply() {
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    for (const li of cards) {
      const d = li.dataset;
      const ok = (st.c === 'all' || d.tags.split(' ').includes(st.c)) && (!st.color || d.colors.split(' ').includes(st.color)) && words.every(w => d.search.includes(w));
      li.hidden = !ok; if (ok) n++;
    }
    cards.slice().sort((a, b) => st.sort === 'az' ? a.dataset.title.localeCompare(b.dataset.title) : a.dataset.rank - b.dataset.rank).forEach(li => grid.appendChild(li));
    count.textContent = n === cards.length ? n + ' avatars' : n + ' of ' + cards.length + ' avatars';
    empty.hidden = n > 0;
    document.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === st.c)));
    document.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === st.color)));
    if (q.value !== st.q) q.value = st.q; sort.value = st.sort;
    const p = new URLSearchParams(); if (st.c !== 'all') p.set('c', st.c); if (st.color) p.set('color', st.color); if (st.q) p.set('q', st.q); if (st.sort !== 'featured') p.set('sort', st.sort);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'); if (c) { st.c = c.dataset.c; apply(); return }
    const k = e.target.closest('[data-color]'); if (k) { st.color = st.color === k.dataset.color ? '' : k.dataset.color; apply(); return }
    if (e.target.closest('#surprise')) { const vis = cards.filter(li => !li.hidden); const pick = (vis.length ? vis : cards)[Math.floor(Math.random() * (vis.length || cards.length))]; location.href = pick.querySelector('a').href; return }
    if (e.target.closest('#clear')) { st.c = 'all'; st.color = ''; st.q = ''; apply() }
  });
  q.addEventListener('input', () => { st.q = q.value.trim(); apply() });
  sort.addEventListener('change', () => { st.sort = sort.value; apply() });
  apply();
})();
