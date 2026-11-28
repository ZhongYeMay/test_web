const featuredPanel = document.getElementById('featuredVideo');
let featuredVideo = null;

function updateFeaturedVideo(video) {
  if (featuredVideo === video) return;
  featuredVideo = video;
  featuredPanel.hidden = !video;
  featuredPanel.replaceChildren();
  if (!video) return;

  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'featured-play';
  play.setAttribute('aria-label', '播放 ' + video.title);
  play.addEventListener('click', () => openVideo(video.id));

  if (video.thumbnail) {
    const image = new Image();
    image.alt = '';
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = video.thumbnail;
    play.append(image);
  }
  const icon = document.createElement('span');
  icon.className = 'featured-play-icon';
  icon.setAttribute('aria-hidden', 'true');
  play.append(icon);
  if (video.duration && video.duration !== '--:--') {
    const duration = document.createElement('span');
    duration.className = 'dur';
    duration.textContent = video.duration;
    play.append(duration);
  }

  const title = document.createElement('h2');
  title.textContent = video.title;
  const meta = document.createElement('p');
  meta.textContent = [video.channel, video.category, video.published].filter(Boolean).join(' · ');
  featuredPanel.append(play, title, meta);
}

(() => {
  const root = document.documentElement;
  const theme = document.getElementById('themeBtn');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function setLight(light) {
    root.classList.toggle('light', light);
    theme.setAttribute('aria-label', light ? '切换深色主题' : '切换浅色主题');
    themeColor.content = light ? '#f7f7f8' : '#1b1c1f';
  }

  try { setLight(localStorage.getItem('nova-mayos-theme') === 'light'); } catch {}
  theme.addEventListener('click', () => {
    const light = !root.classList.contains('light');
    setLight(light);
    try { localStorage.setItem('nova-mayos-theme', light ? 'light' : 'dark'); } catch {}
  });

  const menu = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const narrow = matchMedia('(max-width: 760px)');
  function toggleMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  }

  menu.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && narrow.matches) toggleMenu(false);
  });
  document.addEventListener('click', event => {
    if (document.body.classList.contains('menu-open') && !nav.contains(event.target) && !menu.contains(event.target)) {
      toggleMenu(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  narrow.addEventListener('change', () => toggleMenu(false));

  function updateNavigation() {
    const current = location.hash || '#main';
    nav.querySelectorAll('.nav:first-child a[href^="#"]').forEach(link => {
      const active = link.hash === current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('hashchange', updateNavigation);
  updateNavigation();
})();
