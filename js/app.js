/**
 * js/app.js
 * Hash router, global navigation controller, theme (Light/Dark) manager,
 * multilingual (EN/KN/HI) sync, attribution modal, and resource cleanup.
 */

(function () {
  'use strict';

  const THEME_KEY = 'forgesafe_ar_theme';

  const appView = document.getElementById('appView');
  const topbarTitle = document.getElementById('topbarTitle');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const menuToggle = document.getElementById('menuToggle');
  const sidebarClose = document.getElementById('sidebarClose');
  const demoModeBadge = document.getElementById('demoModeBadge');
  const sidebarProgressPct = document.getElementById('sidebarProgressPct');
  const sidebarProgressBar = document.getElementById('sidebarProgressBar');
  const sidebarStorageMode = document.getElementById('sidebarStorageMode');
  const langSelect = document.getElementById('langSelect');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeToggleIcon = document.getElementById('themeToggleIcon');
  const themeToggleLabel = document.getElementById('themeToggleLabel');

  let currentViewId = 'dashboard';
  let simPresetScene = 'mining';

  const SUN_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const t = window.FORGESAFE_I18N.t;
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {}

    if (themeToggleIcon) themeToggleIcon.innerHTML = theme === 'dark' ? SUN_SVG : MOON_SVG;
    if (themeToggleLabel) themeToggleLabel.textContent = theme === 'dark' ? t('themeLight') : t('themeDark');
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggleBtn.title = theme === 'dark' ? t('themeToLightTitle') : t('themeToDarkTitle');
    }
  }

  function applyStaticI18n() {
    const t = window.FORGESAFE_I18N.t;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = t(key);
    });
    if (langSelect) {
      langSelect.value = window.FORGESAFE_I18N.getLang();
    }
    applyTheme(getTheme());
  }

  function closeMobileDrawer() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  function openMobileDrawer() {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
    menuToggle?.setAttribute('aria-expanded', 'true');
  }

  function updateGlobalChrome() {
    const t = window.FORGESAFE_I18N.t;
    const state = window.FORGESAFE_STORAGE.getState();
    const metrics = window.FORGESAFE_STORAGE.getMetrics();

    if (sidebarProgressPct) sidebarProgressPct.textContent = `${metrics.overallPercent}%`;
    if (sidebarProgressBar) sidebarProgressBar.style.width = `${metrics.overallPercent}%`;
    if (sidebarStorageMode) {
      sidebarStorageMode.textContent = state.isDemoData ? t('storageDemo') : t('storageLocal');
    }
    if (demoModeBadge) {
      demoModeBadge.textContent = state.isDemoData ? t('badgeDemo') : t('badgeLive');
      demoModeBadge.className = `status-badge ${state.isDemoData ? '' : 'live'}`;
    }
  }

  function teardownActiveHardware(nextView) {
    if (currentViewId === 'simulator' && nextView !== 'simulator' && window.FORGESAFE_SIMULATOR) {
      window.FORGESAFE_SIMULATOR.unmount();
    }
    if (currentViewId === 'ppe' && nextView !== 'ppe' && window.FORGESAFE_AI_DEMO) {
      window.FORGESAFE_AI_DEMO.stopCameraDemo();
    }
  }

  function renderView(viewId) {
    const views = window.FORGESAFE_VIEWS;
    const resolved = views[viewId] ? viewId : 'dashboard';

    teardownActiveHardware(resolved);
    currentViewId = resolved;

    document.querySelectorAll('.nav-item[data-nav]').forEach(el => {
      el.classList.toggle('active', el.dataset.nav === resolved);
    });

    const viewDef = views[resolved];
    const localizedTitle = typeof viewDef.getTitle === 'function' ? viewDef.getTitle() : viewDef.title;
    topbarTitle.textContent = localizedTitle;
    document.title = `${localizedTitle} | AR Safety`;

    if (resolved === 'simulator') {
      viewDef.render(appView, simPresetScene);
    } else {
      viewDef.render(appView);
    }

    updateGlobalChrome();
    closeMobileDrawer();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function navigate(viewId, opts = {}) {
    if (opts.simPreset) {
      simPresetScene = opts.simPreset;
    }
    const targetHash = `#${viewId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      renderView(viewId);
    }
  }

  function populateAttributionsModal() {
    const host = document.getElementById('attributionList');
    if (!host || !window.FORGESAFE_DATA) return;
    host.innerHTML = window.FORGESAFE_DATA.getPhotoAttrs()
      .map(p => `
        <div class="attribution-row">
          <strong>${p.title}</strong><br/>
          <span>Author: ${p.author} · License: <strong>${p.license}</strong></span><br/>
          <a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--info); text-decoration:underline; font-size:12.5px;">View on Wikimedia Commons</a>
        </div>
      `)
      .join('');
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('[data-nav]');
    if (!link) return;
    e.preventDefault();
    const targetView = link.dataset.nav;
    const preset = link.dataset.simPreset;
    navigate(targetView, preset ? { simPreset: preset } : {});
  });

  menuToggle?.addEventListener('click', openMobileDrawer);
  sidebarClose?.addEventListener('click', closeMobileDrawer);
  sidebarBackdrop?.addEventListener('click', closeMobileDrawer);

  document.getElementById('topStartTrainingBtn')?.addEventListener('click', () => {
    navigate('modules');
  });

  themeToggleBtn?.addEventListener('click', () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  langSelect?.addEventListener('change', e => {
    window.FORGESAFE_I18N.setLang(e.target.value);
  });

  window.FORGESAFE_I18N.subscribe(() => {
    applyStaticI18n();
    renderView(currentViewId);
  });

  // Attribution modal
  const attrModal = document.getElementById('attributionModal');
  document.getElementById('openAttributionsBtn')?.addEventListener('click', () => {
    populateAttributionsModal();
    attrModal.classList.add('open');
    attrModal.setAttribute('aria-hidden', 'false');
  });
  document.getElementById('closeAttributionModal')?.addEventListener('click', () => {
    attrModal.classList.remove('open');
    attrModal.setAttribute('aria-hidden', 'true');
  });
  attrModal?.addEventListener('click', e => {
    if (e.target === attrModal) {
      attrModal.classList.remove('open');
      attrModal.setAttribute('aria-hidden', 'true');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && attrModal?.classList.contains('open')) {
      attrModal.classList.remove('open');
      attrModal.setAttribute('aria-hidden', 'true');
    }
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace(/^#/, '');
    renderView(hash || 'dashboard');
  });

  window.FORGESAFE_STORAGE.subscribe(() => {
    updateGlobalChrome();
  });

  window.FORGESAFE_APP = {
    navigate,
    rerender: () => renderView(currentViewId)
  };

  // Boot localization, theme, and initial route
  applyStaticI18n();
  const initialHash = window.location.hash.replace(/^#/, '');
  renderView(initialHash || 'dashboard');
})();
