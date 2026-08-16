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
  const currentDashaLevel = state.state.dashaLevel;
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

    <!-- Dasha Levels Section -->
    <div class="col" style="gap: 8px;">
      <h4 class="title-medium">${t('Dasha Levels', currentLang)}</h4>
      <div class="row" style="gap: 8px;">
        <div class="selectable-tile ${currentDashaLevel === 1 ? 'selected' : ''}" data-dasha="1">
          <span class="title-medium">1</span>
          <span class="label-small">${t('Mahadasha', currentLang)}</span>
        </div>
        <div class="selectable-tile ${currentDashaLevel === 2 ? 'selected' : ''}" data-dasha="2">
          <span class="title-medium">2</span>
          <span class="label-small">${t('Antardasha', currentLang)}</span>
        </div>
        <div class="selectable-tile ${currentDashaLevel === 3 ? 'selected' : ''}" data-dasha="3">
          <span class="title-medium">3</span>
          <span class="label-small">${t('Pratyantardasha', currentLang)}</span>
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

  // Language clicks (preserves scroll position across re-render)
  content.querySelectorAll('.radio-option-row').forEach(row => {
    row.addEventListener('click', () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const selectedLanguage = row.getAttribute('data-lang');
      state.setLang(selectedLanguage);
      renderSettingsScreen(container);
      window.scrollTo(0, scrollY);
    });
  });

  // Theme Mode clicks (in-place update, zero scroll jump)
  content.querySelectorAll('.theme-mode-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      const mode = swatch.getAttribute('data-mode');
      state.setThemeMode(mode);
      content.querySelectorAll('.theme-mode-swatch').forEach(s => s.classList.remove('selected'));
      swatch.classList.add('selected');
    });
  });

  // Theme Color clicks (in-place update, zero scroll jump)
  content.querySelectorAll('.color-swatch-circle').forEach(circle => {
    circle.addEventListener('click', () => {
      const themeColor = circle.getAttribute('data-theme');
      state.setTheme(themeColor);
      content.querySelectorAll('.color-swatch-circle').forEach(c => c.classList.remove('selected'));
      circle.classList.add('selected');
    });
  });

  // Dasha level clicks (in-place update, zero scroll jump)
  content.querySelectorAll('[data-dasha]').forEach(tile => {
    tile.addEventListener('click', () => {
      const level = parseInt(tile.getAttribute('data-dasha'), 10);
      state.setDashaLevel(level);
      content.querySelectorAll('[data-dasha]').forEach(t => t.classList.remove('selected'));
      tile.classList.add('selected');
    });
  });

  // Chart Style clicks (in-place update, zero scroll jump)
  content.querySelectorAll('[data-style]').forEach(tile => {
    tile.addEventListener('click', () => {
      const styleName = tile.getAttribute('data-style');
      state.setChartStyle(styleName);
      content.querySelectorAll('[data-style]').forEach(t => t.classList.remove('selected'));
      tile.classList.add('selected');
    });
  });

  // Navigation actions
  content.querySelector('#settings-change-loc-btn').addEventListener('click', () => router.navigate('#locations'));
  content.querySelector('#settings-licenses-btn').addEventListener('click', () => router.navigate('#licenses'));
  content.querySelector('#settings-privacy-btn').addEventListener('click', () => router.navigate('#privacy_policy'));

  // Reset Settings
  content.querySelector('#settings-reset-btn').addEventListener('click', () => {
    showConfirmDialog({
      title: t('Reset Settings', currentLang),
      text: t('Are you sure you want to reset all settings to default values?', currentLang),
      confirmText: t('Reset', currentLang),
      cancelText: t('Cancel', currentLang),
      isDanger: true,
      onConfirm: () => {
        state.resetSettings();
        showSnackbar('Settings reset to default values');
        renderSettingsScreen(container);
      }
    });
  });

  // Logout
  const logoutBtn = content.querySelector('#settings-logout-btn');
  logoutBtn.addEventListener('click', () => {
    showConfirmDialog({
      title: t('Logout', currentLang),
      text: 'Are you sure you want to log out?',
      confirmText: t('Logout', currentLang),
      cancelText: t('Cancel', currentLang),
      isDanger: true,
      onConfirm: async () => {
        logoutBtn.disabled = true;
        try {
          await api.logout();
        } catch (_) {}
        state.logout();
        router.navigate('#login');
      }
    });
  });
}
