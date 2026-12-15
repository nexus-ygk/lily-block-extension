// Lily Block tests. Run: node tests.js
const assert = require('assert');
const fs = require('fs');
const { normalizeDomain, hostMatches, findCovering, uniqueDomains } = require('./lib.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

t('normalizeDomain cleans input', () => {
  assert.strictEqual(normalizeDomain('https://www.Example.com/path?q=1'), 'example.com');
  assert.strictEqual(normalizeDomain('  sub.site.co.uk  '), 'sub.site.co.uk');
  assert.strictEqual(normalizeDomain('*.ads.example.net'), 'ads.example.net');
  assert.strictEqual(normalizeDomain('example.com:8080'), 'example.com');
  assert.strictEqual(normalizeDomain('localhost'), '');
  assert.strictEqual(normalizeDomain('not a domain'), '');
  assert.strictEqual(normalizeDomain('-bad-.com'), '');
  assert.strictEqual(normalizeDomain(''), '');
});
t('hostMatches covers subdomains only', () => {
  assert.ok(hostMatches('news.example.com', 'example.com'));
  assert.ok(hostMatches('example.com', 'example.com'));
  assert.ok(!hostMatches('badexample.com', 'example.com'));
  assert.ok(!hostMatches('example.com', ''));
});
t('findCovering returns parent entry', () => {
  assert.strictEqual(findCovering(['example.com', 'x.org'], 'a.b.example.com'), 'example.com');
  assert.strictEqual(findCovering(['x.org'], 'example.com'), null);
});
t('uniqueDomains dedupes and drops junk', () => {
  assert.deepStrictEqual(uniqueDomains(['Example.com', 'www.example.com', 'junk', 'a.io']), ['example.com', 'a.io']);
});
t('ads.json is a valid DNR ruleset', () => {
  const rules = JSON.parse(fs.readFileSync(__dirname + '/rules/ads.json', 'utf8'));
  const ids = new Set();
  for (const r of rules) {
    assert.ok(Number.isInteger(r.id) && r.id > 0, 'id ' + r.id);
    assert.ok(!ids.has(r.id), 'duplicate id ' + r.id); ids.add(r.id);
    assert.strictEqual(r.action.type, 'block');
    assert.ok(Array.isArray(r.condition.resourceTypes) && r.condition.resourceTypes.length);
    assert.ok(!r.condition.resourceTypes.includes('main_frame'), 'rule ' + r.id + ' must not block whole pages');
    assert.ok(r.condition.requestDomains || r.condition.urlFilter, 'rule ' + r.id + ' has no target');
    for (const d of r.condition.requestDomains || []) assert.strictEqual(normalizeDomain(d), d, 'bad domain ' + d);
  }
  assert.ok(rules.length < 30000);
});
t('manifest versions and files line up', () => {
  const m = JSON.parse(fs.readFileSync(__dirname + '/manifest.json', 'utf8'));
  assert.strictEqual(m.manifest_version, 3);
  assert.match(m.version, /^\d+\.\d+\.\d+$/);
  for (const f of [m.background.service_worker, m.options_page, m.action.default_popup,
    ...m.content_scripts.flatMap((c) => c.js), ...Object.values(m.icons)]) assert.ok(fs.existsSync(__dirname + '/' + f), 'missing ' + f);
  const log = fs.readFileSync(__dirname + '/CHANGELOG.md', 'utf8');
  assert.ok(log.includes(m.version), 'CHANGELOG has no entry for ' + m.version);
});
console.log(`\n${n} tests passed`);
