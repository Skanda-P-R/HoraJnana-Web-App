import { router } from '../router.js';
import { state } from '../state.js';
import { api } from '../api.js';
import { t } from '../i18n.js';

export function renderLoginScreen(container) {
  const lang = state.state.lang;
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  screen.innerHTML = `
    <div class="hero-screen-center">
      <div class="onboarding-card">
        <div class="hero-emblem-orbit">
          <div class="hero-emblem-ring"></div>
          <div class="hero-screen-icon">
            <img src="assets/icons/icon-192.png" alt="HoraJnana">
          </div>
        </div>

        <span class="pill-badge" style="margin-bottom: 12px;">
          ${lang === 'kn' ? 'ವೈದಿಕ ಪಂಚಾಂಗ ಮತ್ತು ಜ್ಯೋತಿಷ್ಯ' : 'Vedic Ephemeris & Jyotisha'}
        </span>

        <h2 class="display-medium" style="margin-bottom: 10px;">
          ${lang === 'kn' ? 'HoraJnana ಗೆ ಸ್ವಾಗತ' : 'Welcome to HoraJnana'}
        </h2>

        <p class="body-medium text-muted" style="margin-bottom: 22px; max-width: 320px;">
          ${lang === 'kn'
            ? 'ನಿಖರವಾದ ಪಂಚಾಂಗ, ಹೋರೆ ಸಮಯ, ಮುಹೂರ್ತ, ಮತ್ತು ಕುಂಡಲಿಗಳನ್ನು ಪಡೆಯಲು ಪ್ರಾರಂಭಿಸಿ.'
            : 'Access real-time Panchanga, Hora timings, Muhurta windows, Kundali charts, and Guna Milan.'}
        </p>

        <div class="trust-pills-row">
          <span class="pill-badge">${t('Panchanga', lang)}</span>
          <span class="pill-badge">${t('Hora', lang)}</span>
          <span class="pill-badge">${t('Birth Kundali', lang)}</span>
        </div>

        <div id="login-action-box" style="width: 100%;">
          <button id="login-btn" class="btn btn-primary btn-full" style="min-height: 50px; font-size: 1rem;">
            ${lang === 'kn' ? 'ಪ್ರಾರಂಭಿಸಿ' : 'Get Started'}
          </button>
        </div>
        <p id="login-error" class="text-error body-small" style="margin-top: 14px; display: none;"></p>
      </div>
    </div>
  `;

  container.appendChild(screen);

  const loginBtn = screen.querySelector('#login-btn');
  const errorEl = screen.querySelector('#login-error');

  loginBtn.addEventListener('click', async () => {
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<div class="spinner" style="width: 20px; height: 20px; border-width: 2.5px; border-color: rgba(255,255,255,0.3); border-top-color: #fff;"></div>';
    errorEl.style.display = 'none';

    try {
      const resp = await api.login(state.state.deviceUuid);
      if (resp && resp.token) {
        state.setSessionToken(resp.token);
        if (!state.state.privacyAccepted) {
          router.navigate('#location_required');
        } else {
          router.navigate('#home');
        }
      } else {
        throw new Error('Invalid response from server.');
      }
    } catch (err) {
      errorEl.textContent = err.message || 'Login failed. Please verify your internet connection.';
      errorEl.style.display = 'block';
      loginBtn.disabled = false;
      loginBtn.textContent = lang === 'kn' ? 'ಪ್ರಾರಂಭಿಸಿ' : 'Get Started';
    }
  });
}

export function renderLocationPermissionScreen(container) {
  const lang = state.state.lang;
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  screen.innerHTML = `
    <div class="hero-screen-center">
      <div class="onboarding-card">
        <div class="hero-emblem-orbit">
          <div class="hero-emblem-ring"></div>
          <div class="hero-screen-icon">
            <svg viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
        </div>

        <h2 class="display-medium" style="margin-bottom: 12px;">
          ${t('Location Permission Required', lang)}
        </h2>

        <p class="body-medium text-muted" style="margin-bottom: 24px; max-width: 340px;">
          ${lang === 'kn'
            ? 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳಕ್ಕೆ ಅನುಗುಣವಾಗಿ ನಿಖರವಾದ ಪಂಚಾಂಗ ಮತ್ತು ಹೋರಾ ಸಮಯವನ್ನು ಲೆಕ್ಕಹಾಕಲು ನಮಗೆ ನಿಮ್ಮ ಸ್ಥಳದ ಅಗತ್ಯವಿದೆ.<br><br>ನಿಮ್ಮ ಸ್ಥಳವು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿಯೇ ಇರುತ್ತದೆ ಮತ್ತು ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಲಾಗುವುದಿಲ್ಲ.'
            : 'To calculate accurate Panchanga and Hora timings for your exact location, we need access to your device GPS.<br><br>Your location data remains on your device and is never shared.'}
        </p>

        <div style="width: 100%; display: flex; flex-direction: column; gap: 10px;">
          <button id="grant-location-btn" class="btn btn-primary btn-full" style="min-height: 50px;">
            ${t('Accept & Grant Permission', lang)}
          </button>
          <button id="read-privacy-btn" class="btn btn-text btn-full">
            ${t('Read Privacy Policy', lang)}
          </button>
        </div>
      </div>
    </div>
  `;

  container.appendChild(screen);

  screen.querySelector('#grant-location-btn').addEventListener('click', () => {
    state.setPrivacyAccepted(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          state.setLocation(pos.coords.latitude, pos.coords.longitude, null, 'gps');
          router.navigate('#home');
        },
        (err) => {
          console.warn('Geolocation denied/unavailable, defaulting to Bangalore coords:', err);
          state.setLocation(12.9716, 77.5946, null, 'gps');
          router.navigate('#home');
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      router.navigate('#home');
    }
  });

  screen.querySelector('#read-privacy-btn').addEventListener('click', () => {
    router.navigate('#privacy_policy');
  });
}
