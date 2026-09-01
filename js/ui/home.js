import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, renderLinearProgress } from './common.js';
import { showWelcomeTutorialDialog, startSpotlightTutorial } from './components/tutorial.js';
import { showIosInstallModal } from './components/iosModal.js';

export function renderHomeScreen(container) {
  const currentLang = state.state.lang;
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  // Store Badges Column (Add to iOS on top, Google Play below)
  const badgeColumn = document.createElement('div');
  badgeColumn.className = 'top-bar-badge-column';
  badgeColumn.innerHTML = `
    <button class="ios-install-badge-btn" aria-label="Add to iOS" title="Add to iOS">
      <img src="assets/apple-logo.png" alt="Apple" class="ios-apple-icon-img">
      <span class="ios-install-badge-text">Add to iOS</span>
    </button>
    <a href="https://play.google.com/store/apps/details?id=com.hora.jnana" target="_blank" rel="noopener noreferrer" class="play-store-badge-btn" aria-label="Get it on Google Play" title="Get it on Google Play">
      <img src="assets/google-play-badge.png" alt="Get it on Google Play" class="play-store-badge-img">
    </a>
  `;
  badgeColumn.querySelector('.ios-install-badge-btn').addEventListener('click', () => {
    showIosInstallModal({ lang: currentLang });
  });

  // Top App Bar
  const topBar = renderTopAppBar({
    title: t('HoraJnana', currentLang),
    showBack: false,
    showAppIcon: true,
    actions: [
      {
        element: badgeColumn
      },
      {
        label: t('Settings', currentLang),
        iconSvg: `
          <svg viewBox="0 0 24 24">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
          </svg>
        `,
        onClick: () => router.navigate('#settings')
      }
    ]
  });

  const progressBar = renderLinearProgress();
  screen.appendChild(topBar);
  screen.appendChild(progressBar);

  const content = document.createElement('div');
  content.className = 'screen-content';

  content.innerHTML = `
    <!-- Location Card -->
    <div id="home-location-card" class="card card-surface-variant card-clickable row" style="gap: 12px; padding: 12px 16px;">
      <div style="color: var(--color-primary); display: flex; align-items: center;">
        <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor;">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      </div>
      <div class="col flex-1">
        <span id="home-loc-name" class="body-large font-bold">...</span>
        <span id="home-loc-sub" class="label-small text-muted"></span>
      </div>
    </div>

    <!-- Current Hora Card -->
    <div id="home-hora-card" class="card card-primary-container home-hora-card">
      <div class="home-hora-title">${t('Current Hora', currentLang)}</div>
      <div id="home-hora-value" class="home-hora-value">--</div>
      <div id="home-hora-remaining" class="home-hora-remaining">${t('Remaining', currentLang)}: --</div>
    </div>

    <!-- Summary Card -->
    <div id="home-summary-card" class="card">
      <div class="home-summary-grid">
        <div class="col">
          <span class="summary-item-label">${t('Tithi', currentLang)}</span>
          <span id="home-tithi-val" class="summary-item-value">--</span>
        </div>
        <div class="col">
          <span class="summary-item-label">${t('Vara', currentLang)}</span>
          <span id="home-vara-val" class="summary-item-value">--</span>
        </div>
        <div class="col">
          <span class="summary-item-label">${t('Sunrise', currentLang)}</span>
          <span id="home-sunrise-val" class="summary-item-value">--</span>
        </div>
        <div class="col">
          <span class="summary-item-label">${t('Sunset', currentLang)}</span>
          <span id="home-sunset-val" class="summary-item-value">--</span>
        </div>
      </div>
    </div>

    <!-- Menu Grid (8 Items) -->
    <div id="home-menu-grid" class="home-menu-grid">
      <!-- Panchanga -->
      <div class="card card-clickable menu-card" data-route="panchanga_detail">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Panchanga', currentLang)}</div>
      </div>

      <!-- Hora -->
      <div class="card card-clickable menu-card" data-route="hora_detail">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Hora', currentLang)}</div>
      </div>

      <!-- Solar & Celestial -->
      <div class="card card-clickable menu-card" data-route="solar_celestial">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm-1 4h2v2.95h-2V19.5zm-7.45-.96l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Solar & Celestial', currentLang)}</div>
      </div>

      <!-- Muhurta -->
      <div class="card card-clickable menu-card" data-route="muhurta">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Muhurta', currentLang)}</div>
      </div>

      <!-- Transit Kundali -->
      <div class="card card-clickable menu-card" data-route="transit_kundali">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Transit Kundali', currentLang)}</div>
      </div>

      <!-- Birth Kundali -->
      <div class="card card-clickable menu-card" data-route="birth_kundali">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Birth Kundali', currentLang)}</div>
      </div>

      <!-- Match Making -->
      <div class="card card-clickable menu-card" data-route="match_making">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24" style="fill: var(--color-primary);">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Match Making', currentLang)}</div>
      </div>

      <!-- Settings -->
      <div id="home-menu-settings-card" class="card card-clickable menu-card" data-route="settings">
        <div class="menu-card-icon">
          <svg viewBox="0 0 24 24">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
          </svg>
        </div>
        <div class="menu-card-title">${t('Settings', currentLang)}</div>
      </div>
    </div>
  `;

  screen.appendChild(content);
  container.appendChild(screen);

  // Check Tutorial trigger
  const isForcedTutorial = window.location.hash.includes('forceTutorial=true');
  if (isForcedTutorial) {
    history.replaceState(null, '', '#home');
    setTimeout(() => {
      startSpotlightTutorial({ lang: currentLang });
    }, 400);
  } else if (!state.state.tutorialShown) {
    setTimeout(() => {
      showWelcomeTutorialDialog({
        lang: currentLang,
        onStartTutorial: () => startSpotlightTutorial({ lang: currentLang })
      });
    }, 500);
  }

  // Bind menu clicks
  content.querySelectorAll('.menu-card').forEach(card => {
    card.addEventListener('click', () => {
      const route = card.getAttribute('data-route');
      if (route) router.navigate(`#${route}`);
    });
  });

  // Location card click -> go to Locations
  content.querySelector('#home-location-card').addEventListener('click', () => {
    router.navigate('#locations');
  });

  // Location text
  const locNameEl = content.querySelector('#home-loc-name');
  const locSubEl = content.querySelector('#home-loc-sub');
  if (state.state.locationMode === 'gps') {
    locNameEl.textContent = t('Current Location', currentLang);
    locSubEl.textContent = 'GPS Tracking';
  } else {
    locNameEl.textContent = state.state.locationName || 'Unknown';
    locSubEl.textContent = 'Manual Location';
  }

  let horaEndsAt = null;
  let currentRemainingText = "--";
  let timerInterval = null;

  function updateRemainingDisplay() {
    const remainingEl = content.querySelector('#home-hora-remaining');
    if (!remainingEl) return;

    if (horaEndsAt) {
      const iso = String(horaEndsAt).trim().replace(' ', 'T');
      const endsTime = new Date(iso).getTime();
      if (!isNaN(endsTime)) {
        const now = Date.now();
        const diffMin = Math.floor((endsTime - now) / 60000);
        if (diffMin > 0) {
          remainingEl.textContent = `${t('Remaining', currentLang)}: ${diffMin} min`;
          return;
        } else if (diffMin === 0) {
          remainingEl.textContent = `${t('Remaining', currentLang)}: < 1 min`;
          return;
        } else {
          remainingEl.textContent = `${t('Remaining', currentLang)}: 0 min`;
          loadData();
          return;
        }
      }
    }

    if (currentRemainingText && currentRemainingText !== "--") {
      remainingEl.textContent = `${t('Remaining', currentLang)}: ${currentRemainingText}`;
    } else {
      remainingEl.textContent = `${t('Remaining', currentLang)}: --`;
    }
  }

  async function loadData() {
    progressBar.style.display = 'block';
    try {
      const data = await repository.fetchHomeData(
        state.state.lat,
        state.state.lon,
        state.state.locationMode === 'manual' ? state.state.locationName : null,
        currentLang
      );

      // Populate UI
      const symbolPrefix = data.horaSymbol ? `${data.horaSymbol} ` : '';
      content.querySelector('#home-hora-value').textContent = `${symbolPrefix}${data.hora || '--'}`;
      content.querySelector('#home-tithi-val').textContent = data.tithi || '--';
      content.querySelector('#home-vara-val').textContent = data.vara || '--';
      content.querySelector('#home-sunrise-val').textContent = data.sunrise || '--';
      content.querySelector('#home-sunset-val').textContent = data.sunset || '--';

      horaEndsAt = data.horaEndsAt;
      currentRemainingText = data.remaining || "--";
      updateRemainingDisplay();
    } catch (err) {
      console.error('Home load error:', err);
    } finally {
      progressBar.style.display = 'none';
    }
  }

  loadData();
  checkGpsUpdate();
  timerInterval = setInterval(updateRemainingDisplay, 10000);

  function checkGpsUpdate() {
    if (state.state.locationMode === 'gps' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newLat = pos.coords.latitude;
          const newLon = pos.coords.longitude;
          const oldLat = state.state.lat;
          const oldLon = state.state.lon;

          // If coordinates shifted or first time receiving GPS
          if (!oldLat || !oldLon || Math.abs(newLat - oldLat) > 0.005 || Math.abs(newLon - oldLon) > 0.005) {
            state.setLocation(newLat, newLon, null, 'gps');
            loadData();
          }
        },
        (err) => {
          console.warn('GPS background update note:', err);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    }
  }

  // Return cleanup on screen navigation
  return () => {
    if (timerInterval) clearInterval(timerInterval);
  };
}
