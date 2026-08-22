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
      tutorialShown: localStorage.getItem('horajnana_tutorial_shown') === 'true',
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

  setTutorialShown(shown) {
    this.state.tutorialShown = shown;
    localStorage.setItem('horajnana_tutorial_shown', shown ? 'true' : 'false');
    this.notify();
  }

  getSavedKundalis() {
    try {
      const raw = localStorage.getItem('horajnana_saved_kundalis');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Error loading saved kundalis:', e);
      return [];
    }
  }

  saveKundaliProfile(profile) {
    const list = this.getSavedKundalis();
    const cleanName = (profile.name || '').trim().toLowerCase();
    const cleanDob = (profile.dob || '').trim();
    const cleanTob = (profile.tob || '').trim();
    const cleanPob = (profile.pob || '').trim().toLowerCase();

    // Check if an identical profile already exists
    const existingIdx = list.findIndex(p => 
      (p.name || '').trim().toLowerCase() === cleanName &&
      (p.dob || '').trim() === cleanDob &&
      (p.tob || '').trim() === cleanTob &&
      (p.pob || '').trim().toLowerCase() === cleanPob
    );

    if (existingIdx !== -1) {
      // Update existing instead of creating duplicate
      list[existingIdx] = {
        ...list[existingIdx],
        name: profile.name || list[existingIdx].name,
        dob: profile.dob || list[existingIdx].dob,
        tob: profile.tob || list[existingIdx].tob,
        pob: profile.pob || list[existingIdx].pob,
        updatedAt: Date.now()
      };
      localStorage.setItem('horajnana_saved_kundalis', JSON.stringify(list));
      return list[existingIdx];
    }

    const newProfile = {
      id: profile.id || 'k_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      name: profile.name || '',
      dob: profile.dob || '',
      tob: profile.tob || '',
      pob: profile.pob || '',
      createdAt: profile.createdAt || Date.now()
    };
    list.unshift(newProfile);
    localStorage.setItem('horajnana_saved_kundalis', JSON.stringify(list));
    return newProfile;
  }

  updateKundaliProfile(id, profile) {
    const list = this.getSavedKundalis();
    const idx = list.findIndex(p => p.id === id);
    if (idx !== -1) {
      list[idx] = {
        ...list[idx],
        name: profile.name !== undefined ? profile.name : list[idx].name,
        dob: profile.dob !== undefined ? profile.dob : list[idx].dob,
        tob: profile.tob !== undefined ? profile.tob : list[idx].tob,
        pob: profile.pob !== undefined ? profile.pob : list[idx].pob,
        updatedAt: Date.now()
      };
      localStorage.setItem('horajnana_saved_kundalis', JSON.stringify(list));
      return list[idx];
    }
    return null;
  }

  deleteKundaliProfile(id) {
    let list = this.getSavedKundalis();
    list = list.filter(p => p.id !== id);
    localStorage.setItem('horajnana_saved_kundalis', JSON.stringify(list));
  }

  exportKundalisJson() {
    const list = this.getSavedKundalis();
    return JSON.stringify(list, null, 2);
  }

  importKundalisJson(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed)) {
        return { success: false, error: 'Invalid JSON: expected an array of profiles' };
      }
      const existing = this.getSavedKundalis();
      let addedCount = 0;

      parsed.forEach(item => {
        if (item && item.name && item.dob && item.tob) {
          const cName = (item.name || '').trim().toLowerCase();
          const cDob = (item.dob || '').trim();
          const cTob = (item.tob || '').trim();
          const cPob = (item.pob || '').trim().toLowerCase();

          const isDuplicate = existing.some(p =>
            (p.name || '').trim().toLowerCase() === cName &&
            (p.dob || '').trim() === cDob &&
            (p.tob || '').trim() === cTob &&
            (p.pob || '').trim().toLowerCase() === cPob
          );

          if (!isDuplicate) {
            existing.unshift({
              id: item.id || 'k_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
              name: item.name,
              dob: item.dob,
              tob: item.tob,
              pob: item.pob || '',
              createdAt: item.createdAt || Date.now()
            });
            addedCount++;
          }
        }
      });

      localStorage.setItem('horajnana_saved_kundalis', JSON.stringify(existing));
      return { success: true, count: addedCount };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  clearSavedKundalis() {
    localStorage.removeItem('horajnana_saved_kundalis');
    this.notify();
  }

  resetSettings() {
    const privacyAccepted = this.state.privacyAccepted;
    const deviceUuid = this.state.deviceUuid;
    const sessionToken = this.state.sessionToken;
    const savedKundalis = localStorage.getItem('horajnana_saved_kundalis');

    localStorage.clear();

    localStorage.setItem('hora_device_uuid', deviceUuid);
    if (sessionToken) localStorage.setItem('hora_session_token', sessionToken);
    localStorage.setItem('hora_privacy_accepted', privacyAccepted ? 'true' : 'false');
    if (savedKundalis) localStorage.setItem('horajnana_saved_kundalis', savedKundalis);

    this.state = this.loadInitialState();
    this.notify();
  }

  logout() {
    this.setSessionToken(null);
  }
}

export const state = new StateManager();
