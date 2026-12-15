// Lily Block shared helpers (used by background.js, options.js and tests.js).
(function (root) {
  // Turn user input like "https://www.Example.com/path" into "example.com". Returns '' if invalid.
  function normalizeDomain(input) {
    let s = String(input || '').trim().toLowerCase();
    if (!s) return '';
    s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').split(/[\/?#]/)[0].split('@').pop().split(':')[0];
    s = s.replace(/^\*\./, '').replace(/^www\./, '').replace(/\.$/, '');
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s)) return '';
    if (s.split('.').some((p) => !p || p.length > 63 || p.startsWith('-') || p.endsWith('-'))) return '';
    return s;
  }
  // True when host is domain or a subdomain of it (same logic Chrome uses for requestDomains).
  function hostMatches(host, domain) {
    host = String(host || '').toLowerCase().replace(/\.$/, '');
    return !!domain && (host === domain || host.endsWith('.' + domain));
  }
  // The list entry that covers host, or null.
  function findCovering(list, host) {
    return (list || []).find((d) => hostMatches(host, d)) || null;
  }
  function uniqueDomains(list) {
    const out = [];
    for (const d of list || []) { const n = normalizeDomain(d); if (n && !out.includes(n)) out.push(n); }
    return out;
  }
  const api = { normalizeDomain, hostMatches, findCovering, uniqueDomains };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LilyLib = api;
})(typeof self !== 'undefined' ? self : this);
