/*! HISdata Wiki · widgets/calc-pasos.js — calculadora paso a paso: pantalla, teclas que se iluminan y explicación de cada cálculo.
 *  Declaración: <div data-widget="calc-pasos"><script type="application/json">[{id,title,steps:[{t,say,keys,expr,res,prog|screen}]}]</script></div>
 *  Los resultados vienen ya calculados en los datos; el widget solo los muestra (sin evaluar fórmulas). */
(function (root) {
  'use strict';
  var HIS = root.HIS, h = HIS.dom.h;
  var PAD = [['SHIFT', 'MODE', '↓', 'AC'], ['STO', 'RCL', 'A', 'B'], ['C', 'D', '(', ')'], ['x²', '√', '÷', '×'],
             ['7', '8', '9', '−'], ['4', '5', '6', '+'], ['1', '2', '3', '='], ['0', '.', 'Ans', '']];
  function norm(k) { return k === ',' ? '.' : k; }
  function expand(keys) { var o = []; keys.forEach(function (k) { if (k.indexOf('RCL ') === 0) { o.push('RCL'); o.push(k.slice(4)); } else o.push(norm(k)); }); return o; }
  HIS.widgets.register('calc-pasos', function (el, cfg) {
    var node = el.querySelector('script[type="application/json"]'), groups;
    try { groups = JSON.parse(node.textContent); } catch (e) { throw new Error('datos de calc-pasos no válidos'); }
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var gi = 0, si = 0, timer = null, mode = 'step';
    var tabs = h('div.cp__tabs', { role: 'tablist', 'aria-label': 'Elige el cálculo' });
    var exprEl = h('div.cp__expr'), resEl = h('div.cp__res'), memEl = h('div.cp__mem');
    var screen = h('div.cp__screen', { role: 'img', 'aria-label': 'Pantalla de la calculadora' }, memEl, exprEl, resEl);
    var keyEls = {};
    var pad = h('div.cp__pad', { 'aria-hidden': 'true' });
    PAD.forEach(function (row) { row.forEach(function (k) {
      var b = h('span.cp__key' + (k === '=' ? '.is-eq' : (/^[0-9.]$/.test(k) ? '.is-num' : '')) + (k ? '' : '.is-empty'), null, k === '.' ? ',' : k);
      if (k) keyEls[k] = b; pad.append(b);
    }); });
    var live = h('p.sr-only', { role: 'status', 'aria-live': 'polite' });
    var title = h('h4.cp__title'), count = h('p.cp__count'), say = h('p.cp__say'), chips = h('ol.cp__chips', { 'aria-label': 'Teclas en orden' }), dots = h('div.cp__dots', { 'aria-hidden': 'true' });
    var prev = h('button.btn.btn--ghost', { type: 'button' }, '‹ Anterior'), next = h('button.btn', { type: 'button' }, 'Siguiente ›');
    var play = h('button.btn.btn--ghost', { type: 'button' }, '▶ Teclear paso'), reset = h('button.btn.btn--ghost', { type: 'button' }, '↺ Reiniciar');
    var view = h('button.btn.btn--ghost', { type: 'button', 'aria-pressed': 'false' }, 'Ver todos los pasos');
    var panel = h('div.cp__panel', null, count, title, say, chips, h('div.cp__ctl', null, prev, next, play, reset), dots, view);
    var all = h('div.cp__all', { hidden: '' });
    el.append(h('div.cp', null, tabs, h('div.cp__layout', null, h('div.cp__dev', null, screen, pad), panel), all, live));

    function stepsOf() { return groups[gi].steps; }
    function stop() { if (timer) { root.clearTimeout(timer); timer = null; } play.textContent = '▶ Teclear paso'; }
    function clearKeys() { Object.keys(keyEls).forEach(function (k) { keyEls[k].classList.remove('is-on', 'is-now'); }); }
    function showFinal(s) {
      clearKeys(); expand(s.keys).forEach(function (k) { if (keyEls[k]) keyEls[k].classList.add('is-on'); });
      if (s.screen) { exprEl.textContent = ''; resEl.textContent = ''; exprEl.innerHTML = s.screen.map(function (l) { return '<span>' + l.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(''); exprEl.classList.add('is-menu'); }
      else { exprEl.classList.remove('is-menu'); exprEl.textContent = s.expr; resEl.textContent = '= ' + s.res; }
      memEl.textContent = s.sto ? 'STO ' + s.sto + ' ✓' : '';
    }
    function render() {
      stop(); var st = stepsOf(), s = st[si];
      title.textContent = s.t; count.textContent = groups[gi].title + ' · paso ' + (si + 1) + ' de ' + st.length; say.textContent = s.say;
      chips.textContent = ''; s.keys.forEach(function (k, i) { chips.append(h('li.cp__chip' + (k.length > 1 ? '.is-fn' : ''), null, k === '.' ? ',' : k)); });
      dots.textContent = ''; st.forEach(function (_, i) { dots.append(h('span.cp__dot' + (i === si ? '.is-cur' : (i < si ? '.is-done' : '')))); });
      prev.disabled = si === 0; next.disabled = si === st.length - 1; showFinal(s);
      live.textContent = s.t + '. ' + (s.screen ? s.screen.join(', ') : s.expr + ' igual a ' + s.res) + '.';
      Array.prototype.forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-selected', i === gi ? 'true' : 'false'); b.tabIndex = i === gi ? 0 : -1; });
      if (mode === 'all') drawAll();
    }
    function type() {
      var s = stepsOf()[si]; stop(); if (reduce) { showFinal(s); return; }
      clearKeys(); resEl.textContent = ''; exprEl.classList.toggle('is-menu', !!s.screen); exprEl.textContent = ''; memEl.textContent = '';
      var ks = expand(s.keys), i = 0, pi = 0; play.textContent = '■ Parar';
      (function tick() {
        if (i >= s.keys.length) { showFinal(s); stop(); return; }
        var raw = s.keys[i], parts = raw.indexOf('RCL ') === 0 ? 2 : 1;
        clearKeys();
        for (var p = 0; p < parts; p++) { var k = norm(parts === 2 ? (p ? raw.slice(4) : 'RCL') : raw); if (keyEls[k]) keyEls[k].classList.add('is-now'); }
        if (s.prog) { exprEl.textContent = s.prog[i]; if (raw === '=') resEl.textContent = '= ' + s.res; }
        else { exprEl.textContent = ''; exprEl.innerHTML = '<span>' + s.screen.slice(0, Math.min(s.screen.length, i + 1)).join('</span><span>') + '</span>'; }
        i++; timer = root.setTimeout(tick, 420);
      })();
    }
    function drawAll() {
      all.textContent = '';
      var rows = stepsOf().map(function (s, i) {
        return h('tr', null, h('td', null, String(i + 1)), h('th', { scope: 'row' }, s.t), h('td.cp__mono', null, s.screen ? s.screen.join(' · ') : s.expr), h('td.cp__mono', null, s.screen ? '' : '= ' + s.res));
      });
      all.append(h('div.table-wrap', { tabindex: '0', role: 'region', 'aria-label': 'Todos los pasos (desplazable)' }, h('table.table.table--compact', null,
        h('caption', null, groups[gi].title + ': todos los pasos'), h('thead', null, h('tr', null, h('th', { scope: 'col' }, '#'), h('th', { scope: 'col' }, 'Qué se calcula'), h('th', { scope: 'col' }, 'Qué se teclea'), h('th', { scope: 'col' }, 'Resultado'))), h('tbody', null, rows))));
    }
    groups.forEach(function (g, i) {
      var b = h('button.cp__tab', { type: 'button', role: 'tab', 'aria-selected': i === 0 ? 'true' : 'false' }, g.title);
      b.addEventListener('click', function () { gi = i; si = 0; render(); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        gi = (i + d + groups.length) % groups.length; si = 0; render(); tabs.children[gi].focus(); e.preventDefault();
      });
      tabs.append(b);
    });
    prev.addEventListener('click', function () { if (si > 0) { si--; render(); } });
    next.addEventListener('click', function () { if (si < stepsOf().length - 1) { si++; render(); } });
    play.addEventListener('click', function () { if (timer) { stop(); showFinal(stepsOf()[si]); } else type(); });
    reset.addEventListener('click', function () { si = 0; render(); });
    view.addEventListener('click', function () {
      mode = mode === 'all' ? 'step' : 'all'; view.setAttribute('aria-pressed', mode === 'all' ? 'true' : 'false');
      view.textContent = mode === 'all' ? 'Volver al paso a paso' : 'Ver todos los pasos';
      if (mode === 'all') { all.hidden = false; drawAll(); } else all.hidden = true;
    });
    el.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('[role="tablist"]')) return;
      if (e.key === 'ArrowRight' && !next.disabled && e.altKey) { next.click(); } else if (e.key === 'ArrowLeft' && !prev.disabled && e.altKey) { prev.click(); }
    });
    render();
  });
})(window);
