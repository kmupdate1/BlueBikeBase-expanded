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


/* =========================================
   BlueBikeBase — Side Invitation
   ========================================= */
(() => {
  'use strict';

  if (!document.querySelector('#home.hero')) return;
  if (document.getElementById('bbbInvitation')) return;

  const style = document.createElement('style');

  style.textContent = `
    #bbbInvitation {
      --tab-width: 34px;

      position: fixed;
      top: 50%;
      right: 0;
      z-index: 90;

      display: flex;
      align-items: stretch;

      width: min(334px, calc(100vw - 24px));

      transform:
        translate3d(
          calc(100% - var(--tab-width)),
          -50%,
          0
        );

      transition:
        transform .85s cubic-bezier(.22, 1, .36, 1);

      filter: drop-shadow(
        0 12px 32px rgba(0, 0, 0, .18)
      );

      box-sizing: border-box;
    }

    #bbbInvitation.is-open {
      transform: translate3d(0, -50%, 0);
    }

    /* 右端に残る縦長のタブ */

    #bbbInvitation .invitation-tab {
      flex: 0 0 var(--tab-width);
      width: var(--tab-width);
      box-sizing: border-box;

      display: flex;
      align-items: center;
      justify-content: center;
      gap: 13px;

      writing-mode: vertical-rl;

      margin: 0;
      padding: 18px 0;

      appearance: none;

      background: rgba(8, 19, 31, .88);
      color: #c6ddcb;

      border: 1px solid rgba(188, 215, 194, .3);
      border-right: 0;
      border-radius: 3px 0 0 3px;

      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);

      font-family: inherit;
      font-size: 9px;
      font-weight: 500;
      letter-spacing: .24em;

      cursor: pointer;

      transition:
        background .6s ease,
        color .6s ease;
    }

    #bbbInvitation .invitation-tab:hover {
      background: rgba(19, 39, 48, .98);
      color: #edf6ee;
    }

    #bbbInvitation .invitation-dot {
      display: block;

      width: 5px;
      height: 5px;

      flex-shrink: 0;
      border-radius: 50%;

      background: #b7d3b8;
      box-shadow:
        0 0 12px rgba(183, 211, 184, .5);
    }

    /* 展開される招待状 */

    #bbbInvitation .invitation-panel {
      flex: 1;
      min-width: 0;

      padding: 28px 24px;
      box-sizing: border-box;

      background: rgba(8, 19, 31, .94);

      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);

      border: 1px solid rgba(188, 215, 194, .3);

      color: #edf3ef;

      opacity: 0;

      transition:
        opacity .6s ease;
    }

    #bbbInvitation.is-open .invitation-panel {
      opacity: 1;
    }

    #bbbInvitation .invitation-kicker {
      display: block;

      margin: 0 0 23px;

      font-size: 9px;
      font-weight: 600;
      letter-spacing: .2em;

      color: #b9d5c3;
    }

    #bbbInvitation .invitation-title {
      margin: 0;

      color: #f1f3ef;

      font-size: 25px;
      font-weight: 500;
      line-height: 1.65;
      letter-spacing: .06em;
    }

    #bbbInvitation .invitation-description {
      margin: 17px 0 25px;

      color: #bdccca;

      font-size: 12px;
      line-height: 2;
      letter-spacing: .05em;
    }

    #bbbInvitation .invitation-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;

      padding-top: 18px;

      border-top:
        1px solid rgba(198, 221, 203, .22);

      color: #d2e5d4;
      text-decoration: none;

      font-size: 10px;
      font-weight: 600;
      letter-spacing: .14em;

      transition: color .4s ease;
    }

    #bbbInvitation .invitation-link:hover {
      color: #ffffff;
    }

    #bbbInvitation .invitation-arrow {
      display: inline-block;
      font-size: 17px;

      transition:
        transform .6s cubic-bezier(.22, 1, .36, 1);
    }

    #bbbInvitation .invitation-link:hover
    .invitation-arrow {
      transform: translate(3px, -3px);
    }

    #bbbInvitation button:focus-visible,
    #bbbInvitation a:focus-visible {
      outline: 2px solid #c6ddcb;
      outline-offset: -3px;
    }

    /* スマートフォン */

    @media (max-width: 760px) {
      #bbbInvitation {
        --tab-width: 29px;

        top: 58%;

        width: min(300px, calc(100vw - 20px));
      }

      #bbbInvitation .invitation-tab {
        font-size: 8px;
        letter-spacing: .18em;
      }

      #bbbInvitation .invitation-panel {
        padding: 23px 20px;
      }

      #bbbInvitation .invitation-title {
        font-size: 22px;
      }

      #bbbInvitation .invitation-description {
        font-size: 11px;
      }
    }

    /* 高さの小さい画面 */

    @media (max-height: 460px) {
      #bbbInvitation {
        top: 50%;
      }

      #bbbInvitation .invitation-panel {
        max-height: 80vh;
        overflow-y: auto;
        padding: 16px 20px;
      }

      #bbbInvitation .invitation-kicker {
        margin-bottom: 10px;
      }

      #bbbInvitation .invitation-description {
        margin: 10px 0 15px;
      }
    }

    /* アニメーション軽減設定への対応 */

    @media (prefers-reduced-motion: reduce) {
      #bbbInvitation,
      #bbbInvitation * {
        transition: none !important;
        animation: none !important;
      }
    }
  `;

  document.head.append(style);

  const drawer = document.createElement('aside');

  drawer.id = 'bbbInvitation';

  drawer.setAttribute(
    'aria-label',
    'BlueBikeBaseからの招待'
  );

  drawer.innerHTML = `
    <button
      class="invitation-tab"
      type="button"
      aria-label="招待状を開く"
      aria-expanded="false"
      aria-controls="bbbInvitationPanel"
    >
      <span
        class="invitation-dot"
        aria-hidden="true"
      ></span>
      INVITATION
    </button>

    <div
      class="invitation-panel"
      id="bbbInvitationPanel"
      inert
    >
      <span class="invitation-kicker">
        AN OPEN INVITATION
      </span>

      <p class="invitation-title">
        ともに、<br>
        次の景色へ。
      </p>

      <p class="invitation-description">
        ソフトウェアを探究する仲間へ。<br>
        小さな出会いから、<br>
        次の可能性を。
      </p>

      <a class="invitation-link" href="/join/#contact">
        LET'S CONTACT WITH US
        <span class="invitation-arrow" aria-hidden="true">→</span>
      </a>
    </div>
  `;

  document.body.append(drawer);

  const tab = drawer.querySelector('.invitation-tab');
  const panel = drawer.querySelector('.invitation-panel');

  let opened = false;
  let hovered = false;
  let focused = false;
  let pinned = false;
  let preview = false;
  let dismissed = false;

  let previewStart;
  let previewEnd;

  const hoverMedia = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  );

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  function sync() {
    opened =
      !dismissed &&
      (hovered || focused || pinned || preview);

    drawer.classList.toggle('is-open', opened);

    panel.inert = !opened;

    tab.setAttribute(
      'aria-expanded',
      String(opened)
    );

    tab.setAttribute(
      'aria-label',
      opened ? '招待状を閉じる' : '招待状を開く'
    );
  }

  function stopPreview() {
    clearTimeout(previewStart);
    clearTimeout(previewEnd);
    preview = false;
  }

  function close() {
    stopPreview();

    pinned = false;
    dismissed = true;

    if (panel.contains(document.activeElement)) {
      tab.focus({ preventScroll: true });
    }

    sync();
  }

  /* マウス操作 */

  drawer.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    if (!hoverMedia.matches) return;

    hovered = true;
    dismissed = false;

    stopPreview();
    sync();
  });

  drawer.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;

    hovered = false;
    pinned = false;

    if (!focused) dismissed = false;

    stopPreview();
    sync();
  });

  /* キーボード操作 */

  drawer.addEventListener('focusin', event => {
    focused =
      event.target.matches(':focus-visible') ||
      panel.contains(event.target);

    if (focused) {
      dismissed = false;
    }

    stopPreview();
    sync();
  });

  drawer.addEventListener('focusout', event => {
    if (drawer.contains(event.relatedTarget)) return;

    focused = false;
    pinned = false;
    dismissed = false;

    stopPreview();
    sync();
  });

  /* タップ・クリック操作 */

  tab.addEventListener('click', () => {
    stopPreview();

    if (opened) {
      close();
    } else {
      pinned = true;
      dismissed = false;
      sync();
    }
  });

  /* パネルの外をクリックすると収納 */

  document.addEventListener('pointerdown', event => {
    if (!opened || drawer.contains(event.target)) return;

    close();
  });

  /* Escapeキーで収納 */

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && opened) {
      close();
    }
  });

  /* 初回表示・再読み込み時の演出 */

  if (!reducedMotion.matches) {
    previewStart = setTimeout(() => {
      preview = true;
      sync();

      previewEnd = setTimeout(() => {
        preview = false;
        sync();
      }, 4200);

    }, 1100);
  }

  sync();

})();
