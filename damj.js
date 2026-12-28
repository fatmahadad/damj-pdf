(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Damj = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function clean(value) { return String(value == null ? '' : value).trim(); }

  // "1-3, 5, 8-" for a 10-page file becomes [1,2,3,5,8,9,10].
  function parseRange(spec, pageCount) {
    var total = Math.floor(Number(pageCount));
    var text = clean(spec).toLowerCase();
    if (!total || total < 1) return { pages: [], error: 'لم يُحدَّد عدد صفحات الملف' };
    if (!text) return { pages: [], error: 'اكتب نطاق الصفحات، مثل 1-3, 5' };
    if (text === 'all' || text === 'كل' || text === 'الكل') {
      return { pages: rangeOf(1, total), error: null };
    }
    var pages = [];
    var seen = {};
    var tokens = text.split(',');
    for (var i = 0; i < tokens.length; i += 1) {
      var token = clean(tokens[i]);
      if (!token) continue;
      var single = token.match(/^(\d+)$/);
      var span = token.match(/^(\d*)\s*-\s*(\d*)$/);
      var from, to;
      if (single) {
        from = to = Number(single[1]);
      } else if (span) {
        from = span[1] === '' ? 1 : Number(span[1]);
        to = span[2] === '' ? total : Number(span[2]);
        if (from > to) { var swap = from; from = to; to = swap; }
      } else {
        return { pages: [], error: '«' + token + '» ليس نطاقًا صالحًا' };
      }
      if (from < 1 || to > total) {
        return { pages: [], error: 'الصفحة ' + (from < 1 ? from : to) + ' خارج الملف (عدد الصفحات ' + total + ')' };
      }
      for (var page = from; page <= to; page += 1) {
        if (!seen[page]) { seen[page] = true; pages.push(page); }
      }
    }
    if (!pages.length) return { pages: [], error: 'لم يُقرأ أي رقم صفحة من النص' };
    return { pages: pages, error: null };
  }

  function rangeOf(from, to) {
    var out = [];
    for (var i = from; i <= to; i += 1) out.push(i);
    return out;
  }

  // The shortest way to write a list of pages back: "1-3, 5, 8-10".
  function compress(pages) {
    var list = (pages || []).slice().sort(function (a, b) { return a - b; });
    if (!list.length) return '';
    var parts = [];
    var start = list[0];
    var previous = list[0];
    for (var i = 1; i <= list.length; i += 1) {
      var current = list[i];
      if (current === previous + 1) { previous = current; continue; }
      parts.push(start === previous ? String(start) : start + '-' + previous);
      start = current;
      previous = current;
    }
    return parts.join(', ');
  }

  // Splitting treats every comma group as one output file.
  function splitRanges(spec, pageCount) {
    var text = clean(spec);
    if (!text) return { ranges: [], error: 'اكتب ما تريد استخراجه، مثل 1-3, 5' };
    var tokens = text.split(',').map(clean).filter(Boolean);
    var ranges = [];
    for (var i = 0; i < tokens.length; i += 1) {
      var parsed = parseRange(tokens[i], pageCount);
      if (parsed.error) return { ranges: [], error: parsed.error };
      ranges.push({ pages: parsed.pages, label: compress(parsed.pages) });
    }
    return { ranges: ranges, error: null };
  }

  function everyPage(pageCount) {
    var total = Math.floor(Number(pageCount));
    if (!total || total < 1) return [];
    return rangeOf(1, total).map(function (page) {
      return { pages: [page], label: String(page) };
    });
  }

  function baseName(name) {
    return String(name || 'document').replace(/\.[^.\\/]+$/, '') || 'document';
  }

  function outputName(name, label, index) {
    var safe = String(label || '').replace(/[^0-9a-z\-]+/gi, '_').replace(/^-+|-+$/g, '');
    var suffix = safe ? 'pages-' + safe : 'part-' + (Number(index || 0) + 1);
    return baseName(name) + '-' + suffix + '.pdf';
  }

  function totalPages(list) {
    return (list || []).reduce(function (sum, item) { return sum + (Number(item && item.pages) || 0); }, 0);
  }

  function formatBytes(bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) return n + ' بايت';
    var kb = n / 1024;
    if (kb < 1024) return (Math.round(kb * 10) / 10) + ' ك.ب';
    return (Math.round((kb / 1024) * 10) / 10) + ' م.ب';
  }

  return {
    parseRange: parseRange,
    compress: compress,
    splitRanges: splitRanges,
    everyPage: everyPage,
    outputName: outputName,
    totalPages: totalPages,
    formatBytes: formatBytes,
    rangeOf: rangeOf
  };
});
