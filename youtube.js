// Lily Block YouTube helper: skips/fast-forwards video ads and hides ad panels.
(() => {
  chrome.runtime.sendMessage({ type: 'cosmeticOn', host: location.hostname }, (r) => {
    if (chrome.runtime.lastError || !r || !r.on) return;
    const css = document.createElement('style');
    css.textContent = 'ytd-ad-slot-renderer,ytd-in-feed-ad-layout-renderer,ytd-promoted-sparkles-web-renderer,' +
      '#player-ads,#masthead-ad,ytd-banner-promo-renderer,ytd-statement-banner-renderer,.ytp-ad-overlay-container,' +
      'ytd-companion-slot-renderer,ytd-action-companion-ad-renderer,ytd-display-ad-renderer' +
      '{display:none!important}';
    document.documentElement.appendChild(css);
    // Remember whether *we* muted the video, so the real video is unmuted again after the ad.
    let mutedByUs = false;
    setInterval(() => {
      const player = document.querySelector('.html5-video-player');
      const v = player && player.querySelector('video');
      if (!player || !player.classList.contains('ad-showing')) {
        if (mutedByUs && v) { v.muted = false; }
        mutedByUs = false;
        return;
      }
      const skip = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button');
      if (skip) { skip.click(); return; }
      if (v && isFinite(v.duration) && v.duration > 0) {
        if (!v.muted) { v.muted = true; mutedByUs = true; }
        v.currentTime = v.duration;
      }
    }, 300);
  });
})();
