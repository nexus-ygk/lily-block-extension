const $ = (id) => document.getElementById(id);
(async () => {
  $('ver').textContent = 'v' + chrome.runtime.getManifest().version;
  $('opts').onclick = () => chrome.runtime.openOptionsPage();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let host = '';
  try {
    const u = new URL(tab.url);
    // Only real web pages can be paused (not chrome://, file:// or the new tab page).
    if (/^https?:$/.test(u.protocol)) host = u.hostname.replace(/^www\./, '');
  } catch (e) {}
  $('host').textContent = host || 'No site';
  try {
    const m = await chrome.declarativeNetRequest.getMatchedRules({ tabId: tab.id });
    // Count only real blocks, not the "pause this site" allow rule.
    const blocks = m.rulesMatchedInfo.filter((x) => x.rule.rulesetId === 'ads' ||
      (x.rule.rulesetId === '_dynamic' && x.rule.ruleId >= 20000));
    $('count').textContent = String(blocks.length);
  } catch (e) {
    try { $('count').textContent = (await chrome.action.getBadgeText({ tabId: tab.id })) || '0'; } catch (_) {}
  }
  const paint = (s) => {
    $('toggle').className = s.enabled ? 'on' : 'off';
    $('toggle').textContent = s.enabled ? 'Blocking ON' : 'Blocking OFF';
    $('site').className = s.allowed ? 'allowed' : '';
    $('site').textContent = s.allowed ? 'Resume on this site' : 'Pause on this site';
    $('site').disabled = !host;
    $('host').textContent = !host ? 'No site' : (s.allowed && s.by && s.by !== host ? host + ' (paused via ' + s.by + ')' : host);
    $('total').textContent = Number(s.total || 0).toLocaleString();
  };
  let s = await chrome.runtime.sendMessage({ type: 'state', host });
  paint(s);
  $('toggle').onclick = async () => { const r = await chrome.runtime.sendMessage({ type: 'toggle' }); s.enabled = r.enabled; paint(s); chrome.tabs.reload(tab.id); };
  $('site').onclick = async () => { const r = await chrome.runtime.sendMessage({ type: 'allow', host }); s.allowed = r.allowed; s.by = r.by; paint(s); chrome.tabs.reload(tab.id); };
})();
