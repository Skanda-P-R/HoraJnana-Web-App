# HoraJnana Web App (Progressive Web App)

A mobile-first, high-fidelity web version of **HoraJnana** (Vedic Astrology Panchanga, Hora, Muhurta & Kundali Companion), engineered entirely with standard **HTML5, CSS3, and Vanilla JavaScript (ES Modules)** with zero frontend frameworks and zero build tools.

Designed primarily for **iPhone Safari** and responsive across Android, tablet, and desktop devices. Directly deployable as a static website on **GitHub Pages**.

---

## 🌟 Key Features

1. **Material Design 3 Theming System**:
   - 5 Color Palettes: **Green (Default)**, **Purple**, **Yellow**, **Blue**, **Red**
   - 3 Modes: **Light**, **Dark**, and **System**
2. **Bilingual Support**: Instant toggle between **English** and **Kannada (ಕನ್ನಡ)**.
3. **Core Astrological Modules**:
   - **Current Hora Live Timer**: Real-time minute countdown with automatic refresh on hora change.
   - **Full Panchanga**: Limbs (Tithi, Nakshatra, Yoga, Karana, Vara with exact end times) & Vedic Calendar (Samvatsara, Ayana, Rutu, Masa, Paksha).
   - **Hora Details**: 12-slot Day & 12-slot Night Hora lists with active hora highlighting.
   - **Solar & Celestial Events**: Sunrise, Sunset, Solar Noon, Daylight Midpoint, Day/Night Durations (`HH:MM:SS`), Sun & Moon Rashis.
   - **Muhurta Timings**: Rahu Kalam, Gulika, Yamaganda, and Abhijit.
   - **Transit Kundali**: SVG Visual Chart preview with interactive style switcher (**North Indian**, **South Indian**, **East Indian**), Moon Info, Dasha Balance, and 3-level hierarchical drill-down timeline (**Mahadasha → Antardasha → Pratyantardasha**) with breadcrumbs navigation.
   - **Birth Kundali**: Interactive birth chart generator with encrypted local file **Download (Save)** and native file picker **Load** (AES-GCM 256-bit encryption compatible with Android `.json` files).
   - **Location Management**: Searchable database of places with single-tap manual location switching and GPS tracking option.
4. **PWA & iOS Safari Ready**:
   - Standalone display mode with `manifest.json`.
   - Apple Touch Icons & Apple mobile status bar support.
   - Safe-area inset handling (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`) for iPhone dynamic island and home indicators.
   - Offline-capable app shell via `sw.js` Service Worker.

---

## 🛠️ Tech Stack & Directory Structure

- **Structure**: Semantic HTML5
- **Styling**: Vanilla CSS3 with Material 3 CSS custom properties
- **Logic**: ES6+ JavaScript Modules
- **Encryption**: Web Crypto API (`AES-GCM` 256-bit)
- **Deployment**: Pure static GitHub Pages (`https://USERNAME.github.io/REPOSITORY/`)

```text
HoraJnana-Web-App/
├── index.html                  # Root HTML shell
├── manifest.json               # Progressive Web App manifest
├── sw.js                       # Service Worker for static caching
├── favicon.ico                 # Favicon
├── apple-touch-icon.png        # High-res iOS home screen icon
├── css/
│   ├── theme.css               # Material 3 Color Schemes (Green, Purple, Yellow, Blue, Red - Light & Dark)
│   ├── base.css                # Reset, typography, safe-area layout, responsive container
│   ├── components.css          # Cards, Buttons, Dialogs, Date/Time pickers, Dropdowns, Tabs, Snackbars
│   └── screens.css             # Screen-specific styles (Home, Kundali, Lists, Settings)
├── js/
│   ├── config.js               # Central API_BASE_URL configuration
│   ├── state.js                # State management (localStorage sync for theme, lang, session, location)
│   ├── api.js                  # Fetch client with Auth token injection & 401 handling
│   ├── repository.js           # Live API data fetcher & Panchanga state merging logic
│   ├── crypto.js               # Web Crypto API AES-GCM encryption/decryption (Android format compatible)
│   ├── i18n.js                 # English <-> Kannada translations dictionary
│   ├── router.js               # Hash-based client router with back button handling
│   ├── ui/
│   │   ├── common.js           # TopAppBar, DateSelector, TimeSelector, Chart style SVG icons, Toast
│   │   ├── home.js             # Home screen UI & live hora countdown
│   │   ├── panchanga.js        # Panchanga details screen
│   │   ├── hora.js             # Hora details screen
│   │   ├── solar.js            # Solar & Celestial screen
│   │   ├── muhurta.js          # Muhurta screen
│   │   ├── transit.js          # Transit Kundali screen (Info, SVG Chart, Dasha hierarchy)
│   │   ├── birth.js            # Birth Kundali screen (Form, File Load/Download, SVG Chart, Dasha)
│   │   ├── locations.js        # Locations list & search
│   │   ├── settings.js         # Settings screen
│   │   ├── licenses.js         # Licenses screen
│   │   ├── privacy.js          # Privacy Policy screen
│   │   └── login.js            # Login & Location Permission screens
│   └── app.js                  # App bootstrap and service worker registration
└── assets/
    └── icons/
        ├── icon-192.png
        └── icon-512.png
```

---

## 📡 API Endpoints Used

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/v1/auth/login` | `POST` | Authenticates device UUID and issues JWT session token |
| `/api/v1/auth/logout` | `POST` | Invalidates session on server |
| `/api/v1/all` | `GET` | Single aggregated call for dashboard (panchanga, hora, day, muhurta) |
| `/api/v1/panchanga` | `GET` | Tithi, Nakshatra, Yoga, Karana, Vara, Masa, Rutu, etc. |
| `/api/v1/hora` | `GET` | Current hora, day hora list, night hora list |
| `/api/v1/day` | `GET` | Sunrise, Sunset, Solar Noon, Daylight Midpoint, Day/Night duration |
| `/api/v1/muhurta` | `GET` | Rahu Kalam, Gulika, Yamaganda, Abhijit intervals |
| `/api/v1/dasha` | `GET` | Transit Dasha timeline and balance |
| `/api/v1/dasha/birth` | `GET` | Birth Dasha timeline and balance |
| `/api/v1/kundali/svg` | `GET` | Generates SVG transit chart (North, South, East styles) |
| `/api/v1/kundali/birth/svg` | `GET` | Generates SVG birth chart (North, South, East styles) |
| `/api/v1/locations` | `GET` | Retrieves pre-configured locations list |

---

## 📱 How to Add to iPhone Home Screen

1. Open **Safari** on your iPhone.
2. Navigate to your deployed GitHub Pages URL (e.g. `https://skanda-p-r.github.io/HoraJnana-Web-App/`).
3. Tap the **Share** button (the square icon with an upward arrow at the bottom of Safari).
4. Scroll down and select **"Add to Home Screen"**.
5. Tap **Add** in the upper-right corner.
6. The **HoraJnana** icon will appear on your Home Screen and will launch in full-screen standalone mode.

---

## 📄 License

Licensed under the **GNU Affero General Public License v3 (AGPL v3)**.
Astrological calculations powered by Swiss Ephemeris (Astrodienst AG).
