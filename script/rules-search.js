(() => {
  const bar = document.querySelector('.rule-finder');
  const article = document.querySelector('article.prose');
  const form = bar.querySelector('form');
  const input = form.querySelector('input');
  const status = form.querySelector('output');
  const prev = form.querySelector('[data-step]');
  const next = form.querySelector('[type=submit]');
  const clear = form.querySelector('[type=reset]');
  let matches = [], current = -1, composing = false;

  function move(step) {
    if (!matches.length) return;
    matches[current]?.forEach(m => m.classList.remove('current'));
    current = (current + step + matches.length) % matches.length;
    const hit = matches[current];
    hit.forEach(m => m.classList.add('current'));
    status.textContent = (current + 1) + ' / ' + matches.length;
    hit[0].scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
  }

  // Match a whole paragraph at a time so emphasis and links can span a hit.
  function highlight(block, query) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let text = '';
    while (walker.nextNode()) {
      const node = walker.currentNode;
      nodes.push({node, start: text.length});
      text += node.data;
    }
    const ranges = [];
    const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu');
    for (const hit of text.matchAll(pattern)) {
      const marks = [];
      matches.push(marks);
      ranges.push({from: hit.index, to: hit.index + hit[0].length, marks});
    }
    for (const {node, start} of nodes) {
      const end = start + node.length;
      for (let i = ranges.length - 1; i >= 0; i--) {
        const {from, to, marks} = ranges[i];
        if (to <= start || from >= end) continue;
        const right = Math.min(end, to) - start;
        if (right < node.length) node.splitText(right);
        const chunk = node.splitText(Math.max(0, from - start));
        const mark = document.createElement('mark');
        chunk.replaceWith(mark);
        mark.append(chunk);
        marks.push(mark);
      }
    }
  }

  function search() {
    for (const group of matches) for (const mark of group) mark.replaceWith(...mark.childNodes);
    article.normalize();
    matches = [];
    current = -1;
    const query = input.value.trim();
    if (query) {
      const blocks = article.querySelectorAll('h1,h2,h3,h4,p,li,td,th,figcaption,dt,dd');
      for (const block of blocks) {
        if (!block.querySelector('p,li,dd')) highlight(block, query);
      }
      // Jump to the definition before mentions, then continue in reading order.
      const definition = matches.findIndex(([mark]) => {
        const term = mark.closest('.term');
        return term && term.textContent.replace(/ X$/, '') === query;
      });
      if (definition > 0) matches = matches.slice(definition).concat(matches.slice(0, definition));
    }
    clear.disabled = !input.value;
    prev.disabled = next.disabled = !matches.length;
    status.textContent = query ? '未找到' : '';
    move(1);
  }

  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; search(); });
  input.addEventListener('input', () => { if (!composing) search(); });
  input.addEventListener('keydown', e => {
    if (e.isComposing || composing) return;
    if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); move(-1); }
    if (e.key === 'Escape') { e.preventDefault(); form.reset(); }
  });
  form.addEventListener('submit', e => { e.preventDefault(); if (!composing) move(1); });
  form.addEventListener('reset', () => { input.value = ''; search(); input.focus(); });
  prev.addEventListener('click', () => move(-1));
  bar.hidden = false;
  if (matchMedia('(max-width: 760px)').matches) {
    document.querySelector('.reader-sidebar details').open = false;
  }
})();
