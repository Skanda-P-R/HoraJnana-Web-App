import { router } from '../router.js';
import { state } from '../state.js';
import { api } from '../api.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, getChartStyleIcon, showConfirmDialog, showSnackbar, escapeHtml } from './common.js';
import { getCachedAppVersion, getDynamicAppVersion } from '../config.js';

export function renderSettingsScreen(container, options = {}) {
  container.innerHTML = '';
  const currentLang = state.state.lang;
  const currentTheme = state.state.theme;
  const currentThemeMode = state.state.themeMode;
  const currentChartStyle = state.state.chartStyle;
  const currentAyanamsa = state.state.ayanamsa || 'lahiri';
  let showColorWheel = Boolean(options.showColorWheel);
  const savedCustomHex = (state.state.customThemeColor || '#2E7D32').toUpperCase();
  let previewHex = savedCustomHex;

  const { main } = createAppShell(container, { activeRoute: 'settings', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Settings', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const content = document.createElement('div');
  content.className = 'screen-content';

  const restoreFileInput = document.createElement('input');
  restoreFileInput.type = 'file';
  restoreFileInput.accept = '.json,application/json,text/plain';
  restoreFileInput.style.display = 'none';
  restoreFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = state.importKundalisJson(text);
      if (res.success) {
        showSnackbar(`${t('Restore successful', currentLang)} (${res.count} added)`);
      } else {
        showSnackbar(`Restore failed: ${res.error}`);
      }
    } catch (err) {
      showSnackbar(`Restore failed: ${err.message}`);
    }
    restoreFileInput.value = '';
  });
  screen.appendChild(restoreFileInput);

  const PRESET_PALETTES = [
    { name: 'purple', color: '#6650A4' },
    { name: 'yellow', color: '#D97706' },
    { name: 'blue', color: '#1E88E5' },
    { name: 'red', color: '#BA1A1A' }
  ];

  content.innerHTML = `
    <div class="responsive-2col" style="align-items: stretch;">
      <!-- Left Column: Appearance -->
      <div class="col" style="gap: 14px; width: 100%; min-width: 0;">
        <!-- Language Section -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Language', currentLang)}</span>
          </div>
          <div class="row" style="gap: 8px;">
            <div class="selectable-tile radio-option-row ${currentLang === 'en' ? 'selected' : ''}" data-lang="en" style="padding: 12px;">
              <span class="body-large font-bold">English</span>
            </div>
            <div class="selectable-tile radio-option-row ${currentLang === 'kn' ? 'selected' : ''}" data-lang="kn" style="padding: 12px;">
              <span class="body-large font-bold">ಕನ್ನಡ</span>
            </div>
          </div>
        </div>

        <!-- Theme Mode Section -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Theme Mode', currentLang)}</span>
          </div>
          <div class="theme-mode-grid">
            <div class="theme-mode-card ${currentThemeMode === 'light' ? 'selected' : ''}" data-mode="light">
              <div class="theme-mode-swatch" style="background: #FFFFFF;"></div>
              <span class="label-medium">${t('Light', currentLang)}</span>
            </div>
            <div class="theme-mode-card ${currentThemeMode === 'dark' ? 'selected' : ''}" data-mode="dark">
              <div class="theme-mode-swatch" style="background: #141815;"></div>
              <span class="label-medium">${t('Dark', currentLang)}</span>
            </div>
            <div class="theme-mode-card ${currentThemeMode === 'system' ? 'selected' : ''}" data-mode="system">
              <div class="theme-mode-swatch">
                <svg viewBox="0 0 32 32" style="width: 100%; height: 100%; display: block;" aria-hidden="true">
                  <g transform="rotate(-45 16 16)">
                    <circle cx="16" cy="16" r="16" fill="#141815"/>
                    <path d="M 0 16 A 16 16 0 0 1 32 16 Z" fill="#FFFFFF"/>
                  </g>
                </svg>
              </div>
              <span class="label-medium">${t('System', currentLang)}</span>
            </div>
          </div>
        </div>

        <!-- App Colour Palette Section -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('App Colour Palette', currentLang)}</span>
            <span id="custom-hex-badge" class="pill-badge mono-num">
              ${showColorWheel ? escapeHtml(previewHex) : (currentTheme === 'custom' && state.state.customThemeColor ? escapeHtml(savedCustomHex) : currentTheme.toUpperCase())}
            </span>
          </div>

          <!-- Preset & Default Colour Row -->
          <div class="row-between" style="flex-wrap: nowrap; gap: 10px;">
            <div id="default-green-reset-row" class="row" style="gap: 10px; cursor: pointer; flex: 1; min-width: 0; padding: 4px 0;">
              <div id="default-green-swatch" class="default-theme-circle ${currentTheme === 'green' ? 'selected' : ''}" style="background-color: #2E7D32;" title="${t('Default', currentLang)}">
                ${currentTheme === 'green' ? `
                  <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; fill: #FFFFFF;">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                ` : ''}
              </div>
              <span class="body-small font-bold text-primary">
                ${t('Default', currentLang)}
              </span>
            </div>

            <div class="row" style="gap: 8px; flex-shrink: 0;">
              ${PRESET_PALETTES.map(p => `
                <button type="button" class="color-swatch-circle preset-swatch ${currentTheme === p.name ? 'selected' : ''}" data-preset="${p.name}" style="background-color: ${p.color};" aria-label="${p.name} theme"></button>
              `).join('')}
            </div>
          </div>

          <!-- Collapsible "Select Custom Colour" Trigger -->
          <button type="button" id="custom-color-trigger" class="custom-color-trigger ${(currentTheme === 'custom' || showColorWheel) ? 'active' : ''}" aria-expanded="${showColorWheel ? 'true' : 'false'}">
            <span class="row" style="gap: 10px;">
              <span class="custom-color-rainbow-dot">
                <span id="custom-trigger-inner-dot" class="custom-color-inner-dot" style="background-color: ${escapeHtml(savedCustomHex)}; ${currentTheme === 'custom' ? '' : 'display: none;'}"></span>
              </span>
              <span class="label-medium font-bold">${t('Select Custom Colour', currentLang)}</span>
            </span>
            <svg id="custom-color-chevron" viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor; opacity: 0.85;">
              <path d="${showColorWheel ? 'M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z' : 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z'}"/>
            </svg>
          </button>

          <!-- Collapsible RGB Color Wheel (mobile) / Always Visible (tablet & PC) -->
          <div id="custom-color-wheel-panel" class="color-wheel-container collapsible-wheel ${showColorWheel ? 'is-open' : ''}" style="margin-top: 6px;">
            <canvas id="color-wheel-canvas" class="color-wheel-canvas" width="192" height="192"></canvas>
            <div class="custom-color-preview-row">
              <div id="custom-preview-circle" class="custom-color-preview-circle" style="background-color: ${escapeHtml(previewHex)};"></div>
              <span id="custom-preview-hex" class="body-medium font-bold mono-num">${escapeHtml(previewHex)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Astrology & Account -->
      <div class="col" style="gap: 14px; width: 100%; min-width: 0;">
        <!-- Ayanamsa Section -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Ayanamsa', currentLang)}</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div class="selectable-tile ${currentAyanamsa === 'lahiri' ? 'selected' : ''}" data-ayanamsa="lahiri">
              <span class="label-medium">${t('Lahiri', currentLang)}</span>
            </div>
            <div class="selectable-tile ${currentAyanamsa === 'raman' ? 'selected' : ''}" data-ayanamsa="raman">
              <span class="label-medium">${t('Raman', currentLang)}</span>
            </div>
            <div class="selectable-tile ${currentAyanamsa === 'krishnamurti' ? 'selected' : ''}" data-ayanamsa="krishnamurti">
              <span class="label-medium">${t('Krishnamurti', currentLang)}</span>
            </div>
            <div class="selectable-tile ${currentAyanamsa === 'fagan_bradley' ? 'selected' : ''}" data-ayanamsa="fagan_bradley">
              <span class="label-medium">${t('Fagan Bradley', currentLang)}</span>
            </div>
          </div>
        </div>

        <!-- Kundali Chart Style Section -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Kundali Chart Style', currentLang)}</span>
          </div>
          <div class="row" style="gap: 8px;">
            <div class="selectable-tile ${currentChartStyle === 'north' ? 'selected' : ''}" data-style="north">
              <div class="chart-style-icon-box">${getChartStyleIcon('north')}</div>
              <span class="label-small">${t('North', currentLang)}</span>
            </div>
            <div class="selectable-tile ${currentChartStyle === 'south' ? 'selected' : ''}" data-style="south">
              <div class="chart-style-icon-box">${getChartStyleIcon('south')}</div>
              <span class="label-small">${t('South', currentLang)}</span>
            </div>
            <div class="selectable-tile ${currentChartStyle === 'east' ? 'selected' : ''}" data-style="east">
              <div class="chart-style-icon-box">${getChartStyleIcon('east')}</div>
              <span class="label-small">${t('East', currentLang)}</span>
            </div>
          </div>
        </div>

        <!-- Location & Kundali Data -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Location', currentLang)} &amp; ${t('Backup & Restore Kundalis', currentLang)}</span>
          </div>
          <button id="settings-change-loc-btn" class="btn btn-secondary btn-full" style="justify-content: flex-start;">
            <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            <span>${t('Change Location', currentLang)}</span>
          </button>

          <div class="row" style="gap: 8px;">
            <button id="settings-backup-btn" class="btn btn-secondary flex-1" style="padding: 10px;">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;">
                <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/>
              </svg>
              <span>${t('Backup', currentLang)}</span>
            </button>
            <button id="settings-restore-btn" class="btn btn-secondary flex-1" style="padding: 10px;">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;">
                <path d="M14 12c0-1.1-.9-2-2-2s-2 .9-2 2 .9 2 2 2 2-.9 2-2zm-2-9C6.48 3 2 7.48 2 13s4.48 10 10 10 10-4.48 10-10S17.52 3 12 3zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
              </svg>
              <span>${t('Restore', currentLang)}</span>
            </button>
          </div>
        </div>

        <!-- About & Help -->
        <div class="card settings-group-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('About', currentLang)}</span>
            <span id="about-version-badge" class="pill-badge mono-num">v${escapeHtml(getCachedAppVersion())}</span>
          </div>
          <div class="row" style="gap: 8px;">
            <button id="settings-licenses-btn" class="btn btn-outlined flex-1">${t('Licenses', currentLang)}</button>
            <button id="settings-privacy-btn" class="btn btn-outlined flex-1">${t('Privacy', currentLang)}</button>
          </div>
          <button id="settings-tutorial-btn" class="btn btn-secondary btn-full">
            <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;">
              <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>
            </svg>
            <span>${t('Show Tutorial', currentLang)}</span>
          </button>
        </div>

        <!-- Danger / Session Actions -->
        <div class="card settings-group-card">
          <div class="row" style="gap: 8px;">
            <button id="settings-reset-cache-btn" class="btn btn-outlined-danger flex-1">${t('Reset Cache', currentLang)}</button>
            <button id="settings-reset-btn" class="btn btn-outlined-danger flex-1">${t('Reset Settings', currentLang)}</button>
          </div>
          <button id="settings-logout-btn" class="btn btn-danger btn-full">${t('Logout', currentLang)}</button>
        </div>
      </div>
    </div>
  `;

  screen.appendChild(content);
  main.appendChild(screen);

  const versionBadgeEl = content.querySelector('#about-version-badge');
  getDynamicAppVersion().then((ver) => {
    if (versionBadgeEl && versionBadgeEl.isConnected) {
      versionBadgeEl.textContent = `v${ver}`;
    }
  });

  // Language clicks
  content.querySelectorAll('.radio-option-row').forEach(row => {
    row.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const selectedLang = row.getAttribute('data-lang');
      state.setLang(selectedLang);
      renderSettingsScreen(container, { showColorWheel });
      window.scrollTo(0, scrollPos);
    });
  });

  // Theme Mode clicks
  content.querySelectorAll('.theme-mode-card').forEach(cardEl => {
    cardEl.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const mode = cardEl.getAttribute('data-mode');
      state.setThemeMode(mode);
      renderSettingsScreen(container, { showColorWheel });
      window.scrollTo(0, scrollPos);
    });
  });

  // Default Green Reset Click
  content.querySelector('#default-green-reset-row')?.addEventListener('click', () => {
    const scrollPos = window.scrollY;
    state.setTheme('green');
    renderSettingsScreen(container, { showColorWheel: false });
    window.scrollTo(0, scrollPos);
  });

  // Preset theme swatches
  content.querySelectorAll('.preset-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const preset = swatch.getAttribute('data-preset');
      state.setTheme(preset);
      renderSettingsScreen(container, { showColorWheel: false });
      window.scrollTo(0, scrollPos);
    });
  });

  // Collapsible Custom Colour Wheel Trigger
  const customTriggerEl = content.querySelector('#custom-color-trigger');
  const wheelPanelEl = content.querySelector('#custom-color-wheel-panel');
  const chevronPathEl = content.querySelector('#custom-color-chevron path');
  const hexBadge = content.querySelector('#custom-hex-badge');
  const previewCircleEl = content.querySelector('#custom-preview-circle');
  const previewHexEl = content.querySelector('#custom-preview-hex');
  const triggerInnerDotEl = content.querySelector('#custom-trigger-inner-dot');

  customTriggerEl?.addEventListener('click', () => {
    showColorWheel = !showColorWheel;
    wheelPanelEl?.classList.toggle('is-open', showColorWheel);
    customTriggerEl.classList.toggle('active', state.state.theme === 'custom' || showColorWheel);
    customTriggerEl.setAttribute('aria-expanded', showColorWheel ? 'true' : 'false');
    if (chevronPathEl) {
      chevronPathEl.setAttribute(
        'd',
        showColorWheel
          ? 'M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z'
          : 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z'
      );
    }
    if (hexBadge) {
      hexBadge.textContent = showColorWheel
        ? previewHex
        : (state.state.theme === 'custom' && state.state.customThemeColor ? previewHex : state.state.theme.toUpperCase());
    }
  });

  // Interactive RGB Color Wheel (60fps rAF-throttled dynamic theme preview; commit to storage on release)
  const canvasEl = content.querySelector('#color-wheel-canvas');
  const defaultSwatchEl = content.querySelector('#default-green-swatch');
  const presetSwatches = content.querySelectorAll('.preset-swatch');
  if (canvasEl) {
    initColorWheel(canvasEl, savedCustomHex, (hex) => {
      previewHex = hex;
      state.setCustomThemeColor(hex, false, false);
      if (hexBadge) hexBadge.textContent = hex;
      if (previewCircleEl) previewCircleEl.style.backgroundColor = hex;
      if (previewHexEl) previewHexEl.textContent = hex;
      customTriggerEl?.classList.add('active');
      if (triggerInnerDotEl) {
        triggerInnerDotEl.style.backgroundColor = hex;
        triggerInnerDotEl.style.display = '';
      }
      if (defaultSwatchEl?.classList.contains('selected')) {
        defaultSwatchEl.classList.remove('selected');
        defaultSwatchEl.innerHTML = '';
      }
      presetSwatches.forEach((s) => s.classList.remove('selected'));
    }, (finalHex) => {
      if (finalHex) {
        previewHex = finalHex;
        state.setCustomThemeColor(finalHex, true, true);
      }
    });
  }

  // Ayanamsa clicks
  content.querySelectorAll('.selectable-tile[data-ayanamsa]').forEach(tile => {
    tile.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const ayanamsa = tile.getAttribute('data-ayanamsa');
      state.setAyanamsa(ayanamsa);
      renderSettingsScreen(container, { showColorWheel });
      window.scrollTo(0, scrollPos);
    });
  });

  // Chart Style clicks
  content.querySelectorAll('.selectable-tile[data-style]').forEach(tile => {
    tile.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const style = tile.getAttribute('data-style');
      state.setChartStyle(style);
      renderSettingsScreen(container, { showColorWheel });
      window.scrollTo(0, scrollPos);
    });
  });

  content.querySelector('#settings-change-loc-btn')?.addEventListener('click', () => {
    router.navigate('#locations');
  });

  content.querySelector('#settings-backup-btn')?.addEventListener('click', () => {
    try {
      const jsonStr = state.exportKundalisJson();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'horajnana_kundalis_backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
      showSnackbar(t('Backup successful', currentLang));
    } catch (err) {
      showSnackbar(`Backup failed: ${err.message}`);
    }
  });

  content.querySelector('#settings-restore-btn')?.addEventListener('click', () => {
    restoreFileInput.click();
  });

  content.querySelector('#settings-licenses-btn')?.addEventListener('click', () => {
    router.navigate('#licenses');
  });

  content.querySelector('#settings-privacy-btn')?.addEventListener('click', () => {
    router.navigate('#privacy_policy');
  });

  content.querySelector('#settings-tutorial-btn')?.addEventListener('click', () => {
    router.navigate('#home?forceTutorial=true');
  });

  content.querySelector('#settings-reset-cache-btn')?.addEventListener('click', () => {
    showConfirmDialog({
      title: t('Reset Cache', currentLang),
      message: t('Are you sure you want to clear all saved Kundalis data?', currentLang),
      confirmText: t('Clear', currentLang),
      cancelText: t('Cancel', currentLang),
      isDanger: true,
      onConfirm: () => {
        state.clearSavedKundalis();
        showSnackbar(t('Cache cleared successfully', currentLang));
      }
    });
  });

  content.querySelector('#settings-reset-btn')?.addEventListener('click', () => {
    showConfirmDialog({
      title: t('Reset Settings', currentLang),
      message: t('Are you sure you want to reset all settings to default values?', currentLang),
      confirmText: t('Reset', currentLang),
      cancelText: t('Cancel', currentLang),
      isDanger: true,
      onConfirm: () => {
        state.resetSettings();
        renderSettingsScreen(container);
      }
    });
  });

  content.querySelector('#settings-logout-btn')?.addEventListener('click', () => {
    showConfirmDialog({
      title: t('Logout', currentLang),
      message: currentLang === 'kn' ? 'ನೀವು ಖಚಿತವಾಗಿ ಲಾಗ್ ಔಟ್ ಮಾಡಲು ಬಯಸುವಿರಾ?' : 'Are you sure you want to logout?',
      confirmText: t('Logout', currentLang),
      cancelText: t('Cancel', currentLang),
      isDanger: true,
      onConfirm: async () => {
        try {
          await api.logout();
        } catch (_) {}
        state.logout();
        router.navigate('#login');
      }
    });
  });
}

function hexToRgb(hex) {
  let c = (hex || '').replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c || '0', 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, v = max;
  const d = max - min;
  s = max === 0 ? 0 : d / max;
  if (max === min) {
    h = 0;
  } else {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return { h, s, v };
}

function hsvToRgb(h, s, v) {
  let r = 0, g = 0, b = 0;
  const i = Math.floor((h / 60) % 6);
  const f = (h / 60) - Math.floor(h / 60);
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

function rgbToHex(r, g, b) {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function initColorWheel(canvasEl, initialHex, onColorChange, onDragEnd) {
  const ctx = canvasEl.getContext('2d');
  const width = canvasEl.width;
  const height = canvasEl.height;
  const radius = Math.min(width, height) / 2;
  const centerX = width / 2;
  const centerY = height / 2;

  let currentHsv = { h: 120, s: 1, v: 1 };
  if (initialHex) {
    const rgb = hexToRgb(initialHex);
    currentHsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  }

  // Pre-render the static rainbow gradient disc once onto an offscreen buffer
  const wheelBuffer = document.createElement('canvas');
  wheelBuffer.width = width;
  wheelBuffer.height = height;
  const bufCtx = wheelBuffer.getContext('2d');

  bufCtx.save();
  bufCtx.beginPath();
  bufCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  bufCtx.closePath();
  bufCtx.clip();

  if (bufCtx.createConicGradient) {
    const conicGrad = bufCtx.createConicGradient(0, centerX, centerY);
    conicGrad.addColorStop(0, '#FF0000');
    conicGrad.addColorStop(1 / 6, '#FFFF00');
    conicGrad.addColorStop(2 / 6, '#00FF00');
    conicGrad.addColorStop(3 / 6, '#00FFFF');
    conicGrad.addColorStop(4 / 6, '#0000FF');
    conicGrad.addColorStop(5 / 6, '#FF00FF');
    conicGrad.addColorStop(1, '#FF0000');
    bufCtx.fillStyle = conicGrad;
    bufCtx.fillRect(0, 0, width, height);
  } else {
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = (angle + 1) * Math.PI / 180;
      bufCtx.beginPath();
      bufCtx.moveTo(centerX, centerY);
      bufCtx.arc(centerX, centerY, radius, startAngle, endAngle);
      bufCtx.closePath();
      bufCtx.fillStyle = `hsl(${angle}, 100%, 50%)`;
      bufCtx.fill();
    }
  }

  const radialGrad = bufCtx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
  radialGrad.addColorStop(0, '#FFFFFF');
  radialGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  bufCtx.fillStyle = radialGrad;
  bufCtx.fillRect(0, 0, width, height);
  bufCtx.restore();

  function drawWheel() {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(wheelBuffer, 0, 0);

    const angleRad = (currentHsv.h * Math.PI) / 180;
    const dist = currentHsv.s * radius;
    const px = centerX + dist * Math.cos(angleRad);
    const py = centerY + dist * Math.sin(angleRad);

    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
  }

  let isDragging = false;
  let lastPickedHex = null;
  let cachedRect = null;
  let rafId = null;
  let pendingClientX = 0;
  let pendingClientY = 0;

  function applyPoint(clientX, clientY) {
    const rect = cachedRect || canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.min(radius, Math.sqrt(dx * dx + dy * dy));

    let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angleDeg < 0) angleDeg += 360;

    const sat = distance / radius;
    currentHsv = { h: angleDeg, s: sat, v: 1 };
    drawWheel();

    const rgb = hsvToRgb(angleDeg, sat, 1);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    if (hex !== lastPickedHex) {
      lastPickedHex = hex;
      onColorChange(hex);
    }
  }

  canvasEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    cachedRect = canvasEl.getBoundingClientRect();
    document.documentElement.dataset.themeDragging = 'true';
    try { canvasEl.setPointerCapture(e.pointerId); } catch (_) {}
    applyPoint(e.clientX, e.clientY);
  });

  canvasEl.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    pendingClientX = e.clientX;
    pendingClientY = e.clientY;
    if (rafId === null) {
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        if (isDragging) {
          applyPoint(pendingClientX, pendingClientY);
        }
      });
    }
  });

  const stopDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      applyPoint(e.clientX, e.clientY);
    }
    delete document.documentElement.dataset.themeDragging;
    cachedRect = null;
    try { canvasEl.releasePointerCapture(e.pointerId); } catch (_) {}
    if (onDragEnd) onDragEnd(lastPickedHex);
  };

  canvasEl.addEventListener('pointerup', stopDrag);
  canvasEl.addEventListener('pointercancel', stopDrag);

  drawWheel();
}
