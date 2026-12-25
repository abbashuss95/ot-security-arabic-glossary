/* Glossary page behaviour. Builds every card with textContent (never innerHTML
 * from data), so text in the data can't inject markup. */
(function () {
  'use strict';
  var S = window.GlossarySearch;
  var DATA = JSON.parse(document.getElementById('glossary-data').textContent);
  var TERMS = DATA.terms;
  var CATS = DATA.categories;
  var CAT = {}; CATS.forEach(function (c) { CAT[c.id] = c; });
  var BY_ID = {}; TERMS.forEach(function (t) { BY_ID[t.id] = t; });
  var IDX = S.index(TERMS);

  var $ = function (id) { return document.getElementById(id); };
  var q = $('q'), results = $('results'), count = $('count'), empty = $('empty');
  var state = { q: '', cat: 'all', sort: 'cat' };

  var FILTERS = [{ id: 'all', ar: 'الكل' }, { id: 'starter', ar: 'ابدأ هنا' }, { id: 'nca', ar: 'تسمية الهيئة' }]
    .concat(CATS.map(function (c) { return { id: c.id, ar: c.ar }; }));

  function inFilter(t, f) {
    if (f === 'all') return true;
    if (f === 'starter') return !!t.starter;
    if (f === 'nca') return !!t.nca;
    return t.cat === f;
  }

  /* ---------- small DOM helpers ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function highlighter(query) {
    var raw = String(query || '').trim().split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!raw.length) return null;
    return new RegExp('(' + raw.map(escapeRe).join('|') + ')', 'gi');
  }
  function fill(node, text, re) {
    if (!re) { node.textContent = text; return node; }
    var last = 0; text.replace(re, function (m, _g, off) {
      if (off > last) node.appendChild(document.createTextNode(text.slice(last, off)));
      node.appendChild(el('mark', null, m)); last = off + m.length; return m;
    });
    if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
    return node;
  }

  /* ---------- card ---------- */
  function card(t, re) {
    var c = el('article', 'card');
    c.id = t.id;
    if (t.figure) c.classList.add('wide');
    var h = fill(el('h3'), t.ar, re); c.appendChild(h);
    var en = el('div', 'en');
    var enb = fill(el('b'), t.en, re); en.appendChild(enb);
    if (t.abbr && t.en.indexOf('(' + t.abbr) === -1 && t.en !== t.abbr) en.appendChild(fill(el('span'), ' · ' + t.abbr, re));
    c.appendChild(en);

    var tags = el('div', 'tags');
    tags.appendChild(el('span', 'tag', CAT[t.cat].ar));
    if (t.nca) { var n = el('span', 'tag nca', 'تسمية الهيئة'); n.title = 'التسمية العربية كما في ملحق المصطلحات في OTCC-1:2022'; tags.appendChild(n); }
    if (t.starter) tags.appendChild(el('span', 'tag star', 'ابدأ هنا'));
    c.appendChild(tags);

    c.appendChild(fill(el('p', 'def'), t.def_ar, re));
    var ex = el('p', 'ex'); ex.appendChild(el('b', null, 'مثال: ')); fill(ex, t.example_ar, re); c.appendChild(ex);
    var de = fill(el('p', 'def-en'), t.def_en, re); de.lang = 'en'; c.appendChild(de);

    if (t.figure) {
      var tpl = document.getElementById('fig-' + t.figure);
      if (tpl) { var f = el('figure'); f.appendChild(tpl.content.cloneNode(true)); c.appendChild(f); }
    }
    if (t.ar_alt && t.ar_alt.length) c.appendChild(fill(el('p', 'alt'), 'أسماء أخرى: ' + t.ar_alt.join('، '), re));
    if (t.refs && t.refs.length) { var r = el('p', 'refs', 'المراجع: ' + t.refs.join('، ')); r.dir = 'rtl'; c.appendChild(r); }
    if (t.related && t.related.length) {
      var rel = el('div', 'rel'); rel.appendChild(el('span', null, 'مرتبط:'));
      t.related.forEach(function (id) {
        var o = BY_ID[id]; if (!o) return;
        var a = el('a', null, o.abbr || o.ar); a.href = '#' + id; a.title = o.ar + ' · ' + o.en;
        rel.appendChild(a);
      });
      c.appendChild(rel);
    }
    var foot = el('div', 'cardfoot');
    var cp = el('button', 'copy', 'انسخ رابط المصطلح'); cp.type = 'button'; cp.dataset.id = t.id;
    foot.appendChild(cp); c.appendChild(foot);
    return c;
  }

  /* ---------- render ---------- */
  function sorted(list) {
    if (state.sort === 'ar') return list.slice().sort(function (a, b) { return a.ar.localeCompare(b.ar, 'ar'); });
    if (state.sort === 'en') return list.slice().sort(function (a, b) { return a.en.localeCompare(b.en, 'en', { sensitivity: 'base' }); });
    return list;
  }
  function current() {
    var list = S.search(IDX, state.q).filter(function (t) { return inFilter(t, state.cat); });
    return state.q ? (state.sort === 'cat' ? list : sorted(list)) : sorted(list);
  }
  function render() {
    var list = current();
    var re = highlighter(state.q);
    var frag = document.createDocumentFragment();
    list.forEach(function (t) { frag.appendChild(card(t, re)); });
    results.textContent = '';
    results.appendChild(frag);
    empty.hidden = list.length > 0;
    count.textContent = list.length === TERMS.length ? ('كل المصطلحات: ' + TERMS.length) : ('النتائج: ' + list.length + ' من ' + TERMS.length);
    $('searchbox').classList.toggle('has-text', !!q.value);
    $('intro').hidden = !!state.q || state.cat !== 'all';
    renderChips();
    saveUrl();
  }
  function renderChips() {
    var box = $('chips'); box.textContent = '';
    var base = S.search(IDX, state.q);
    FILTERS.forEach(function (f) {
      var b = el('button', 'chip', f.ar); b.type = 'button'; b.dataset.cat = f.id;
      b.setAttribute('aria-pressed', String(state.cat === f.id));
      b.appendChild(el('span', 'n', String(base.filter(function (t) { return inFilter(t, f.id); }).length)));
      box.appendChild(b);
    });
  }

  /* ---------- URL state: ?q=…&cat=…#term-id ---------- */
  var urlTimer;
  function saveUrl() {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(function () {
      try {
        var p = new URLSearchParams();
        if (state.q) p.set('q', state.q);
        if (state.cat !== 'all') p.set('cat', state.cat);
        if (state.sort !== 'cat') p.set('sort', state.sort);
        var s = p.toString();
        history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
      } catch (e) { /* file:// in some browsers */ }
    }, 250);
  }
  function loadUrl() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    var c = p.get('cat'); if (c && FILTERS.some(function (f) { return f.id === c; })) state.cat = c;
    var s = p.get('sort'); if (s === 'ar' || s === 'en') state.sort = s;
    q.value = state.q; $('sort').value = state.sort;
  }

  function jumpTo(id) {
    if (!BY_ID[id]) return;
    if (!document.getElementById(id)) { state.q = ''; q.value = ''; state.cat = 'all'; render(); }
    var target = document.getElementById(id);
    var bar = document.querySelector('.bar');
    var offset = bar && getComputedStyle(bar).position === 'sticky' ? bar.getBoundingClientRect().height + 12 : 12;
    window.scrollTo(0, target.getBoundingClientRect().top + window.pageYOffset - offset);
    document.querySelectorAll('.card.flash').forEach(function (x) { x.classList.remove('flash'); });
    target.classList.add('flash');
    target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
  }

  /* ---------- events ---------- */
  var typeTimer;
  q.addEventListener('input', function () {
    clearTimeout(typeTimer);
    typeTimer = setTimeout(function () { state.q = q.value.trim(); render(); window.scrollTo(0, 0); }, 120);
  });
  $('clear').addEventListener('click', function () { q.value = ''; state.q = ''; render(); q.focus(); });
  $('reset').addEventListener('click', function (e) { e.preventDefault(); q.value = ''; state.q = ''; state.cat = 'all'; render(); });
  $('sort').addEventListener('change', function () { state.sort = this.value; render(); });
  $('chips').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    state.cat = b.dataset.cat; render();
  });
  results.addEventListener('click', function (e) {
    var a = e.target.closest('.rel a');
    if (a) { e.preventDefault(); var id = a.getAttribute('href').slice(1); history.pushState(null, '', '#' + id); jumpTo(id); return; }
    var cp = e.target.closest('.copy');
    if (cp) {
      var url = location.href.split('#')[0].split('?')[0] + '#' + cp.dataset.id;
      var done = function () { cp.textContent = 'تم النسخ'; setTimeout(function () { cp.textContent = 'انسخ رابط المصطلح'; }, 1500); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () { prompt('انسخ الرابط:', url); });
      else { prompt('انسخ الرابط:', url); }
    }
  });
  window.addEventListener('hashchange', function () { jumpTo(decodeURIComponent(location.hash.slice(1))); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== q && !$('fc').open) { e.preventDefault(); q.focus(); q.select(); }
    else if (e.key === 'Escape' && document.activeElement === q && q.value) { q.value = ''; state.q = ''; render(); }
  });

  /* ---------- theme ---------- */
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    $('theme').textContent = t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي';
    try { localStorage.setItem('glossary-theme', t); } catch (e) { }
  }
  var saved = null; try { saved = localStorage.getItem('glossary-theme'); } catch (e) { }
  var forced = new URLSearchParams(location.search).get('theme');
  setTheme(forced === 'dark' || forced === 'light' ? forced : (saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')));
  $('theme').addEventListener('click', function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });

  /* ---------- print: every term, grouped by section ---------- */
  var printing = false;
  function renderPrint() {
    printing = true;
    results.textContent = '';
    CATS.forEach(function (c) {
      var h = el('h2', 'print-cat', c.ar + ' · ' + c.en); results.appendChild(h);
      TERMS.filter(function (t) { return t.cat === c.id; }).forEach(function (t) { results.appendChild(card(t, null)); });
    });
    empty.hidden = true;
  }
  window.addEventListener('beforeprint', renderPrint);
  window.addEventListener('afterprint', function () { if (printing) { printing = false; render(); } });
  $('print').addEventListener('click', function () { renderPrint(); window.print(); });

  /* ---------- flashcards ---------- */
  var deck = [], pos = 0;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function side() { return document.querySelector('input[name=fcside]:checked').value; }
  function showCard() {
    var t = deck[pos], front = $('fc-front'), back = $('fc-back');
    $('fc-card').classList.remove('open');
    if (side() === 'en') { front.textContent = t.abbr ? t.abbr + ' · ' + t.en : t.en; front.classList.add('ltr'); back.textContent = t.ar + '. ' + t.def_ar; }
    else { front.textContent = t.ar; front.classList.remove('ltr'); back.textContent = t.def_ar; }
    $('fc-count').textContent = 'البطاقة ' + (pos + 1) + ' من ' + deck.length;
    $('fc-flip').textContent = 'اقلب البطاقة';
  }
  $('cards').addEventListener('click', function () {
    deck = shuffle(current().slice()); if (!deck.length) deck = shuffle(TERMS.slice());
    pos = 0; showCard();
    if ($('fc').showModal) $('fc').showModal(); else $('fc').setAttribute('open', '');
  });
  $('fc-flip').addEventListener('click', function () { var o = $('fc-card').classList.toggle('open'); this.textContent = o ? 'أخفِ الإجابة' : 'اقلب البطاقة'; });
  $('fc-next').addEventListener('click', function () { pos = (pos + 1) % deck.length; showCard(); });
  $('fc-open').addEventListener('click', function () { var id = deck[pos].id; $('fc').close(); history.pushState(null, '', '#' + id); jumpTo(id); });
  $('fc-close').addEventListener('click', function () { $('fc').close(); });
  document.querySelectorAll('input[name=fcside]').forEach(function (r) { r.addEventListener('change', showCard); });

  /* ---------- placeholder that always fits the search box ---------- */
  var PLACEHOLDERS = [q.getAttribute('placeholder'), 'ابحث بالعربية أو الإنجليزية…', 'ابحث عن مصطلح…', 'ابحث…'];
  var measure = document.createElement('canvas').getContext('2d');
  function fitPlaceholder() {
    var cs = getComputedStyle(q);
    var room = q.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    measure.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    for (var i = 0; i < PLACEHOLDERS.length; i++) {
      if (measure.measureText(PLACEHOLDERS[i]).width <= room || i === PLACEHOLDERS.length - 1) { q.placeholder = PLACEHOLDERS[i]; return; }
    }
  }
  var fitTimer;
  window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitPlaceholder, 100); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPlaceholder);

  /* ---------- start ---------- */
  loadUrl();
  if (new URLSearchParams(location.search).get('print') === '1') renderPrint(); else render();
  if (location.hash.length > 1) jumpTo(decodeURIComponent(location.hash.slice(1)));
  fitPlaceholder();
  window.__glossaryReady = true;
})();
