// Lily Block background: global on/off, per-site allowlist, badge counts.
const ALLOW_BASE = 1000;

async function getState() {
  const s = await chrome.storage.local.get({ enabled: true, allow: [], total: 0 });
  return s;
}

async function applyState() {
  const { enabled, allow } = await getState();
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    enabled ? { enableRulesetIds: ['ads'] } : { disableRulesetIds: ['ads'] });
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  const addRules = allow.map((d, i) => ({
    id: ALLOW_BASE + i, priority: 10,
    action: { type: 'allowAllRequests' },
    condition: { requestDomains: [d], resourceTypes: ['main_frame', 'sub_frame'] }
  }));
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old.map((r) => r.id), addRules });
}

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: true });
  await chrome.action.setBadgeBackgroundColor({ color: '#c8102e' });
  applyState();
});
chrome.runtime.onStartup.addListener(applyState);

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    const s = await getState();
    if (msg.type === 'state') {
      reply({ ...s, allowed: msg.host ? s.allow.includes(msg.host) : false });
    } else if (msg.type === 'toggle') {
      await chrome.storage.local.set({ enabled: !s.enabled }); await applyState();
      reply({ enabled: !s.enabled });
    } else if (msg.type === 'allow') {
      const allow = s.allow.includes(msg.host) ? s.allow.filter((d) => d !== msg.host) : [...s.allow, msg.host];
      await chrome.storage.local.set({ allow }); await applyState();
      reply({ allowed: allow.includes(msg.host) });
    } else if (msg.type === 'hidden') {
      await chrome.storage.local.set({ total: s.total + (msg.n || 0) }); reply({});
    } else if (msg.type === 'cosmeticOn') {
      const host = msg.host || '';
      reply({ on: s.enabled && !s.allow.some((d) => host === d || host.endsWith('.' + d)) });
    }
  })();
  return true;
});
