(() => {
  'use strict';
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  const setMenu = (open) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('is-open', open);
  };
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 760) setMenu(false); });

  const lights = { blue: true, red: true, green: true };
  const captions = {
    '111': 'BLUE + RED + GREEN = WHITE',
    '110': 'BLUE + RED = MAGENTA',
    '101': 'BLUE + GREEN = CYAN',
    '011': 'RED + GREEN = YELLOW',
    '100': 'BLUE — 静かに考える光',
    '010': 'RED — 情熱をもって動く光',
    '001': 'GREEN — 開かれた穏やかな光',
    '000': '光を点けてみよう'
  };
  const caption = document.getElementById('lightCaption');
  const whiteCenter = document.getElementById('whiteCenter');
  const visual = document.querySelector('.light-visual');
  const renderLights = () => {
    const key = ['blue', 'red', 'green'].map(c => lights[c] ? '1' : '0').join('');
    caption.textContent = captions[key];
    whiteCenter.style.opacity = key === '111' ? '1' : '0';
    visual.querySelectorAll('.light-disc').forEach(disc => {
      const name = disc.classList.contains('light-blue') ? 'blue' : disc.classList.contains('light-red') ? 'red' : 'green';
      disc.style.opacity = lights[name] ? '1' : '0';
    });
    document.querySelectorAll('[data-light]').forEach(button => {
      const active = lights[button.dataset.light];
      button.classList.toggle('is-on', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };
  document.querySelectorAll('[data-light]').forEach(button => {
    button.addEventListener('click', () => { lights[button.dataset.light] = !lights[button.dataset.light]; renderLights(); });
  });
  renderLights();
})();
