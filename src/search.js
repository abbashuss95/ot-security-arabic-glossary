/* Search logic for the glossary page.
 * Works in the browser (window.GlossarySearch) and in Node (module.exports),
 * so tests/search.test.mjs can test exactly the code the page runs. */
(function (root) {
  'use strict';

  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g; // tashkeel + tatweel
  var ARABIC_DIGITS = /[\u0660-\u0669]/g;

  /** Make Arabic and English text comparable: lower case, no diacritics,
   *  one form for alef, ya, ta marbuta and hamza seats, plain digits. */
  function normalize(text) {
    return String(text == null ? '' : text)
      .toLowerCase()
      .replace(DIACRITICS, '')
      .replace(ARABIC_DIGITS, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\p{L}\p{N}.]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Split a query into tokens. A leading Arabic "ال" is optional when matching. */
  function tokens(query) {
    var q = normalize(query);
    return q ? q.split(' ') : [];
  }

  function variants(tok) {
    var v = [tok];
    if (tok.length > 3 && tok.indexOf('ال') === 0) v.push(tok.slice(2));
    if (tok.length > 3 && (tok.indexOf('وال') === 0 || tok.indexOf('بال') === 0)) v.push(tok.slice(3));
    return v;
  }

  function has(hay, tok) {
    var v = variants(tok);
    for (var i = 0; i < v.length; i++) if (hay.indexOf(v[i]) !== -1) return true;
    return false;
  }

  /** Pre-compute normalized text for each term once. */
  function index(terms) {
    return terms.map(function (t) {
      var names = [t.ar, t.en, t.abbr || '', t.id.replace(/-/g, ' ')].concat(t.ar_alt || []);
      return {
        term: t,
        names: names.map(normalize).filter(Boolean),
        nameText: ' ' + names.map(normalize).join(' | ') + ' ',
        bodyText: normalize([t.def_ar, t.example_ar, t.def_en, (t.refs || []).join(' ')].join(' '))
      };
    });
  }

  /** Return matching terms, best first. Every token must appear somewhere. */
  function search(idx, query) {
    var toks = tokens(query);
    if (!toks.length) return idx.map(function (e) { return e.term; });
    var q = toks.join(' ');
    var out = [];
    idx.forEach(function (e, order) {
      var score = 0;
      for (var i = 0; i < toks.length; i++) {
        var inName = has(e.nameText, toks[i]);
        if (!inName && !has(e.bodyText, toks[i])) return; // AND
        score += inName ? 10 : 1;
      }
      e.names.forEach(function (n) {
        var qv = variants(q);
        for (var j = 0; j < qv.length; j++) {
          if (n === qv[j]) score += 100;
          else if (n.indexOf(qv[j]) === 0) score += 40;
          else if ((' ' + n + ' ').indexOf(' ' + qv[j] + ' ') !== -1) score += 25;
        }
      });
      out.push({ term: e.term, score: score, order: order });
    });
    out.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return out.map(function (r) { return r.term; });
  }

  var api = { normalize: normalize, tokens: tokens, index: index, search: search };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GlossarySearch = api;
})(typeof window !== 'undefined' ? window : this);
