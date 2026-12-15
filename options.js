// Lily Block options page: manage paused sites, custom blocked domains, backup/restore.
const $ = (id) => document.getElementById(id);
const { normalizeDomain, uniqueDomains } = window.LilyLib;
let state = { enabled: true, allow: [], custom: [] };

const say = (t) => { $('msg').textContent = t; if (t) setTimeout(() => { if ($('msg').textContent === t) $('msg').textContent = ''; }, 4000); };

function renderList(ul, items, key) {
  ul.textContent = '';
  if (!items.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'None yet.'; ul.appendChild(li); return; }
  for (const d of items) {
    const li = document.createElement('li');
    const span = document.createElement('span'); span.textContent = d;
    const b = document.createElement('button'); b.textContent = 'Remove';
    b.onclick = () => save({ [key]: state[key].filter((x) => x !== d) });
    li.append(span, b); ul.appendChild(li);
  }
}
function render() { renderList($('allowList'), state.allow, 'allow'); renderList($('customList'), state.custom, 'custom'); }
async function save(patch) { state = await chrome.runtime.sendMessage({ type: 'setLists', ...patch }); render(); }

function hookForm(formId, inputId, key) {
  $(formId).onsubmit = async (e) => {
    e.preventDefault();
    const d = normalizeDomain($(inputId).value);
    if (!d) { say('That does not look like a domain (try something like example.com).'); return; }
    if (state[key].includes(d)) { say(d + ' is already in the list.'); return; }
    await save({ [key]: [...state[key], d] });
    $(inputId).value = '';
  };
}
hookForm('allowForm', 'allowIn', 'allow');
hookForm('customForm', 'customIn', 'custom');

$('export').onclick = () => {
  const data = { app: 'lily-block', version: chrome.runtime.getManifest().version, enabled: state.enabled, allow: state.allow, custom: state.custom };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = 'lily-block-settings.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data || (data.allow && !Array.isArray(data.allow)) || (data.custom && !Array.isArray(data.custom))) throw new Error('bad');
    await save({ allow: uniqueDomains(data.allow || []), custom: uniqueDomains(data.custom || []),
      enabled: typeof data.enabled === 'boolean' ? data.enabled : state.enabled });
    say('Imported ' + state.allow.length + ' paused sites and ' + state.custom.length + ' blocked domains.');
  } catch (err) { say('Could not read that file. Pick a lily-block-settings.json export.'); }
};
$('reset').onclick = async () => { await chrome.runtime.sendMessage({ type: 'resetStats' }); say('Counter reset.'); };

chrome.runtime.sendMessage({ type: 'state' }).then((s) => { state = s; render(); });
