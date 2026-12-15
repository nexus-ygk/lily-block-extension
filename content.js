// Lily Block cosmetic filter: hides common ad containers left behind by blocked requests.
(() => {
  const SEL = [
    'ins.adsbygoogle', '[id^="google_ads_iframe"]', '[id^="div-gpt-ad"]', '[data-google-query-id]',
    'iframe[src*="doubleclick.net"]', 'iframe[src*="googlesyndication"]', 'iframe[src*="amazon-adsystem"]',
    '.adsbygoogle', '.ad-slot', '.ad-container', '.ad-wrapper', '.ad-banner', '.ad_unit', '.adunit',
    '.advertisement', '.sponsored-ad', '[aria-label="Advertisement"]', '[id^="taboola-"]', '.trc_rbox_container',
    '.OUTBRAIN', '[data-widget-id*="outbrain"]', '.mgbox', '[id^="rcjsload"]', '.adthrive-ad', '.mv-ad-box',
    '[class^="ezoic-ad"]', '.ezoic-ad'
  ].join(',');
  // Inside an iframe, a paused site is decided by the top page, not the frame's own host.
  let host = location.hostname;
  try {
    if (window.top !== window) {
      const ao = location.ancestorOrigins;
      if (ao && ao.length) host = new URL(ao[ao.length - 1]).hostname;
    }
  } catch (e) {}
  chrome.runtime.sendMessage({ type: 'cosmeticOn', host }, (r) => {
    if (chrome.runtime.lastError || !r || !r.on) return;
    const style = document.createElement('style');
    style.textContent = SEL + '{display:none!important;visibility:hidden!important;height:0!important;min-height:0!important}';
    (document.head || document.documentElement).appendChild(style);
    if (window.top !== window) return;
    let reported = 0, timer = 0;
    const count = () => {
      timer = 0;
      const n = document.querySelectorAll(SEL).length;
      if (n > reported) {
        try { chrome.runtime.sendMessage({ type: 'hidden', n: n - reported }); } catch (e) { return; }
        reported = n;
      }
    };
    const later = () => { if (!timer) timer = setTimeout(count, 1500); };
    addEventListener('load', later);
    // Ads injected after load (infinite scroll, lazy slots) are counted too.
    const start = () => new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
    if (document.documentElement) start();
  });
})();
