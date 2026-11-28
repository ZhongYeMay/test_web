(() => {
  const loadScript = (src, onload) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = onload || null;
    script.onerror = () => console.warn(`NOVA VIDEO: failed to load ${src}`);
    document.body.appendChild(script);
  };

  const loadStyle = href => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  };

  loadStyle('assets/community-tags.css');
  loadStyle('assets/release-playcount.css');
  loadStyle('assets/cloud-engagement.css?v=077');

  const isNovaHomepage = document.body.classList.contains('nova-site');
  loadScript('assets/watch-progress-core-072.js', () => {
    loadScript(isNovaHomepage ? 'assets/community-tags.js?v=mayos-1' : 'assets/community-tags.js', () => {
      loadScript('assets/cloud-engagement.js?v=077', () => {
        if (!isNovaHomepage) loadScript('assets/contribute.js');
      });
    });
  });
})();
