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
  chrome.runtime.sendMessage({ type: 'cosmeticOn', host: location.hostname }, (r) => {
    if (chrome.runtime.lastError || !r || !r.on) return;
    const style = document.createElement('style');
    style.textContent = SEL + '{display:none!important;visibility:hidden!important;height:0!important;min-height:0!important}';
    (document.head || document.documentElement).appendChild(style);
    if (window.top !== window) return;
    let reported = 0;
    const count = () => {
      const n = document.querySelectorAll(SEL).length;
      if (n > reported) { chrome.runtime.sendMessage({ type: 'hidden', n: n - reported }); reported = n; }
    };
    addEventListener('load', () => setTimeout(count, 1500));
  });
})();
