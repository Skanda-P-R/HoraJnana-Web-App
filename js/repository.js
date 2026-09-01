import { api, formatCoord } from './api.js';
import { state } from './state.js';

export function createEmptyPanchangaState() {
  return {
    hora: "--",
    horaSymbol: "",
    horaNext: "--",
    horaEnds: "--",
    horaEndsAt: null,
    remaining: "--",
    tithi: "--",
    tithiEnds: "",
    nakshatra: "--",
    nakshatraEnds: "",
    yoga: "--",
    yogaEnds: "",
    yogaList: [],
    karana: "--",
    karanaEnds: "",
    karanaList: [],
    vara: "--",
    varaEnds: "",
    samvatsara: "--",
    samvatsaraEnds: "",
    ayana: "--",
    ayanaEnds: "",
    rutu: "--",
    rutuEnds: "",
    masa: "--",
    masaEnds: "",
    paksha: "--",
    pakshaEnds: "",
    rahuKalam: "--",
    gulika: "--",
    yamaganda: "--",
    abhijit: "--",
    sunrise: "--",
    sunset: "--",
    sunriseAt: "--",
    sunsetAt: "--",
    nextSunriseAt: "--",
    solarNoonAt: "--",
    daylightMidpointAt: "--",
    dayDuration: "--",
    nightDuration: "--",
    dayHoraList: [],
    nightHoraList: [],
    moonRasi: "--",
    sunRasi: "--",
    lastUpdated: "--",
    isLoading: false,
    error: null
  };
}

function formatEnd(endsAt) {
  if (!endsAt) return '';
  try {
    const iso = String(endsAt).trim().replace(' ', 'T');
    const d = new Date(iso);
    if (!isNaN(d.getTime())) {
      const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${datePart}, ${hours}:${minutes}`;
    }
  } catch (_) {}

  const timePart = endsAt.split('T')[1] || endsAt.split(' ')[1] || endsAt;
  return timePart.slice(0, 5);
}

function getEnd(obj) {
  if (!obj || typeof obj !== 'object') return '';
  const endsAt = obj.ends_at || '';
  return formatEnd(endsAt);
}

function getAllSubLimbs(obj) {
  if (!obj || typeof obj !== 'object') return [];
  const allList = Array.isArray(obj.all) ? obj.all : [];
  return allList.map(item => {
    if (!item || typeof item !== 'object') return null;
    const name = item.name || '';
    if (!name) return null;
    const endsAt = item.ends_at || '';
    return {
      name,
      endsAt: formatEnd(endsAt)
    };
  }).filter(Boolean);
}

function parseTimestamp(ts) {
  if (!ts) return null;
  if (typeof ts === 'number') return ts;
  const iso = String(ts).trim().replace(' ', 'T');
  const d = new Date(iso);
  const time = d.getTime();
  return isNaN(time) ? null : time;
}

export function mergeToState({ all = null, panchanga = null, muhurta = null, day = null, hora = null, targetTimeMillis = null } = {}) {
  const state = createEmptyPanchangaState();
  const root = all || {};

  // 1. Panchanga & Limbs
  const pObj = panchanga || root;
  const p = pObj.panchanga || pObj;
  const pd = pObj.panchanga_details || root.panchanga_details || {};
  const moon = pObj.moon || root.moon || {};
  const sun = pObj.sun || root.sun || {};

  if (p.tithi) state.tithi = p.tithi;
  if (p.nakshatra) state.nakshatra = p.nakshatra;
  if (p.yoga) state.yoga = p.yoga;
  if (p.karana) state.karana = p.karana;
  if (p.vara) state.vara = p.vara;
  if (p.samvatsara) state.samvatsara = p.samvatsara;
  if (p.ayana) state.ayana = p.ayana;
  if (p.rutu) state.rutu = p.rutu;
  if (p.masa) state.masa = p.masa;
  if (p.paksha) state.paksha = p.paksha;

  state.tithiEnds = getEnd(pd.tithi);
  state.nakshatraEnds = getEnd(pd.nakshatra);
  state.yogaEnds = getEnd(pd.yoga);
  state.yogaList = getAllSubLimbs(pd.yoga);
  state.karanaEnds = getEnd(pd.karana);
  state.karanaList = getAllSubLimbs(pd.karana);

  state.moonRasi = moon.rasi || "--";
  state.sunRasi = sun.rasi || "--";

  // 2. Muhurta
  const mSource = muhurta || root;
  const m = mSource.muhurta || mSource;
  function getMuhurtaDisplay(val) {
    if (!val) return null;
    if (typeof val === 'string') return val;
    return val.display || val.time || null;
  }
  state.rahuKalam = getMuhurtaDisplay(m.rahu_kalam) || getMuhurtaDisplay(mSource.rahu_kalam) || getMuhurtaDisplay(root.rahu_kalam) || "--";
  state.gulika = getMuhurtaDisplay(m.gulika) || getMuhurtaDisplay(mSource.gulika) || getMuhurtaDisplay(root.gulika) || "--";
  state.yamaganda = getMuhurtaDisplay(m.yamaganda) || getMuhurtaDisplay(mSource.yamaganda) || getMuhurtaDisplay(root.yamaganda) || "--";
  state.abhijit = getMuhurtaDisplay(m.abhijit) || getMuhurtaDisplay(mSource.abhijit) || getMuhurtaDisplay(root.abhijit) || "--";

  // 3. Day / Solar Events
  const dObj = day || root;
  if (dObj.sunrise) state.sunrise = dObj.sunrise;
  if (dObj.sunset) state.sunset = dObj.sunset;
  if (dObj.sunrise_at) state.sunriseAt = dObj.sunrise_at;
  if (dObj.sunset_at) state.sunsetAt = dObj.sunset_at;
  if (dObj.next_sunrise_at) state.nextSunriseAt = dObj.next_sunrise_at;
  if (dObj.solar_noon_at) state.solarNoonAt = dObj.solar_noon_at;
  if (dObj.daylight_midpoint_at) state.daylightMidpointAt = dObj.daylight_midpoint_at;
  if (dObj.day_duration_seconds !== undefined) state.dayDuration = String(dObj.day_duration_seconds);
  if (dObj.night_duration_seconds !== undefined) state.nightDuration = String(dObj.night_duration_seconds);

  // 4. Hora
  const hSource = hora || root;
  const horaItem = hSource.hora && typeof hSource.hora === 'object' ? hSource.hora : (hSource.planet ? hSource : null);
  const dayHora = hSource.day_hora || root.day_hora || [];
  const nightHora = hSource.night_hora || root.night_hora || [];
  const allHoras = [...dayHora, ...nightHora];
  const timeToCalculate = targetTimeMillis || Date.now();

  let active = null;
  if (allHoras.length > 0) {
    active = allHoras.find((item) => {
      const start = parseTimestamp(item.starts_at) || 0;
      const end = parseTimestamp(item.ends_at);
      if (!end) return false;
      return timeToCalculate >= start && timeToCalculate < end;
    });
  }

  const nextPlanet = active ? (allHoras[allHoras.indexOf(active) + 1]?.planet || "--") : (horaItem?.next || "--");

  let remainingStr = horaItem?.remaining || "--";
  const activeEnd = active ? parseTimestamp(active.ends_at) : (horaItem?.ends_at ? parseTimestamp(horaItem.ends_at) : null);
  if (activeEnd) {
    const diffMin = Math.floor((activeEnd - timeToCalculate) / 60000);
    if (diffMin > 0) remainingStr = `${diffMin} min`;
    else if (diffMin === 0) remainingStr = `< 1 min`;
    else remainingStr = `Ended`;
  }

  state.hora = active?.planet || horaItem?.planet || "--";
  state.horaSymbol = active?.symbol || horaItem?.symbol || "";
  state.horaNext = nextPlanet;
  state.horaEnds = active?.ends || horaItem?.ends || "--";
  state.horaEndsAt = active?.ends_at || horaItem?.ends_at || null;
  state.remaining = remainingStr;
  state.dayHoraList = dayHora;
  state.nightHoraList = nightHora;

  const now = new Date();
  const dateFmt = now.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
  const timeFmt = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
  state.lastUpdated = `${dateFmt}, ${timeFmt}`;

  return state;
}

export function formatDecimalYears(decimalYears) {
  if (typeof decimalYears !== 'number') return "--";
  const years = Math.floor(decimalYears);
  const remainingAfterYears = (decimalYears - years) * 12;
  const months = Math.floor(remainingAfterYears);
  const remainingAfterMonths = (remainingAfterYears - months) * 30;
  const days = Math.floor(remainingAfterMonths);
  return `${years}y ${months}m ${days}d`;
}

export const repository = {
  async fetchHomeData(lat, lon, locationName, lang = 'en') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      lang: apiLang,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };

    const all = await api.getAll(params);
    return mergeToState({ all });
  },

  async fetchPanchanga(lat, lon, locationName, date, lang = 'en') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      lang: apiLang,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };
    const data = await api.getPanchanga(params);
    return mergeToState({ panchanga: data });
  },

  async fetchHora(lat, lon, locationName, date, time, lang = 'en') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      time,
      lang: apiLang,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };
    const data = await api.getHora(params);
    return mergeToState({ hora: data });
  },

  async fetchSolarCelestial(lat, lon, locationName, date, lang = 'en') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      lang: apiLang,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };
    const [day, panchanga] = await Promise.all([
      api.getDay(params).catch(() => null),
      api.getPanchanga(params).catch(() => null)
    ]);
    return mergeToState({ day, panchanga });
  },

  async fetchMuhurta(lat, lon, locationName, date, lang = 'en') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      lang: apiLang,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };
    const data = await api.getMuhurta(params);
    return mergeToState({ muhurta: data });
  },

  async fetchTransitData(lat, lon, locationName, date, time, lang = 'en', depth = 3, chartStyle = 'south') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      time,
      lang: apiLang,
      depth,
      chart_style: chartStyle,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };

    const [dasha, svg, kundali] = await Promise.all([
      api.getDasha(params).catch(() => null),
      api.getKundaliSvg(params).catch(() => ''),
      api.getKundali(params).catch(() => null)
    ]);

    return { dasha, svg, kundali };
  },

  async fetchBirthData(lat, lon, locationName, date, time, name, lang = 'en', depth = 3, chartStyle = 'south') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      time,
      name: name || null,
      lang: apiLang,
      depth,
      chart_style: chartStyle,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };

    const [dasha, svg, kundali] = await Promise.all([
      api.getBirthDasha(params).catch(() => null),
      api.getBirthKundaliSvg(params).catch(() => ''),
      api.getBirthKundali(params).catch(() => null)
    ]);

    return { dasha, svg, kundali };
  },

  async fetchTransitChart(lat, lon, locationName, date, time, lang = 'en', chartStyle = 'south') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      time,
      lang: apiLang,
      chart_style: chartStyle,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };
    return await api.getKundaliSvg(params);
  },

  async fetchBirthChart(lat, lon, locationName, date, time, name = '', lang = 'en', chartStyle = 'south') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const params = {
      lat: locationName ? null : formatCoord(lat || 12.9716),
      lon: locationName ? null : formatCoord(lon || 77.5946),
      location: locationName || null,
      date,
      time,
      name: name || null,
      lang: apiLang,
      chart_style: chartStyle,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };
    return await api.getBirthKundaliSvg(params);
  },

  async fetchMatchMaking(groom, bride, lang = 'en') {
    const apiLang = lang === 'kn' ? 'kan' : 'en';
    const requestBody = {
      groom: {
        name: groom.name,
        dob: groom.dob,
        tob: groom.tob.length === 5 ? `${groom.tob}:00` : groom.tob,
        pob: groom.pob
      },
      bride: {
        name: bride.name,
        dob: bride.dob,
        tob: bride.tob.length === 5 ? `${bride.tob}:00` : bride.tob,
        pob: bride.pob
      },
      lang: apiLang,
      ayanamsa: state.state.ayanamsa || 'lahiri'
    };

    return await api.matchMaking(requestBody);
  },

  async fetchLocations() {
    const data = await api.getLocations();
    const list = Object.entries(data || {}).map(([name, info]) => ({
      name,
      latitude: Number(info.latitude) || 0,
      longitude: Number(info.longitude) || 0,
      timezone: info.timezone || '',
      description: info.description || ''
    }));
    list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }
};
