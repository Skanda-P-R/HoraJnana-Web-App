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
      <div class="row" style="gap: 16px; padding: 4px 8px;">
        ${PALETTES.map(p => `
          <div class="color-swatch-circle ${currentTheme === p.name ? 'selected' : ''}" data-theme="${p.name}" style="background-color: ${p.color};"></div>
        `).join('')}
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

  // Color Palette clicks
  content.querySelectorAll('.color-swatch-circle').forEach(circle => {
    circle.addEventListener('click', () => {
      const scrollPos = window.scrollY;
      const theme = circle.getAttribute('data-theme');
      state.setTheme(theme);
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
