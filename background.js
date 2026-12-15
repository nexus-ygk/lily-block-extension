// Lily Block background: global on/off, per-site pause list, custom blocked domains, badge counts.
importScripts('lib.js');
const { normalizeDomain, findCovering, uniqueDomains } = self.LilyLib;
const ALLOW_BASE = 1000;   // dynamic allow rules for paused sites
const CUSTOM_BASE = 20000; // dynamic block rules for the user's own blocked domains
const ALL_TYPES = ['script', 'image', 'xmlhttprequest', 'sub_frame', 'media', 'ping', 'other',
  'websocket', 'stylesheet', 'font', 'object'];

async function getState() {
  return chrome.storage.local.get({ enabled: true, allow: [], custom: [], total: 0 });
}

async function applyState() {
  const { enabled, allow, custom } = await getState();
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    enabled ? { enableRulesetIds: ['ads'] } : { disableRulesetIds: ['ads'] });
  const addRules = [];
  allow.forEach((d, i) => addRules.push({
    id: ALLOW_BASE + i, priority: 10,
    action: { type: 'allowAllRequests' },
    condition: { requestDomains: [d], resourceTypes: ['main_frame', 'sub_frame'] }
  }));
  // Custom block rules follow the global switch too.
  if (enabled) custom.forEach((d, i) => addRules.push({
    id: CUSTOM_BASE + i, priority: 1,
    action: { type: 'block' },
    condition: { requestDomains: [d], resourceTypes: ALL_TYPES }
  }));
  const old = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old.map((r) => r.id), addRules });
}

async function setupBadge() {
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: true });
  await chrome.action.setBadgeBackgroundColor({ color: '#c8102e' });
}

chrome.runtime.onInstalled.addListener(async () => { await setupBadge(); await applyState(); });
// Badge colour is not kept across browser restarts, so set it again on startup.
chrome.runtime.onStartup.addListener(async () => { await setupBadge(); await applyState(); });

// Pause/resume a site. If a parent domain covers this host, resuming removes that parent entry.
async function toggleAllow(host) {
  const s = await getState();
  const d = normalizeDomain(host);
  if (!d) return { allowed: false, by: null };
  const cover = findCovering(s.allow, d);
  const allow = cover ? s.allow.filter((x) => x !== cover) : [...s.allow, d];
  await chrome.storage.local.set({ allow });
  await applyState();
  const by = findCovering(allow, d);
  return { allowed: !!by, by };
}

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'toggle-site') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let host = '';
  try { const u = new URL(tab.url); if (/^https?:$/.test(u.protocol)) host = u.hostname; } catch (e) {}
  if (!host) return;
  await toggleAllow(host);
  chrome.tabs.reload(tab.id);
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    const s = await getState();
    if (msg.type === 'state') {
      const by = msg.host ? findCovering(s.allow, normalizeDomain(msg.host)) : null;
      reply({ ...s, allowed: !!by, by });
    } else if (msg.type === 'toggle') {
      await chrome.storage.local.set({ enabled: !s.enabled }); await applyState();
      reply({ enabled: !s.enabled });
    } else if (msg.type === 'allow') {
      reply(await toggleAllow(msg.host));
    } else if (msg.type === 'setLists') {
      // From the options page: replace the pause list and/or custom block list.
      const patch = {};
      if (Array.isArray(msg.allow)) patch.allow = uniqueDomains(msg.allow);
      if (Array.isArray(msg.custom)) patch.custom = uniqueDomains(msg.custom);
      if (typeof msg.enabled === 'boolean') patch.enabled = msg.enabled;
      await chrome.storage.local.set(patch); await applyState();
      reply(await getState());
    } else if (msg.type === 'resetStats') {
      await chrome.storage.local.set({ total: 0 }); reply({});
    } else if (msg.type === 'hidden') {
      await chrome.storage.local.set({ total: s.total + Math.max(0, msg.n || 0) }); reply({});
    } else if (msg.type === 'cosmeticOn') {
      reply({ on: s.enabled && !findCovering(s.allow, msg.host || '') });
    } else {
      reply({});
    }
  })();
  return true;
});
