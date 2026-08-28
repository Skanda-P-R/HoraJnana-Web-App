import { router } from '../router.js';
import { state } from '../state.js';
import { api } from '../api.js';
import { t } from '../i18n.js';
import { renderTopAppBar, getChartStyleIcon, showConfirmDialog, showSnackbar } from './common.js';
import { APP_VERSION } from '../config.js';

export function renderSettingsScreen(container) {
  container.innerHTML = '';
  const currentLang = state.state.lang;
  const currentTheme = state.state.theme;
  const currentThemeMode = state.state.themeMode;
  const currentChartStyle = state.state.chartStyle;
  const currentAyanamsa = state.state.ayanamsa || 'lahiri';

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

  const PALETTES = [
    { name: 'green', color: '#43A047' },
    { name: 'purple', color: '#6650a4' },
    { name: 'yellow', color: '#FBC02D' },
    { name: 'blue', color: '#1E88E5' },
    { name: 'red', color: '#BA1A1A' }
  ];

  // Hidden file input for restoring Kundalis backup JSON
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

  content.innerHTML = `
    <!-- Language Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('Language', currentLang)}</h4>
      <div class="card" style="padding: 4px 8px;">
        <div class="radio-option-row" data-lang="en">
          <div class="radio-custom ${currentLang === 'en' ? 'checked' : ''}"></div>
          <span class="body-large">English</span>
        </div>
        <div class="radio-option-row" data-lang="kn">
          <div class="radio-custom ${currentLang === 'kn' ? 'checked' : ''}"></div>
          <span class="body-large">ಕನ್ನಡ</span>
        </div>
      </div>
    </div>

    <!-- Theme Mode Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('Theme Mode', currentLang)}</h4>
      <div class="row" style="gap: 20px; padding: 4px 8px;">
        <div class="col" style="align-items: center; gap: 4px;">
          <div class="theme-mode-swatch ${currentThemeMode === 'light' ? 'selected' : ''}" data-mode="light" style="background: #FFFFFF;"></div>
          <span class="label-small">${t('Light', currentLang)}</span>
        </div>
        <div class="col" style="align-items: center; gap: 4px;">
          <div class="theme-mode-swatch ${currentThemeMode === 'dark' ? 'selected' : ''}" data-mode="dark" style="background: #1A1C19;"></div>
          <span class="label-small">${t('Dark', currentLang)}</span>
        </div>
        <div class="col" style="align-items: center; gap: 4px;">
          <div class="theme-mode-swatch ${currentThemeMode === 'system' ? 'selected' : ''}" data-mode="system" style="background: linear-gradient(135deg, #FFFFFF 50%, #1A1C19 50%);"></div>
          <span class="label-small">${t('System', currentLang)}</span>
        </div>
      </div>
    </div>

    <!-- App Colour Palette Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('App Colour Palette', currentLang)}</h4>
      
      <!-- Reset to Default Colour Row -->
      <div id="default-green-reset-row" class="row" style="gap: 12px; align-items: center; cursor: pointer; padding: 4px 0; width: fit-content;">
        <div id="default-green-swatch" class="default-theme-circle ${currentTheme === 'green' ? 'selected' : ''}" style="background-color: #2E6C38;" title="${t('Reset to Default Colour', currentLang)}">
          ${currentTheme === 'green' ? `
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: #FFFFFF;">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
          ` : ''}
        </div>
        <span class="body-medium font-bold" style="color: var(--color-primary); cursor: pointer;">
          ${t('Reset to Default Colour', currentLang)}
        </span>
      </div>

      <!-- Interactive RGB Color Wheel -->
      <div class="color-wheel-container">
        <canvas id="color-wheel-canvas" class="color-wheel-canvas" width="180" height="180"></canvas>
      </div>
    </div>

    <!-- Ayanamsa Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('Ayanamsa', currentLang)}</h4>
      <div class="col" style="gap: 8px;">
        <div class="row" style="gap: 8px;">
          <div class="selectable-tile flex-1 ${currentAyanamsa === 'lahiri' ? 'selected' : ''}" data-ayanamsa="lahiri" style="padding: 12px 8px; justify-content: center;">
            <span class="label-medium ${currentAyanamsa === 'lahiri' ? 'font-bold' : ''}">${t('Lahiri', currentLang)}</span>
          </div>
          <div class="selectable-tile flex-1 ${currentAyanamsa === 'raman' ? 'selected' : ''}" data-ayanamsa="raman" style="padding: 12px 8px; justify-content: center;">
            <span class="label-medium ${currentAyanamsa === 'raman' ? 'font-bold' : ''}">${t('Raman', currentLang)}</span>
          </div>
        </div>
        <div class="row" style="gap: 8px;">
          <div class="selectable-tile flex-1 ${currentAyanamsa === 'krishnamurti' ? 'selected' : ''}" data-ayanamsa="krishnamurti" style="padding: 12px 8px; justify-content: center;">
            <span class="label-medium ${currentAyanamsa === 'krishnamurti' ? 'font-bold' : ''}">${t('Krishnamurti', currentLang)}</span>
          </div>
          <div class="selectable-tile flex-1 ${currentAyanamsa === 'fagan_bradley' ? 'selected' : ''}" data-ayanamsa="fagan_bradley" style="padding: 12px 8px; justify-content: center;">
            <span class="label-medium ${currentAyanamsa === 'fagan_bradley' ? 'font-bold' : ''}">${t('Fagan Bradley', currentLang)}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Kundali Chart Style Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('Kundali Chart Style', currentLang)}</h4>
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

    <!-- Location Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('Location', currentLang)}</h4>
      <button id="settings-change-loc-btn" class="btn btn-secondary" style="justify-content: flex-start;">
        <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
        <span>${t('Change Location', currentLang)}</span>
      </button>
    </div>

    <!-- Backup & Restore Kundalis Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium font-bold text-primary">${t('Backup & Restore Kundalis', currentLang)}</h4>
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

    <!-- About Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('About', currentLang)}</h4>
      <span class="body-medium text-muted">HoraJnana v${APP_VERSION}</span>
      <div class="row" style="gap: 8px; margin-top: 4px;">
        <button id="settings-licenses-btn" class="btn btn-outlined flex-1">${t('Licenses', currentLang)}</button>
        <button id="settings-privacy-btn" class="btn btn-outlined flex-1">${t('Privacy', currentLang)}</button>
      </div>
    </div>

    <div class="spacer-sm"></div>

    <!-- Show Tutorial Button -->
    <button id="settings-tutorial-btn" class="btn btn-secondary btn-full" style="padding: 12px;">
      <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
        <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>
      </svg>
      <span>${t('Show Tutorial', currentLang)}</span>
    </button>

    <div class="spacer-sm"></div>

    <!-- Reset Cache Button -->
    <button id="settings-reset-cache-btn" class="btn btn-outlined-danger btn-full">
      ${t('Reset Cache', currentLang)}
    </button>

    <div class="spacer-sm"></div>

    <!-- Reset Settings Button -->
    <button id="settings-reset-btn" class="btn btn-outlined-danger btn-full">
      ${t('Reset Settings', currentLang)}
    </button>

    <div class="spacer-sm"></div>

    <!-- Logout Button -->
    <button id="settings-logout-btn" class="btn btn-danger btn-full">
      ${t('Logout', currentLang)}
    </button>
  `;

  screen.appendChild(content);
  container.appendChild(screen);

  // Language clicks
  content.querySelectorAll('.radio-option-row').forEach(row => {
    row.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const selectedLang = row.getAttribute('data-lang');
      state.setLang(selectedLang);
      renderSettingsScreen(container);
      window.scrollTo(0, scrollPos);
    });
  });

  // Theme Mode clicks
  content.querySelectorAll('.theme-mode-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const mode = swatch.getAttribute('data-mode');
      state.setThemeMode(mode);
      renderSettingsScreen(container);
      window.scrollTo(0, scrollPos);
    });
  });

  // Default Green / Reset to Default Color Click
  content.querySelector('#default-green-reset-row')?.addEventListener('click', () => {
    const scrollPos = window.scrollY;
    state.setTheme('green');
    renderSettingsScreen(container);
    window.scrollTo(0, scrollPos);
  });

  // Interactive RGB Color Wheel
  const canvasEl = content.querySelector('#color-wheel-canvas');
  if (canvasEl) {
    initColorWheel(canvasEl, state.state.customThemeColor || '#43A047', (hex) => {
      state.setCustomThemeColor(hex);
    }, () => {
      const scrollPos = window.scrollY;
      renderSettingsScreen(container);
      window.scrollTo(0, scrollPos);
    });
  }

  // Ayanamsa clicks
  content.querySelectorAll('.selectable-tile[data-ayanamsa]').forEach(tile => {
    tile.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const ayanamsa = tile.getAttribute('data-ayanamsa');
      state.setAyanamsa(ayanamsa);
      renderSettingsScreen(container);
      window.scrollTo(0, scrollPos);
    });
  });

  // Chart Style clicks
  content.querySelectorAll('.selectable-tile[data-style]').forEach(tile => {
    tile.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const style = tile.getAttribute('data-style');
      state.setChartStyle(style);
      renderSettingsScreen(container);
      window.scrollTo(0, scrollPos);
    });
  });

  // Change location button
  content.querySelector('#settings-change-loc-btn')?.addEventListener('click', () => {
    router.navigate('#locations');
  });

  // Backup button
  content.querySelector('#settings-backup-btn')?.addEventListener('click', () => {
    try {
      const jsonStr = state.exportKundalisJson();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filename = `horajnana_kundalis_backup.json`;
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
      showSnackbar(t('Backup successful', currentLang));
    } catch (err) {
      showSnackbar(`Backup failed: ${err.message}`);
    }
  });

  // Restore button
  content.querySelector('#settings-restore-btn')?.addEventListener('click', () => {
    restoreFileInput.click();
  });

  // Licenses button
  content.querySelector('#settings-licenses-btn')?.addEventListener('click', () => {
    router.navigate('#licenses');
  });

  // Privacy button (Navigates to #privacy_policy)
  content.querySelector('#settings-privacy-btn')?.addEventListener('click', () => {
    router.navigate('#privacy_policy');
  });

  // Show Tutorial button
  content.querySelector('#settings-tutorial-btn')?.addEventListener('click', () => {
    router.navigate('#home?forceTutorial=true');
  });

  // Reset Cache button (Clears saved kundalis data cache only)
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

  // Reset Settings button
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

  // Logout button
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

  function drawWheel() {
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // 1. Sweep Hue Gradient
    if (ctx.createConicGradient) {
      const conicGrad = ctx.createConicGradient(0, centerX, centerY);
      conicGrad.addColorStop(0, '#FF0000');
      conicGrad.addColorStop(1 / 6, '#FFFF00');
      conicGrad.addColorStop(2 / 6, '#00FF00');
      conicGrad.addColorStop(3 / 6, '#00FFFF');
      conicGrad.addColorStop(4 / 6, '#0000FF');
      conicGrad.addColorStop(5 / 6, '#FF00FF');
      conicGrad.addColorStop(1, '#FF0000');
      ctx.fillStyle = conicGrad;
      ctx.fillRect(0, 0, width, height);
    } else {
      for (let angle = 0; angle < 360; angle++) {
        const startAngle = (angle - 1) * Math.PI / 180;
        const endAngle = (angle + 1) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = `hsl(${angle}, 100%, 50%)`;
        ctx.fill();
      }
    }

    // 2. Radial Saturation Gradient (Center White to Edge Transparent)
    const radialGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    radialGrad.addColorStop(0, '#FFFFFF');
    radialGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = radialGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.restore();

    // 3. Pointer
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

  function handlePointer(e) {
    const rect = canvasEl.getBoundingClientRect();
    const scaleX = canvasEl.width / rect.width;
    const scaleY = canvasEl.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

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
    onColorChange(hex);
  }

  let isDragging = false;
  canvasEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    canvasEl.setPointerCapture(e.pointerId);
    handlePointer(e);
  });

  canvasEl.addEventListener('pointermove', (e) => {
    if (isDragging) {
      handlePointer(e);
    }
  });

  const stopDrag = (e) => {
    if (isDragging) {
      isDragging = false;
      try { canvasEl.releasePointerCapture(e.pointerId); } catch (_) {}
      if (onDragEnd) onDragEnd();
    }
  };

  canvasEl.addEventListener('pointerup', stopDrag);
  canvasEl.addEventListener('pointercancel', stopDrag);

  drawWheel();
}
