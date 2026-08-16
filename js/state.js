import { DEFAULT_THEME, DEFAULT_THEME_MODE, DEFAULT_LANG, DEFAULT_CHART_STYLE, DEFAULT_DASHA_LEVEL } from './config.js';

class StateManager {
  constructor() {
    this.listeners = new Set();
    this.state = this.loadInitialState();
    this.applyThemeToDOM();
    this.setupSystemThemeListener();
  }

  loadInitialState() {
    let deviceUuid = localStorage.getItem('hora_device_uuid');
    if (!deviceUuid) {
      deviceUuid = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : this.generateUUID();
      localStorage.setItem('hora_device_uuid', deviceUuid);
    }

    const latStr = localStorage.getItem('hora_lat');
    const lonStr = localStorage.getItem('hora_lon');

    return {
      theme: localStorage.getItem('hora_theme') || DEFAULT_THEME,
      themeMode: localStorage.getItem('hora_theme_mode') || DEFAULT_THEME_MODE,
      lang: localStorage.getItem('hora_lang') || DEFAULT_LANG,
      dashaLevel: parseInt(localStorage.getItem('hora_dasha_level') || DEFAULT_DASHA_LEVEL, 10),
      chartStyle: localStorage.getItem('hora_chart_style') || DEFAULT_CHART_STYLE,
      locationMode: localStorage.getItem('hora_location_mode') || 'gps',
      locationName: localStorage.getItem('hora_location_name') || null,
      lat: latStr ? parseFloat(latStr) : null,
      lon: lonStr ? parseFloat(lonStr) : null,
      sessionToken: localStorage.getItem('hora_session_token') || null,
      privacyAccepted: localStorage.getItem('hora_privacy_accepted') === 'true',
      deviceUuid: deviceUuid
    };
  }

  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.applyThemeToDOM();
    this.listeners.forEach((listener) => {
      try {
        listener(this.state);
      } catch (err) {
        console.error('State subscriber error:', err);
      }
    });
  }

  applyThemeToDOM() {
    document.documentElement.setAttribute('data-theme', this.state.theme);
    
    let effectiveMode = this.state.themeMode;
    if (effectiveMode === 'system') {
      const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      effectiveMode = isDark ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-mode', effectiveMode);

    // Update meta theme-color tag for mobile browser address bar
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      const isDark = effectiveMode === 'dark';
      metaThemeColor.setAttribute('content', isDark ? '#1A1C19' : '#C8E6C9');
    }
  }

  setupSystemThemeListener() {
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (this.state.themeMode === 'system') {
          this.applyThemeToDOM();
        }
      });
    }
  }

  setTheme(theme) {
    this.state.theme = theme;
    localStorage.setItem('hora_theme', theme);
    this.notify();
  }

  setThemeMode(mode) {
    this.state.themeMode = mode;
    localStorage.setItem('hora_theme_mode', mode);
    this.notify();
  }

  setLang(lang) {
    this.state.lang = lang;
    localStorage.setItem('hora_lang', lang);
    this.notify();
  }

  setDashaLevel(level) {
    this.state.dashaLevel = level;
    localStorage.setItem('hora_dasha_level', level.toString());
    this.notify();
  }

  setChartStyle(style) {
    this.state.chartStyle = style;
    localStorage.setItem('hora_chart_style', style);
    this.notify();
  }

  setLocation(lat, lon, name = null, mode = 'gps') {
    this.state.lat = lat;
    this.state.lon = lon;
    this.state.locationName = name;
    this.state.locationMode = mode;

    if (lat !== null) localStorage.setItem('hora_lat', lat.toString());
    else localStorage.removeItem('hora_lat');

    if (lon !== null) localStorage.setItem('hora_lon', lon.toString());
    else localStorage.removeItem('hora_lon');

    if (name !== null) localStorage.setItem('hora_location_name', name);
    else localStorage.removeItem('hora_location_name');

    localStorage.setItem('hora_location_mode', mode);
    this.notify();
  }

  setLocationMode(mode) {
    this.state.locationMode = mode;
    localStorage.setItem('hora_location_mode', mode);
    this.notify();
  }

  setSessionToken(token) {
    this.state.sessionToken = token;
    if (token) localStorage.setItem('hora_session_token', token);
    else localStorage.removeItem('hora_session_token');
    this.notify();
  }

  setPrivacyAccepted(accepted) {
    this.state.privacyAccepted = accepted;
    localStorage.setItem('hora_privacy_accepted', accepted ? 'true' : 'false');
    this.notify();
  }

  resetSettings() {
    const privacyAccepted = this.state.privacyAccepted;
    const deviceUuid = this.state.deviceUuid;
    const sessionToken = this.state.sessionToken;

    localStorage.clear();

    localStorage.setItem('hora_device_uuid', deviceUuid);
    if (sessionToken) localStorage.setItem('hora_session_token', sessionToken);
    localStorage.setItem('hora_privacy_accepted', privacyAccepted ? 'true' : 'false');

    this.state = this.loadInitialState();
    this.notify();
  }

  logout() {
    this.setSessionToken(null);
  }
}

export const state = new StateManager();
