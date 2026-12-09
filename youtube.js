// Lily Block YouTube helper: skips/fast-forwards video ads and hides ad panels.
(() => {
  chrome.runtime.sendMessage({ type: 'cosmeticOn', host: location.hostname }, (r) => {
    if (chrome.runtime.lastError || !r || !r.on) return;
    const css = document.createElement('style');
    css.textContent = 'ytd-ad-slot-renderer,ytd-in-feed-ad-layout-renderer,ytd-promoted-sparkles-web-renderer,' +
      '#player-ads,#masthead-ad,ytd-banner-promo-renderer,ytd-statement-banner-renderer,.ytp-ad-overlay-container' +
      '{display:none!important}';
    document.documentElement.appendChild(css);
    setInterval(() => {
      const player = document.querySelector('.html5-video-player');
      if (!player || !player.classList.contains('ad-showing')) return;
      const skip = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button');
      if (skip) { skip.click(); return; }
      const v = player.querySelector('video');
      if (v && isFinite(v.duration)) { v.muted = true; v.currentTime = v.duration; }
    }, 300);
  });
})();
