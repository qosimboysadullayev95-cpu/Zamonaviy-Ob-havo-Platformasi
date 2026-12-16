/**
 * OBHAVO.UZ — ZAMONAVIY VA JONLI OB-HAVO PLATFORMASI
 * Ishlab chiquvchi: Antigravity & Foydalanuvchi hamkorligida
 * Xalqaro meteorologik manbalar: Open-Meteo (Weather + Air Quality) & OpenStreetMap
 */

// ==========================================
// 1. DASTUR HOLATI (STATE)
// ==========================================
const DEFAULT_CITY = {
  name: 'Toshkent',
  region: 'Toshkent Shahri',
  country: 'O‘zbekiston',
  latitude: 41.26465,
  longitude: 69.21627
};

const state = {
  currentCity: { ...DEFAULT_CITY },
  weatherData: null,
  airQualityData: null,
  unit: 'c', // 'c' yoki 'f'
  favorites: [],
  adviceFilter: 'all',
  hourlyView: 'cards', // 'cards' yoki 'chart'
  debounceTimeout: null,
  liveClockInterval: null,
  lastUpdatedAt: null,
  searchHighlightIndex: -1,
  isDay: true
};

// ==========================================
// 2. WMO OB-HAVO KODLARI VA O'ZBEKCHA TAVSIFLARI
// ==========================================
const WMO_CODES = {
  0: { title: 'Musaffo ochiq osmon', theme: 'clear', icon: 'clear' },
  1: { title: 'Asosan ochiq havo', theme: 'clear', icon: 'partly-cloudy' },
  2: { title: 'Qisman bulutli', theme: 'clouds', icon: 'partly-cloudy' },
  3: { title: 'Bulutli va qorong‘i', theme: 'clouds', icon: 'cloudy' },
  45: { title: 'Tumanli havo', theme: 'clouds', icon: 'fog' },
  48: { title: 'Qirovli quyuq tuman', theme: 'clouds', icon: 'fog' },
  51: { title: 'Yengil mayda yomg‘ir', theme: 'rain', icon: 'drizzle' },
  53: { title: 'O‘rtacha shivalagan yomg‘ir', theme: 'rain', icon: 'drizzle' },
  55: { title: 'Kuchli mayda yomg‘ir', theme: 'rain', icon: 'drizzle' },
  56: { title: 'Muzlaydigan mayda yomg‘ir', theme: 'snow', icon: 'sleet' },
  57: { title: 'Kuchli muzlaydigan mayda yomg‘ir', theme: 'snow', icon: 'sleet' },
  61: { title: 'Yengil yomg‘ir', theme: 'rain', icon: 'rain' },
  63: { title: 'O‘rtacha yomg‘ir', theme: 'rain', icon: 'rain' },
  65: { title: 'Kuchli yomg‘ir yog‘ishi', theme: 'rain', icon: 'heavy-rain' },
  66: { title: 'Yengil muzli yomg‘ir', theme: 'snow', icon: 'sleet' },
  67: { title: 'Kuchli muzli yomg‘ir', theme: 'snow', icon: 'sleet' },
  71: { title: 'Yengil qor yog‘ishi', theme: 'snow', icon: 'snow' },
  73: { title: 'O‘rtacha qor yog‘ishi', theme: 'snow', icon: 'snow' },
  75: { title: 'Kuchli qalin qor', theme: 'snow', icon: 'heavy-snow' },
  77: { title: 'Mayda qor donachalari', theme: 'snow', icon: 'snow' },
  80: { title: 'Qisqa muddatli yomg‘ir', theme: 'rain', icon: 'rain' },
  81: { title: 'O‘rtacha jala yomg‘iri', theme: 'rain', icon: 'rain' },
  82: { title: 'Kuchli shiddatli jala', theme: 'rain', icon: 'heavy-rain' },
  85: { title: 'Yengil qor bo‘roni', theme: 'snow', icon: 'snow' },
  86: { title: 'Kuchli shiddatli qor bo‘roni', theme: 'snow', icon: 'heavy-snow' },
  95: { title: 'Momaqaldiroqli yomg‘ir', theme: 'thunder', icon: 'thunder' },
  96: { title: 'Do‘l va chaqmoq chaqishi', theme: 'thunder', icon: 'thunder-hail' },
  99: { title: 'Kuchli do‘lli momaqaldiroq', theme: 'thunder', icon: 'thunder-hail' }
};

// ==========================================
// 3. JONLI SVG OB-HAVO IKONKALARI GENERATORI
// ==========================================
function getWeatherIconSvg(iconType, isDay = true) {
  switch (iconType) {
    case 'clear':
      if (isDay) {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
            <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
              <line x1="32" y1="6" x2="32" y2="12"/>
              <line x1="32" y1="52" x2="32" y2="58"/>
              <line x1="6" y1="32" x2="12" y2="32"/>
              <line x1="52" y1="32" x2="58" y2="32"/>
              <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/>
              <line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
              <line x1="13.6" y1="50.4" x2="17.8" y2="46.2"/>
              <line x1="46.2" y1="17.8" x2="50.4" y2="13.6"/>
            </g>
          </svg>`;
      } else {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M42 36C42 47.0457 33.0457 56 22 56C19.1678 56 16.4862 55.4121 14.0583 54.354C19.8277 50.8402 23.75 44.4754 23.75 37.1875C23.75 25.8672 14.5078 16.625 3.1875 16.625C2.78768 16.625 2.39239 16.6373 2 16.6617C5.10912 9.0763 12.6358 3.75 21.4375 3.75C32.7937 3.75 42 12.9563 42 24.3125V36Z" fill="#E2E8F0" transform="translate(10, 4)"/>
            <circle cx="50" cy="16" r="2" fill="#F8FAFC"/>
            <circle cx="44" cy="46" r="1.5" fill="#F8FAFC"/>
          </svg>`;
      }

    case 'partly-cloudy':
      if (isDay) {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <circle cx="26" cy="24" r="10" fill="#FBBF24"/>
            <path d="M46 48H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 25.1 11 11 0 0 1 46 48Z" fill="#E2E8F0" opacity="0.95"/>
          </svg>`;
      } else {
        return `
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M30 20a9 9 0 0 0 9-9 9 9 0 0 1-9 9Z" fill="#FDE047"/>
            <circle cx="24" cy="21" r="7" fill="#FDE047" opacity="0.85"/>
            <path d="M46 48H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 25.1 11 11 0 0 1 46 48Z" fill="#CBD5E1" opacity="0.95"/>
          </svg>`;
      }

    case 'cloudy':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 48H20a12 12 0 0 1-2.2-23.8A16 16 0 0 1 47.4 22.2 13 13 0 0 1 48 48Z" fill="#94A3B8"/>
        </svg>`;

    case 'fog':
      return `
        <svg viewBox="0 0 64 64" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round">
          <line x1="16" y1="24" x2="48" y2="24"/>
          <line x1="12" y1="32" x2="52" y2="32"/>
          <line x1="18" y1="40" x2="46" y2="40"/>
          <line x1="22" y1="48" x2="42" y2="48"/>
        </svg>`;

    case 'drizzle':
    case 'rain':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M46 38H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 15.1 11 11 0 0 1 46 38Z" fill="#64748B"/>
          <g stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round">
            <line x1="22" y1="44" x2="19" y2="52"/>
            <line x1="32" y1="44" x2="29" y2="52"/>
            <line x1="42" y1="44" x2="39" y2="52"/>
          </g>
        </svg>`;

    case 'heavy-rain':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 36H20a11 11 0 0 1-2-21.8A15 15 0 0 1 47 13.5 12 12 0 0 1 48 36Z" fill="#475569"/>
          <g stroke="#0284C7" stroke-width="3" stroke-linecap="round">
            <line x1="18" y1="42" x2="14" y2="54"/>
            <line x1="28" y1="42" x2="24" y2="54"/>
            <line x1="38" y1="42" x2="34" y2="54"/>
            <line x1="48" y1="42" x2="44" y2="54"/>
          </g>
        </svg>`;

    case 'snow':
    case 'heavy-snow':
    case 'sleet':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M46 38H22a10 10 0 0 1-1.8-19.83A14 14 0 0 1 45.4 15.1 11 11 0 0 1 46 38Z" fill="#64748B"/>
          <g fill="#BAE6FD">
            <circle cx="22" cy="46" r="2.5"/>
            <circle cx="32" cy="52" r="2.5"/>
            <circle cx="42" cy="46" r="2.5"/>
            <circle cx="26" cy="56" r="2"/>
            <circle cx="38" cy="56" r="2"/>
          </g>
        </svg>`;

    case 'thunder':
    case 'thunder-hail':
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <path d="M48 36H20a11 11 0 0 1-2-21.8A15 15 0 0 1 47 13.5 12 12 0 0 1 48 36Z" fill="#334155"/>
          <polygon points="32 36 24 47 31 47 28 58 40 45 33 45" fill="#FBBF24"/>
        </svg>`;

    default:
      return `
        <svg viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="14" fill="#FBBF24"/>
        </svg>`;
  }
}

// ==========================================
// 4. FORMATLASH VA YORDAMCHI FUNKSIYALAR
// ==========================================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTemp(celsius) {
  if (celsius === null || celsius === undefined || isNaN(celsius)) return '--';
  if (state.unit === 'f') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

function formatTempWithUnit(celsius) {
  const val = formatTemp(celsius);
  return `${val}°${state.unit.toUpperCase()}`;
}

function getWindDirection(deg) {
  const directions = [
    'Shimoliy', 'Shimoli-Sharqiy', 'Sharqiy', 'Janubi-Sharqiy',
    'Janubiy', 'Janubi-G‘arbiy', 'G‘arbiy', 'Shimoli-G‘arbiy'
  ];
  const index = Math.round(((deg % 360) / 45)) % 8;
  return directions[index];
}

function getUzbekDayName(dayIndex) {
  const days = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  return days[dayIndex];
}

function getUzbekMonthName(monthIndex) {
  const months = [
    'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
    'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'
  ];
  return months[monthIndex];
}

/**
 * Tanlangan shaharning mahalliy vaqtini UTC offset asosida hisoblaydi.
 * Qaytarilgan Date obyektida getUTC* metodlari shahar mahalliy vaqtini beradi.
 */
function getCityLocalDate() {
  const offsetSec = (state.weatherData && typeof state.weatherData.utc_offset_seconds === 'number')
    ? state.weatherData.utc_offset_seconds
    : -(new Date().getTimezoneOffset() * 60);
  return new Date(Date.now() + offsetSec * 1000);
}

function parseIsoParts(isoStr) {
  // Format: YYYY-MM-DDTHH:MM yoki YYYY-MM-DD
  const [datePart, timePart = '00:00'] = isoStr.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute] = timePart.split(':').map(Number);
  return { year, month, day, hour, minute };
}

function getHourStartIndex(hourly) {
  if (!hourly || !hourly.time || hourly.time.length === 0) return 0;

  if (state.weatherData && state.weatherData.current && state.weatherData.current.time) {
    const curPrefix = state.weatherData.current.time.slice(0, 13);
    const idx = hourly.time.findIndex(t => t.startsWith(curPrefix));
    if (idx !== -1) return idx;
  }

  const cityNow = getCityLocalDate();
  const y = cityNow.getUTCFullYear();
  const m = String(cityNow.getUTCMonth() + 1).padStart(2, '0');
  const d = String(cityNow.getUTCDate()).padStart(2, '0');
  const h = String(cityNow.getUTCHours()).padStart(2, '0');
  const prefix = `${y}-${m}-${d}T${h}`;
  const idx = hourly.time.findIndex(t => t.startsWith(prefix));
  return idx !== -1 ? idx : 0;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'error' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️';
  toast.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

// ==========================================
// 5. API SO'ROVLARI (OPEN-METEO WEATHER + AQI)
// ==========================================
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,dew_point_2m,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index,visibility,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max&timezone=auto`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Ob-havo serveridan xatolik qaytdi (HTTP ${response.status})`);
  }
  return await response.json();
}

async function fetchAirQuality(lat, lon) {
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,us_aqi,pm10,pm2_5,dust&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) return null;
  return await response.json();
}

async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=uz&format=json`;
  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return data.results || [];
  } catch (err) {
    console.error('Qidiruvda xatolik:', err);
    return [];
  }
}

async function reverseGeocode(lat, lon) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=18&addressdetails=1&accept-language=uz`
    );
    if (response.ok) {
      const data = await response.json();
      const addr = data.address || {};

      const city = addr.city || addr.town || addr.village || addr.county || 'Mening Joylashuvim';
      const detailParts = [
        addr.neighbourhood || addr.suburb || addr.quarter,
        addr.road,
        addr.state || addr.region
      ].filter(Boolean);

      const region = detailParts.length > 0 ? detailParts.join(', ') : 'Aniq manzil';
      const country = addr.country || 'O‘zbekiston';

      return { name: city, region, country };
    }
  } catch (e) {
    console.warn('Reverse geocoding xatoligi:', e);
  }
  return {
    name: 'Mening Joylashuvim',
    region: `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`,
    country: 'GPS koordinata'
  };
}

// ==========================================
// 6. ASOSIY INTERFEYSNI YANGILASH (RENDER)
// ==========================================
function updateWeatherTheme(weatherCode, isDay) {
  const body = document.body;
  const config = WMO_CODES[weatherCode] || { theme: 'clear' };

  body.classList.remove('theme-clear-day', 'theme-clear-night', 'theme-clouds', 'theme-rain', 'theme-snow', 'theme-thunder');

  if (config.theme === 'clear') {
    body.classList.add(isDay ? 'theme-clear-day' : 'theme-clear-night');
  } else {
    body.classList.add(`theme-${config.theme}`);
  }
}

function getAqiInfo(aqiVal) {
  if (aqiVal === null || aqiVal === undefined || isNaN(aqiVal)) {
    return { label: 'Ma‘lumot yo‘q', cls: 'fair', advice: 'Havo sifati tekshirilmoqda' };
  }
  if (aqiVal <= 20) return { label: 'A‘lo', cls: 'good', advice: 'Havo juda toza, sayr va sport uchun ideal' };
  if (aqiVal <= 40) return { label: 'Yaxshi', cls: 'good', advice: 'Havo toza va nafas olish uchun qulay' };
  if (aqiVal <= 60) return { label: 'O‘rtacha', cls: 'fair', advice: 'Sezgir insonlar uzoq jismoniy mashqdan tiyilgani ma‘qul' };
  if (aqiVal <= 80) return { label: 'Qoniqarsiz', cls: 'moderate', advice: 'Ochiq havodagi faollikni qisqartirish tavsiya etiladi' };
  return { label: 'Zararli', cls: 'poor', advice: 'Niqob taqish va derazalarni yopiq saqlash tavsiya etiladi' };
}

function renderUI() {
  const data = state.weatherData;
  if (!data || !data.current) return;

  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;
  const aqiCurrent = state.airQualityData ? state.airQualityData.current : null;
  const isDay = current.is_day === 1;
  state.isDay = isDay;

  const weatherInfo = WMO_CODES[current.weather_code] || {
    title: 'Noma‘lum holat',
    icon: 'clear'
  };

  // 1. Dinamik fon temasini o'rnatish
  updateWeatherTheme(current.weather_code, isDay);

  // 2. Shahar ma'lumotlari
  document.getElementById('cityName').textContent = state.currentCity.name;
  document.getElementById('cityRegion').textContent = `${state.currentCity.region}, ${state.currentCity.country}`;

  // Hero AQI pill
  const heroAqiPill = document.getElementById('heroAqiPill');
  if (heroAqiPill && aqiCurrent && aqiCurrent.european_aqi !== undefined) {
    const aqiInfo = getAqiInfo(aqiCurrent.european_aqi);
    heroAqiPill.textContent = `🫁 Havo sifati: ${aqiInfo.label} (AQI ${Math.round(aqiCurrent.european_aqi)})`;
    heroAqiPill.className = `aqi-hero-pill ${aqiInfo.cls}`;
    heroAqiPill.style.display = 'inline-flex';
  } else if (heroAqiPill) {
    heroAqiPill.style.display = 'none';
  }

  // 3. Jonli soat va sana (shaharning o'z vaqt mintaqasida)
  updateLiveDate();

  // 4. Asosiy Harorat va Katta karta
  document.getElementById('currentTemp').textContent = formatTemp(current.temperature_2m);
  document.getElementById('currentTempUnit').textContent = `°${state.unit.toUpperCase()}`;
  document.getElementById('weatherConditionTitle').textContent = weatherInfo.title;

  const artContainer = document.getElementById('weatherArtContainer');
  artContainer.innerHTML = getWeatherIconSvg(weatherInfo.icon, isDay);

  if (daily && daily.temperature_2m_max && daily.temperature_2m_max.length > 0) {
    document.getElementById('todayMaxTemp').textContent = `${formatTemp(daily.temperature_2m_max[0])}°`;
    document.getElementById('todayMinTemp').textContent = `${formatTemp(daily.temperature_2m_min[0])}°`;
  }
  document.getElementById('apparentTemp').textContent = `${formatTemp(current.apparent_temperature)}°`;

  // Hero pastki tezkor statistikalar
  const precipProb = (daily && daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : 0;
  document.getElementById('precipProbVal').textContent = `${precipProb || 0}%`;
  document.getElementById('heroWindVal').textContent = `${Math.round(current.wind_speed_10m)} km/s`;

  const todayUv = (daily && daily.uv_index_max) ? Math.round(daily.uv_index_max[0]) : 0;
  document.getElementById('heroUvVal').textContent = `${todayUv} (${getUvLabel(todayUv)})`;
  document.getElementById('heroHumidityVal').textContent = `${current.relative_humidity_2m}%`;

  // 5. AQLLI TAVSIYALAR (Comfort Index + Xulosa + Filtrlanadigan Kartalar)
  renderSmartAdvice(data, state.airQualityData);

  // 6. 24 SOATLIK PROGNOZ (Kartalar va Grafik)
  renderHourlyForecast(hourly);
  renderHourlyChart(hourly);

  // 7. Kengaytirilgan 8 ta ko'rsatkichlar
  renderDetailedMetrics(current, daily, hourly, aqiCurrent);

  // 8. 7 Kunlik Prognoz
  renderWeeklyForecast(daily, current.temperature_2m);

  // 9. Sevimli shahar tugmasi holati
  updateFavoriteButtonState();
}

// ==========================================
// 7. MUKAMMAL AQLLI TAVSIYALAR GENERATORI
// ==========================================
function calculateComfortScore(current, daily, aqiCurrent) {
  let score = 100;
  const temp = current.temperature_2m;
  const wind = current.wind_speed_10m;
  const humidity = current.relative_humidity_2m;
  const code = current.weather_code;
  const uv = (daily && daily.uv_index_max) ? daily.uv_index_max[0] : 0;
  const precipProb = (daily && daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : 0;

  // Harorat (18-24°C ideal)
  if (temp < 18) score -= Math.min(35, (18 - temp) * 1.4);
  else if (temp > 25) score -= Math.min(35, (temp - 25) * 1.8);

  // Shamol
  if (wind > 15) score -= Math.min(20, (wind - 15) * 0.7);

  // Namlik (35-65% ideal)
  if (humidity < 30) score -= Math.min(10, (30 - humidity) * 0.4);
  else if (humidity > 70) score -= Math.min(12, (humidity - 70) * 0.4);

  // Yog'in va noqulay hodisalar
  if ([95, 96, 99].includes(code)) score -= 28;
  else if ([65, 75, 82, 86].includes(code)) score -= 22;
  else if ([51, 53, 55, 61, 63, 71, 73, 80, 81, 85].includes(code)) score -= 14;
  else if (precipProb >= 50) score -= 8;

  // UV
  if (uv >= 8) score -= 8;

  // Havo sifati (AQI)
  if (aqiCurrent && aqiCurrent.european_aqi !== undefined) {
    const aqi = aqiCurrent.european_aqi;
    if (aqi > 60) score -= Math.min(22, (aqi - 60) * 0.4);
    else if (aqi > 40) score -= 6;
  }

  score = Math.max(10, Math.min(100, Math.round(score)));

  let label = 'A‘lo';
  let color = '#34d399';
  if (score < 45) {
    label = 'Noqulay';
    color = '#f43f5e';
  } else if (score < 65) {
    label = 'O‘rtacha';
    color = '#fbbf24';
  } else if (score < 82) {
    label = 'Qulay';
    color = '#38bdf8';
  }

  return { score, label, color };
}

function findBestTimeWindow(hourly, startIndex) {
  if (!hourly || !hourly.time) return null;

  let bestScore = -999;
  let bestIdx = -1;
  const limit = Math.min(startIndex + 20, hourly.time.length - 1);

  for (let i = startIndex; i < limit; i++) {
    const { hour } = parseIsoParts(hourly.time[i]);
    // Kunduzgi va erta kechki faol vaqtlarni ustuvor qilish (07:00 - 21:00)
    if (hour < 7 || hour > 21) continue;

    const t = hourly.temperature_2m[i];
    const p = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;
    const w = hourly.wind_speed_10m ? hourly.wind_speed_10m[i] : 10;
    const isDayHr = hourly.is_day ? hourly.is_day[i] === 1 : true;

    let s = 100 - Math.abs(21 - t) * 1.8 - p * 0.9 - Math.max(0, w - 12) * 0.8;
    if (isDayHr) s += 8;

    if (s > bestScore) {
      bestScore = s;
      bestIdx = i;
    }
  }

  if (bestIdx === -1) return null;
  const startHr = parseIsoParts(hourly.time[bestIdx]).hour;
  const endHr = (startHr + 2) % 24;
  return `${String(startHr).padStart(2, '0')}:00 – ${String(endHr).padStart(2, '0')}:00`;
}

function analyzeNextHours(hourly, startIndex, currentTemp) {
  const result = {
    rainHour: null,
    rainProbMax12h: 0,
    min12h: currentTemp,
    max12h: currentTemp,
    tempSwing: 0
  };
  if (!hourly || !hourly.time) return result;

  const end = Math.min(startIndex + 12, hourly.time.length);
  for (let i = startIndex; i < end; i++) {
    const t = hourly.temperature_2m[i];
    const p = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;
    const c = hourly.weather_code[i];

    if (t < result.min12h) result.min12h = t;
    if (t > result.max12h) result.max12h = t;
    if (p > result.rainProbMax12h) result.rainProbMax12h = p;

    const isPrecipCode = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 80, 81, 82, 85, 86, 95, 96, 99].includes(c);
    if (!result.rainHour && i > startIndex && (p >= 45 || isPrecipCode)) {
      const hr = parseIsoParts(hourly.time[i]).hour;
      result.rainHour = `${String(hr).padStart(2, '0')}:00`;
    }
  }
  result.tempSwing = result.max12h - result.min12h;
  return result;
}

function renderSmartAdvice(data, airData) {
  const grid = document.getElementById('smartAdviceGrid');
  if (!grid || !data || !data.current) return;

  const current = data.current;
  const daily = data.daily;
  const hourly = data.hourly;
  const aqiCurrent = airData ? airData.current : null;

  const temp = current.temperature_2m;
  const feelsLike = current.apparent_temperature;
  const humidity = current.relative_humidity_2m;
  const wind = current.wind_speed_10m;
  const gusts = current.wind_gusts_10m || wind;
  const code = current.weather_code;

  const precipProb = (daily && daily.precipitation_probability_max) ? daily.precipitation_probability_max[0] : 0;
  const todayMax = (daily && daily.temperature_2m_max) ? daily.temperature_2m_max[0] : temp;
  const todayMin = (daily && daily.temperature_2m_min) ? daily.temperature_2m_min[0] : temp;
  const uv = (daily && daily.uv_index_max) ? daily.uv_index_max[0] : 0;

  const startIndex = getHourStartIndex(hourly);
  const next12h = analyzeNextHours(hourly, startIndex, temp);
  const visMeters = (hourly && hourly.visibility && hourly.visibility[startIndex] !== undefined)
    ? hourly.visibility[startIndex]
    : 15000;
  const visKm = visMeters / 1000;

  // 1. Qulaylik Indeksi (Comfort Score)
  const comfort = calculateComfortScore(current, daily, aqiCurrent);
  const ringEl = document.getElementById('comfortRing');
  const scoreValEl = document.getElementById('comfortScoreVal');
  const statusTextEl = document.getElementById('comfortStatusText');
  if (ringEl && scoreValEl && statusTextEl) {
    ringEl.style.setProperty('--comfort-pct', comfort.score);
    ringEl.style.setProperty('--comfort-color', comfort.color);
    scoreValEl.textContent = comfort.score;
    statusTextEl.textContent = comfort.label;
    statusTextEl.style.color = comfort.color;
  }

  // 2. Eng qulay vaqt va kunlik aqlli xulosa
  const bestWindow = findBestTimeWindow(hourly, startIndex);
  const bestChip = document.getElementById('bestWindowChip');
  const bestTimeEl = document.getElementById('bestWindowTime');
  if (bestChip && bestTimeEl) {
    if (bestWindow) {
      bestTimeEl.textContent = bestWindow;
      bestChip.style.display = 'inline-flex';
    } else {
      bestChip.style.display = 'none';
    }
  }

  const summaryEl = document.getElementById('adviceSummaryText');
  if (summaryEl) {
    const cityName = state.currentCity.name;
    const wTitle = (WMO_CODES[code] || { title: 'O‘zgaruvchan havo' }).title.toLowerCase();
    let shiftNote = 'Keyingi 12 soatda havo keskin o‘zgarmaydi.';
    if (next12h.rainHour) {
      shiftNote = `Taxminan ${next12h.rainHour} atrofida yog‘ingarchilik ehtimoli ortadi — oldindan tayyorlaning.`;
    } else if (next12h.min12h <= temp - 5) {
      shiftNote = `Yaqin soatlarda havo ${formatTempWithUnit(next12h.min12h)} gacha salqinlashadi.`;
    } else if (next12h.max12h >= temp + 5) {
      shiftNote = `Kunning davomida harorat ${formatTempWithUnit(next12h.max12h)} gacha ko‘tarilishi kutilmoqda.`;
    }
    summaryEl.textContent = `Hozir ${cityName}da ${formatTempWithUnit(temp)}, ${wTitle}. ${shiftNote}`;
  }

  // 3. Kategoriyalashtirilgan Aqlli Tavsiyalar Ro'yxati
  const advices = [];

  // A) Kiyim-kechak tavsiyasi (Outfit Guide + tags)
  let outfitCard;
  if (temp <= 0) {
    outfitCard = {
      category: 'outfit',
      catLabel: 'Kiyim-kechak',
      status: 'alert',
      statusLabel: 'Sovuq',
      icon: '🧥',
      title: 'Qishki qalin kiyining',
      text: `Harorat ${formatTempWithUnit(temp)} (his etilishi ${formatTempWithUnit(feelsLike)}). Issiqlikni saqlash uchun ko‘p qavatli kiyim, shamoldan to‘suvchi kurtka va issiq poyabzal tanlang.`,
      tags: ['🧥 Qalin kurtka', '🧣 Sharf', '🧤 Qo‘lqop', '🥾 Issiq poyabzal']
    };
  } else if (temp <= 10) {
    outfitCard = {
      category: 'outfit',
      catLabel: 'Kiyim-kechak',
      status: 'info',
      statusLabel: 'Salqin',
      icon: '🧣',
      title: 'Kuzgi-qishki qatlamli kiyim',
      text: `Havo salqin (${formatTempWithUnit(temp)}). Sviter ustidan kurtka yoki palto kiyish maqsadga muvofiq, kechga borib harorat ${formatTempWithUnit(todayMin)} gacha tushadi.`,
      tags: ['🧥 Kurtka / Palto', '🧶 Sviter', '👟 Yopiq poyabzal']
    };
  } else if (temp <= 21) {
    outfitCard = {
      category: 'outfit',
      catLabel: 'Kiyim-kechak',
      status: 'good',
      statusLabel: 'Qulay',
      icon: '👕',
      title: 'Yengil va erkin kiyinish',
      text: `Yoqimli harorat (${formatTempWithUnit(temp)}). Yengil ko‘ylak yoki futbolka ustidan yupqa jaket yoki kardigan olib yurish yetarli.`,
      tags: ['👕 Yengil kiyim', '🧥 Yupqa jaket', '👟 Krossovka']
    };
  } else if (temp <= 31) {
    outfitCard = {
      category: 'outfit',
      catLabel: 'Kiyim-kechak',
      status: 'good',
      statusLabel: 'Iliq',
      icon: '🕶️',
      title: 'Ochiq rangli tabiiy kiyimlar',
      text: `Iliq ob-havo (${formatTempWithUnit(temp)}). Paxta yoki zig‘ir matoli yengil kiyimlar kiying, quyosh ko‘zoynagi olishni unutmang.`,
      tags: ['👕 Paxta mato', '🕶️ Ko‘zoynak', '💧 Suv idishi']
    };
  } else {
    outfitCard = {
      category: 'outfit',
      catLabel: 'Kiyim-kechak',
      status: 'warn',
      statusLabel: 'Issiq',
      icon: '🥵',
      title: 'Jazirama issiqdan saqlaning',
      text: `Harorat ${formatTempWithUnit(temp)} ga yetgan! Ochiq rangli keng kiyim va bosh kiyim kiying, 12:00–16:00 oralig‘ida soyada bo‘ling.`,
      tags: ['🧢 Kepka / Shlyapa', '👕 Ochiq rang', '🧴 SPF krem']
    };
  }
  advices.push(outfitCard);

  // B) Yog'ingarchilik va ob-havo himoyasi (Outfit / Outdoor)
  const isRainyCode = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
  const isSnowyCode = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);

  if (isSnowyCode) {
    advices.push({
      category: 'outfit',
      catLabel: 'Yog‘in & Himoya',
      status: 'warn',
      statusLabel: 'Qor',
      icon: '❄️',
      title: 'Qor va muzlama ehtiyotkorligi',
      text: 'Yog‘ayotgan qor va past harorat tufayli yo‘laklar sirpanchiq bo‘lishi mumkin. Suv o‘tkazmaydigan va tagligi tishli poyabzal kiying.',
      tags: ['❄️ Qor yog‘ishi', '🥾 Sirpanmas poyabzal']
    });
  } else if (isRainyCode || precipProb >= 50 || next12h.rainHour) {
    const rainNote = next12h.rainHour
      ? `Soat ${next12h.rainHour} atrofida yomg‘ir yog‘ishi kutilmoqda.`
      : `Bugungi yog‘in ehtimoli ${precipProb}% ni tashkil etmoqda.`;
    advices.push({
      category: 'outfit',
      catLabel: 'Yog‘in & Himoya',
      status: 'warn',
      statusLabel: 'Yomg‘ir',
      icon: '☔',
      title: 'Soyabon olishni unutmang',
      text: `${rainNote} Ko‘chaga chiqishda soyabon yoki suv o‘tkazmaydigan yomg‘irpo‘sh (plash) oling.`,
      tags: ['☔ Soyabon', `💧 Ehtimol: ${Math.max(precipProb, next12h.rainProbMax12h)}%`]
    });
  } else {
    advices.push({
      category: 'outdoor',
      catLabel: 'Sayr & Sport',
      status: 'good',
      statusLabel: 'Quruq',
      icon: '🚶',
      title: 'Sayr va yugurish uchun ajoyib kun',
      text: `Yog‘ingarchilik kutilmayapti (${precipProb}%). Ochiq havoda piyoda yurish, velosiped haydash yoki sport bilan shug‘ullanish uchun qulay sharoit.`,
      tags: bestWindow ? [`⏰ Eng zo‘r vaqt: ${bestWindow}`, '🏃 Sport qulay'] : ['🏃 Ochiq havo qulay']
    });
  }

  // C) Havo sifati va nafas olish (Health)
  if (aqiCurrent && aqiCurrent.european_aqi !== undefined) {
    const aqi = Math.round(aqiCurrent.european_aqi);
    const pm25 = aqiCurrent.pm2_5 !== undefined ? aqiCurrent.pm2_5.toFixed(1) : '--';
    const dust = aqiCurrent.dust !== undefined ? Math.round(aqiCurrent.dust) : 0;
    const aqiInfo = getAqiInfo(aqi);

    let healthStatus = 'good';
    if (aqi > 60) healthStatus = 'alert';
    else if (aqi > 40) healthStatus = 'warn';

    advices.push({
      category: 'health',
      catLabel: 'Salomatlik & Havo',
      status: healthStatus,
      statusLabel: `AQI ${aqi} • ${aqiInfo.label}`,
      icon: '🫁',
      title: aqi <= 40 ? 'Havo toza — xonalarni shamollating' : 'Havo sifatiga e‘tibor bering',
      text: `${aqiInfo.advice}. Hozirda mayda zarralar (PM2.5) darajasi ${pm25} µg/m³${dust > 25 ? `, chang konsentratsiyasi ${dust} µg/m³` : ''}.`,
      tags: [`PM2.5: ${pm25}`, dust > 15 ? `🌪️ Chang: ${dust}` : '🪟 Shamollatish mumkin']
    });
  }

  // D) Namlik, UV va teri salomatligi (Health)
  if (uv >= 6) {
    advices.push({
      category: 'health',
      catLabel: 'Salomatlik & UV',
      status: 'warn',
      statusLabel: `UV ${Math.round(uv)}`,
      icon: '🧴',
      title: 'Quyosh nurlaridan himoyalaning',
      text: `UV indeksi yuqori (${Math.round(uv)}). SPF 30+ quyoshdan saqlovchi krem surting va 11:00–16:00 oralig‘ida to‘g‘ridan-to‘g‘ri quyoshda uzoq qolmang.`,
      tags: ['🧴 SPF 30+', '🕶️ UV ko‘zoynak']
    });
  } else if (humidity < 35) {
    advices.push({
      category: 'health',
      catLabel: 'Salomatlik & Namlik',
      status: 'info',
      statusLabel: `Namlik ${humidity}%`,
      icon: '💧',
      title: 'Havo quruq — suv balansingizni saqlang',
      text: `Namlik past (${humidity}%). Kun davomida yetarlicha suv iching, xonada havo namlagich ishlatish va terini namlash foydali.`,
      tags: ['💧 Ko‘proq suv', '🏠 Havo namlagich']
    });
  } else if (humidity > 80) {
    advices.push({
      category: 'health',
      catLabel: 'Salomatlik & Namlik',
      status: 'info',
      statusLabel: `Namlik ${humidity}%`,
      icon: '🌫️',
      title: 'Yuqori namlik sharoiti',
      text: `Havo namligi ${humidity}%. Bu haroratni haqiqiy ko‘rsatkichdan bir oz og‘irroq yoki salqinroq his qildirishi mumkin.`,
      tags: [`💦 Namlik: ${humidity}%`]
    });
  } else {
    advices.push({
      category: 'health',
      catLabel: 'Salomatlik & Namlik',
      status: 'good',
      statusLabel: `Namlik ${humidity}%`,
      icon: '🌿',
      title: 'Nafas olish va namlik me‘yorida',
      text: `Havo namligi (${humidity}%) va UV darajasi (${Math.round(uv)}) organizm uchun eng qulay oraliqda turibdi.`,
      tags: [`💦 Namlik: ${humidity}%`, `☀️ UV: ${Math.round(uv)}`]
    });
  }

  // E) Yo'l harakati va avtomobil haydash (Travel)
  const isFog = [45, 48].includes(code) || visKm < 4;
  const isIcyRoad = temp <= 2 && (isRainyCode || isSnowyCode || humidity >= 85);

  if (isIcyRoad) {
    advices.push({
      category: 'travel',
      catLabel: 'Yo‘l & Safar',
      status: 'alert',
      statusLabel: 'Yaxmalak xavfi',
      icon: '🧊',
      title: 'Yo‘llarda muzlama bo‘lishi mumkin',
      text: `Harorat ${formatTempWithUnit(temp)} va namlik yuqori (${humidity}%). Avtomobil boshqarishda tezlikni pasaytiring va oraliq masofani kengroq saqlang.`,
      tags: ['🚗 Sekin harakat', '⚠️ Sirpanchiq yo‘l']
    });
  } else if (isFog) {
    advices.push({
      category: 'travel',
      catLabel: 'Yo‘l & Safar',
      status: 'warn',
      statusLabel: `Ko‘rish ${visKm.toFixed(1)} km`,
      icon: '🌫️',
      title: 'Tuman sababli ko‘rish masofasi cheklangan',
      text: `Ko‘rish masofasi taxminan ${visKm.toFixed(1)} km. Tumanga qarshi chiroqlarni yoqing va ehtiyotkorlik bilan harakatlaning.`,
      tags: ['💡 Tumanga qarshi chiroq', `👁️ ${visKm.toFixed(1)} km`]
    });
  } else if (gusts >= 35 || wind >= 25) {
    advices.push({
      category: 'travel',
      catLabel: 'Yo‘l & Safar',
      status: 'warn',
      statusLabel: `Shamol ${Math.round(wind)} km/s`,
      icon: '💨',
      title: 'Kuchli shamol va yon shabada',
      text: `Shamol tezligi ${Math.round(wind)} km/s (kuchayishi ${Math.round(gusts)} km/s gacha). Avtomobilni daraxtlar va yengil konstruksiyalar ostiga qo‘ymang.`,
      tags: [`💨 Shamol: ${Math.round(wind)} km/s`, `🌪️ Shiddat: ${Math.round(gusts)} km/s`]
    });
  } else {
    advices.push({
      category: 'travel',
      catLabel: 'Yo‘l & Safar',
      status: 'good',
      statusLabel: 'Safar qulay',
      icon: '🚗',
      title: 'Yo‘llarda ko‘rinish va harakat a‘lo',
      text: `Ko‘rish masofasi ${visKm >= 10 ? '10+ km' : visKm.toFixed(1) + ' km'}, shamol mo‘tadil (${Math.round(wind)} km/soat). Shaharlararo safarlar uchun sharoit juda qulay.`,
      tags: ['🛣️ Yo‘l ochiq', `💨 ${Math.round(wind)} km/s`]
    });
  }

  // F) Uy va bog'dorchilik / Sport (Travel & Outdoor)
  if (todayMin <= 0) {
    advices.push({
      category: 'travel',
      catLabel: 'Uy & Bog‘',
      status: 'info',
      statusLabel: `Tun: ${formatTempWithUnit(todayMin)}`,
      icon: '🏡',
      title: 'Tungi sovuqqa tayyorgarlik',
      text: `Tunda harorat ${formatTempWithUnit(todayMin)} gacha tushadi. Issiqlik tizimini tekshiring, nozik o‘simliklar va tashqi suv jo‘mraklarini sovuqdan himoyalang.`,
      tags: ['🔥 Isitish nazorati', '🌱 O‘simlik himoyasi']
    });
  } else if (todayMax >= 24 && todayMin <= 18) {
    advices.push({
      category: 'outdoor',
      catLabel: 'Sayr & Sport',
      status: 'info',
      statusLabel: 'Kun/Tun farqi',
      icon: '🌆',
      title: 'Kechki salqinlikdan foydalaning',
      text: `Kunduzi ${formatTempWithUnit(todayMax)}, tunda esa ${formatTempWithUnit(todayMin)} bo‘ladi. Kechki sayrga chiqqanda ustingizga yengil ustki kiyim olib oling.`,
      tags: [`📈 Maks: ${formatTempWithUnit(todayMax)}`, `📉 Min: ${formatTempWithUnit(todayMin)}`]
    });
  }

  // Filtrni qo'llash
  const filteredAdvices = state.adviceFilter === 'all'
    ? advices
    : advices.filter(item => item.category === state.adviceFilter);

  if (filteredAdvices.length === 0) {
    grid.innerHTML = `<div class="advice-card status-info" style="grid-column: 1 / -1;"><div class="advice-content"><h4>Bu toifada alohida ogohlantirish yo‘q</h4><p>Barcha asosiy tavsiyalarni ko‘rish uchun "Barchasi" bo‘limini tanlang.</p></div></div>`;
    return;
  }

  grid.innerHTML = filteredAdvices.map(item => `
    <article class="advice-card status-${item.status}">
      <div>
        <div class="advice-card-top">
          <div class="advice-icon-wrap">${item.icon}</div>
          <div class="advice-badges">
            <span class="advice-cat-tag">${item.catLabel}</span>
            <span class="advice-status-pill">${item.statusLabel}</span>
          </div>
        </div>
        <div class="advice-content" style="margin-top: 12px;">
          <h4>${item.title}</h4>
          <p>${item.text}</p>
        </div>
      </div>
      ${item.tags && item.tags.length ? `
        <div class="advice-tags-row">
          ${item.tags.map(t => `<span class="advice-mini-tag">${t}</span>`).join('')}
        </div>
      ` : ''}
    </article>
  `).join('');
}

function initAdviceFilters() {
  const bar = document.getElementById('adviceFilterBar');
  if (!bar) return;

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('.advice-filter-btn');
    if (!btn) return;

    const category = btn.getAttribute('data-category');
    if (!category || category === state.adviceFilter) return;

    state.adviceFilter = category;
    bar.querySelectorAll('.advice-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (state.weatherData) {
      renderSmartAdvice(state.weatherData, state.airQualityData);
    }
  });
}

// ==========================================
// 8. 24 SOATLIK PROGNOZ (KARTALAR + SVG GRAFIK)
// ==========================================
function renderHourlyForecast(hourly) {
  const container = document.getElementById('hourlyCardsWrapper');
  if (!container) return;
  container.innerHTML = '';

  if (!hourly || !hourly.time) return;

  const startIndex = getHourStartIndex(hourly);
  const hoursToShow = 24;

  for (let i = startIndex; i < startIndex + hoursToShow && i < hourly.time.length; i++) {
    const timeStr = hourly.time[i];
    const { hour: hourNum } = parseIsoParts(timeStr);
    const formattedHour = `${hourNum < 10 ? '0' : ''}${hourNum}:00`;

    const isCurrentHour = (i === startIndex);
    const temp = formatTemp(hourly.temperature_2m[i]);
    const code = hourly.weather_code[i];
    const isHourDay = hourly.is_day[i] === 1;
    const precip = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;

    const wInfo = WMO_CODES[code] || { icon: 'clear', title: 'Ochiq' };

    const card = document.createElement('div');
    card.className = `hour-card ${isCurrentHour ? 'active-hour' : ''}`;
    card.innerHTML = `
      <span class="hour-time">${formattedHour}</span>
      ${isCurrentHour ? '<span class="hour-badge-now">Hozir</span>' : ''}
      <div class="hour-icon-box" title="${wInfo.title}">
        ${getWeatherIconSvg(wInfo.icon, isHourDay)}
      </div>
      <span class="hour-temp">${temp}°</span>
      <div class="hour-precip" title="Yog'in ehtimoli">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
        </svg>
        <span>${precip || 0}%</span>
      </div>
    `;

    container.appendChild(card);
  }
}

function renderHourlyChart(hourly) {
  const wrapper = document.getElementById('hourlyChartWrapper');
  if (!wrapper || !hourly || !hourly.time) return;

  const startIndex = getHourStartIndex(hourly);
  const points = [];
  for (let i = startIndex; i < startIndex + 24 && i < hourly.time.length; i++) {
    const { hour } = parseIsoParts(hourly.time[i]);
    points.push({
      label: `${String(hour).padStart(2, '0')}:00`,
      tempC: hourly.temperature_2m[i],
      tempDisplay: formatTemp(hourly.temperature_2m[i]),
      precip: hourly.precipitation_probability ? (hourly.precipitation_probability[i] || 0) : 0
    });
  }

  if (points.length < 2) return;

  const width = 960;
  const height = 210;
  const padX = 28;
  const padTop = 36;
  const padBottom = 42;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const temps = points.map(p => p.tempDisplay);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const rangeT = Math.max(2, maxT - minT);

  const coords = points.map((p, idx) => {
    const x = padX + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - ((p.tempDisplay - minT) / rangeT) * (plotH * 0.82);
    return { x, y, ...p };
  });

  // Smooth cubic bezier path
  let linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const baseLineY = height - padBottom;
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseLineY} L ${coords[0].x.toFixed(1)} ${baseLineY} Z`;

  const precipBarsSvg = coords.map(c => {
    const barH = Math.max(2, (c.precip / 100) * 34);
    const barY = baseLineY - barH;
    return `<rect x="${(c.x - 5).toFixed(1)}" y="${barY.toFixed(1)}" width="10" height="${barH.toFixed(1)}" rx="3" fill="rgba(56, 189, 248, 0.35)"/>`;
  }).join('');

  const pointsSvg = coords.map((c, idx) => {
    const showLabel = idx % 2 === 0 || idx === 0;
    return `
      <g>
        <circle class="chart-point-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${idx === 0 ? 5 : 3.5}" fill="${idx === 0 ? '#38bdf8' : '#fbbf24'}" stroke="#0f172a" stroke-width="1.5">
          <title>${c.label} — ${c.tempDisplay}°${state.unit.toUpperCase()} (Yog‘in: ${c.precip}%)</title>
        </circle>
        ${showLabel ? `<text x="${c.x.toFixed(1)}" y="${(c.y - 11).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="700" font-family="Outfit, sans-serif">${c.tempDisplay}°</text>` : ''}
        ${showLabel ? `<text x="${c.x.toFixed(1)}" y="${(height - 14).toFixed(1)}" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="11" font-family="Plus Jakarta Sans, sans-serif">${idx === 0 ? 'Hozir' : c.label}</text>` : ''}
      </g>
    `;
  }).join('');

  wrapper.innerHTML = `
    <div class="hourly-chart-inner">
      <svg class="hourly-svg-chart" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${baseLineY}" x2="${width - padX}" y2="${baseLineY}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        ${precipBarsSvg}
        <path d="${areaPath}" fill="url(#tempAreaGrad)"/>
        <path d="${linePath}" fill="none" stroke="#fbbf24" stroke-width="2.8" stroke-linecap="round"/>
        ${pointsSvg}
      </svg>
      <div class="chart-legend-row">
        <span class="chart-legend-item"><span class="legend-dot-temp"></span> Harorat (°${state.unit.toUpperCase()})</span>
        <span class="chart-legend-item"><span class="legend-dot-precip"></span> Yog‘in ehtimoli (%)</span>
      </div>
    </div>
  `;
}

function initHourlyViewToggle() {
  const toggle = document.getElementById('hourlyViewToggle');
  const cardsWrapper = document.getElementById('hourlyCardsWrapper');
  const chartWrapper = document.getElementById('hourlyChartWrapper');
  const navBtns = document.getElementById('hourlyNavBtns');
  if (!toggle || !cardsWrapper || !chartWrapper) return;

  toggle.addEventListener('click', (e) => {
    const btn = e.target.closest('.view-mode-btn');
    if (!btn) return;
    const view = btn.getAttribute('data-view');
    if (view === state.hourlyView) return;

    state.hourlyView = view;
    toggle.querySelectorAll('.view-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (view === 'chart') {
      cardsWrapper.style.display = 'none';
      chartWrapper.style.display = 'block';
      if (navBtns) navBtns.style.visibility = 'hidden';
    } else {
      cardsWrapper.style.display = 'flex';
      chartWrapper.style.display = 'none';
      if (navBtns) navBtns.style.visibility = 'visible';
    }
  });
}

// ==========================================
// 9. KENGAYTIRILGAN 8 TA METRIK KARTALAR
// ==========================================
function renderDetailedMetrics(current, daily, hourly, aqiCurrent) {
  // 1. Shamol
  const speed = Math.round(current.wind_speed_10m);
  const gusts = current.wind_gusts_10m ? Math.round(current.wind_gusts_10m) : speed;
  const deg = current.wind_direction_10m || 0;
  document.getElementById('windSpeedVal').textContent = speed;
  document.getElementById('compassPointer').style.transform = `rotate(${deg}deg)`;
  document.getElementById('windDirectionLabel').textContent = getWindDirection(deg);
  document.getElementById('windDirectionDeg').textContent = `(${deg}°)`;

  let windText = 'Yengil shabada';
  if (speed > 30) windText = `Kuchli shamol (shiddat: ${gusts} km/s)`;
  else if (speed > 15) windText = `O‘rtacha shamol (shiddat: ${gusts} km/s)`;
  else if (speed > 5) windText = `Mayin shabada (shiddat: ${gusts} km/s)`;
  else windText = 'Deyarli shamolsiz sokin havo';
  document.getElementById('windComfortText').textContent = windText;

  // 2. Namlik va Shudring nuqtasi
  const hum = current.relative_humidity_2m;
  const dewPoint = current.dew_point_2m;
  document.getElementById('humidityVal').textContent = hum;
  document.getElementById('humidityBar').style.width = `${hum}%`;

  let humDesc = 'Me‘yorda';
  if (hum < 30) humDesc = 'Quruq havo';
  else if (hum > 75) humDesc = 'Yuqori namlik';
  const dewStr = (dewPoint !== undefined && dewPoint !== null) ? ` • Shudring: ${formatTemp(dewPoint)}°` : '';
  document.getElementById('humidityStatusText').textContent = `${humDesc}${dewStr}`;

  // 3. UV Indeks
  const uv = daily && daily.uv_index_max ? Math.round(daily.uv_index_max[0]) : 0;
  document.getElementById('uvIndexVal').textContent = uv;
  const uvLabel = getUvLabel(uv);
  const uvBadge = document.getElementById('uvIndexBadge');
  uvBadge.textContent = uvLabel;
  uvBadge.className = uv <= 2 ? 'badge-good' : uv <= 5 ? 'badge-moderate' : uv <= 7 ? 'badge-high' : 'badge-danger';

  const uvPercent = Math.min((uv / 11) * 100, 100);
  document.getElementById('uvGaugeIndicator').style.left = `${uvPercent}%`;

  let uvAdvice = 'Quyoshdan himoyalanish shart emas';
  if (uv >= 8) uvAdvice = 'Kunning o‘rtasida soyada qoling!';
  else if (uv >= 6) uvAdvice = 'Quyosh ko‘zoynagi va krem tavsiya etiladi';
  else if (uv >= 3) uvAdvice = 'Biroz quyosh faolligi bor';
  document.getElementById('uvAdviceText').textContent = uvAdvice;

  // 4. His etilishi
  document.getElementById('feelsLikeDetail').textContent = formatTemp(current.apparent_temperature);
  document.querySelector('.unit-symbol').textContent = `°${state.unit.toUpperCase()}`;
  const diff = current.apparent_temperature - current.temperature_2m;
  let feelsDesc = 'Haqiqiy harorat bilan bir xil seziladi';
  if (diff < -2) feelsDesc = 'Shamol sababli sovuqroq sezilmoqda';
  else if (diff > 2) feelsDesc = 'Namlik sababli iliqroq sezilmoqda';
  document.getElementById('feelsLikeDesc').textContent = feelsDesc;

  // 5. Bosim (Dengiz sathiga keltirilgan aniq pressure_msl)
  const pressure = Math.round(current.pressure_msl || current.surface_pressure);
  document.getElementById('pressureVal').textContent = pressure;
  const mmRtSt = Math.round(pressure * 0.750062);
  document.getElementById('pressureMmVal').textContent = `≈ ${mmRtSt} mm simob ustuni`;
  let pressStatus = 'Normal atmosfera bosimi';
  if (pressure < 1005) pressStatus = 'Past bosim (yog‘ingarchilik ehtimoli)';
  else if (pressure > 1022) pressStatus = 'Yuqori antitsiklonik bosim (ochiq havo)';
  document.getElementById('pressureStatus').textContent = pressStatus;

  // 6. Quyosh Harakati + Jonli Orb Pozitsiyasi
  if (daily && daily.sunrise && daily.sunset) {
    const srParts = parseIsoParts(daily.sunrise[0]);
    const ssParts = parseIsoParts(daily.sunset[0]);

    const srTotalMin = srParts.hour * 60 + srParts.minute;
    const ssTotalMin = ssParts.hour * 60 + ssParts.minute;

    document.getElementById('sunriseTime').textContent = `${String(srParts.hour).padStart(2, '0')}:${String(srParts.minute).padStart(2, '0')}`;
    document.getElementById('sunsetTime').textContent = `${String(ssParts.hour).padStart(2, '0')}:${String(ssParts.minute).padStart(2, '0')}`;

    const diffMinsTotal = Math.max(0, ssTotalMin - srTotalMin);
    const diffHours = Math.floor(diffMinsTotal / 60);
    const diffMins = diffMinsTotal % 60;
    document.getElementById('dayLengthText').textContent = `Kun uzunligi: ${diffHours} soat ${diffMins} daqiqa`;

    // Quyosh/oy orbini yoy bo'ylab joylashtirish
    const sunOrb = document.getElementById('sunOrb');
    if (sunOrb && diffMinsTotal > 0) {
      const cityNow = getCityLocalDate();
      const nowMin = cityNow.getUTCHours() * 60 + cityNow.getUTCMinutes();
      const progress = (nowMin - srTotalMin) / diffMinsTotal;

      if (progress >= 0 && progress <= 1) {
        const angle = Math.PI * (1 - progress); // PI (chap) -> 0 (o'ng)
        const xPct = 50 + Math.cos(angle) * 44;
        const yPx = 4 + Math.sin(angle) * 38;
        sunOrb.textContent = '☀️';
        sunOrb.style.left = `${xPct}%`;
        sunOrb.style.bottom = `${yPx}px`;
      } else {
        sunOrb.textContent = '🌙';
        sunOrb.style.left = progress < 0 ? '8%' : '92%';
        sunOrb.style.bottom = '4px';
      }
    }
  }

  // 7. Havo Sifati (AQI)
  const aqiValEl = document.getElementById('aqiVal');
  const aqiBadgeEl = document.getElementById('aqiBadge');
  const aqiGaugeEl = document.getElementById('aqiGaugeIndicator');
  const aqiDetailEl = document.getElementById('aqiDetailText');
  if (aqiValEl && aqiBadgeEl && aqiGaugeEl && aqiDetailEl) {
    if (aqiCurrent && aqiCurrent.european_aqi !== undefined) {
      const aqi = Math.round(aqiCurrent.european_aqi);
      const aqiInfo = getAqiInfo(aqi);
      aqiValEl.textContent = aqi;
      aqiBadgeEl.textContent = aqiInfo.label;
      aqiBadgeEl.className = aqi <= 40 ? 'badge-good' : aqi <= 60 ? 'badge-moderate' : aqi <= 80 ? 'badge-high' : 'badge-danger';
      aqiGaugeEl.style.left = `${Math.min((aqi / 100) * 100, 100)}%`;

      const pm25 = aqiCurrent.pm2_5 !== undefined ? aqiCurrent.pm2_5.toFixed(1) : '--';
      const pm10 = aqiCurrent.pm10 !== undefined ? aqiCurrent.pm10.toFixed(1) : '--';
      aqiDetailEl.textContent = `PM2.5: ${pm25} • PM10: ${pm10} µg/m³`;
    } else {
      aqiValEl.textContent = '--';
      aqiBadgeEl.textContent = 'Mavjud emas';
      aqiDetailEl.textContent = 'Havo sifati ma‘lumoti olinmadi';
    }
  }

  // 8. Ko'rish masofasi & Bulutlilik
  const visEl = document.getElementById('visibilityVal');
  const cloudEl = document.getElementById('cloudCoverText');
  const visStatusEl = document.getElementById('visibilityStatusText');
  if (visEl && cloudEl && visStatusEl) {
    const startIndex = getHourStartIndex(hourly);
    const visMeters = (hourly && hourly.visibility && hourly.visibility[startIndex] !== undefined)
      ? hourly.visibility[startIndex]
      : 15000;
    const visKm = visMeters / 1000;
    const cloud = current.cloud_cover !== undefined ? Math.round(current.cloud_cover) : 0;

    visEl.textContent = visKm >= 10 ? Math.round(visKm) : visKm.toFixed(1);
    cloudEl.textContent = `Bulutlilik darajasi: ${cloud}%`;

    let visNote = 'Yo‘llarda ko‘rinish juda yaxshi';
    if (visKm < 2) visNote = 'Quyuq tuman — ko‘rish past!';
    else if (visKm < 6) visNote = 'Ko‘rish masofasi biroz cheklangan';
    visStatusEl.textContent = visNote;
  }
}

function getUvLabel(uv) {
  if (uv <= 2) return 'Past';
  if (uv <= 5) return 'O‘rtacha';
  if (uv <= 7) return 'Yuqori';
  if (uv <= 10) return 'Juda yuqori';
  return 'Ekstremal';
}

// ==========================================
// 10. 7 KUNLIK PROGNOZ (PROPORSIONAL SHKALA + KENGAYTIRISH)
// ==========================================
function renderWeeklyForecast(daily, currentTempC) {
  const container = document.getElementById('weeklyList');
  if (!container) return;
  container.innerHTML = '';

  if (!daily || !daily.time) return;

  const count = Math.min(daily.time.length, 7);
  const weekMin = Math.min(...daily.temperature_2m_min.slice(0, count));
  const weekMax = Math.max(...daily.temperature_2m_max.slice(0, count));
  const weekSpan = Math.max(1, weekMax - weekMin);

  for (let i = 0; i < count; i++) {
    const parts = parseIsoParts(daily.time[i]);
    const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
    const isToday = (i === 0);
    const dayName = isToday ? 'Bugun' : getUzbekDayName(date.getUTCDay());
    const dateStr = `${parts.day}-${getUzbekMonthName(parts.month - 1)}`;

    const code = daily.weather_code[i];
    const wInfo = WMO_CODES[code] || { icon: 'clear', title: 'Ochiq' };
    const rawMin = daily.temperature_2m_min[i];
    const rawMax = daily.temperature_2m_max[i];
    const maxTemp = formatTemp(rawMax);
    const minTemp = formatTemp(rawMin);
    const precip = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0;
    const precipSum = daily.precipitation_sum ? daily.precipitation_sum[i] : 0;
    const uvMax = daily.uv_index_max ? Math.round(daily.uv_index_max[i]) : 0;
    const windMax = daily.wind_speed_10m_max ? Math.round(daily.wind_speed_10m_max[i]) : 0;

    const sr = daily.sunrise && daily.sunrise[i] ? daily.sunrise[i].slice(11, 16) : '--:--';
    const ss = daily.sunset && daily.sunset[i] ? daily.sunset[i].slice(11, 16) : '--:--';

    const leftPct = ((rawMin - weekMin) / weekSpan) * 100;
    const widthPct = Math.max(8, ((rawMax - rawMin) / weekSpan) * 100);
    const todayDotPct = isToday
      ? Math.max(0, Math.min(100, ((currentTempC - weekMin) / weekSpan) * 100))
      : null;

    const wrap = document.createElement('div');
    wrap.className = 'weekly-item-wrap';
    wrap.innerHTML = `
      <div class="weekly-item">
        <div class="weekly-day-col">
          <span class="weekly-day-name">${dayName}</span>
          <span class="weekly-date-str">${dateStr}</span>
        </div>
        <div class="weekly-icon-col" title="${wInfo.title}">
          ${getWeatherIconSvg(wInfo.icon, true)}
        </div>
        <div class="weekly-condition-col">
          <span>${wInfo.title}</span>
          ${precip > 15 ? `<small style="color: #38bdf8; margin-left: 6px;">💧 ${precip}%</small>` : ''}
        </div>
        <div class="weekly-temp-col">
          <span class="weekly-min-temp">${minTemp}°</span>
          <div class="weekly-bar-wrapper">
            <div class="weekly-bar-fill" style="left: ${leftPct.toFixed(1)}%; width: ${widthPct.toFixed(1)}%;"></div>
            ${todayDotPct !== null ? `<div class="weekly-today-dot" style="left: ${todayDotPct.toFixed(1)}%;" title="Hozirgi harorat"></div>` : ''}
          </div>
          <span class="weekly-max-temp">${maxTemp}°</span>
        </div>
      </div>
      <div class="weekly-details-panel">
        <div class="weekly-detail-pill">
          <span>💧 Yog‘ingarchilik</span>
          <b>${precip || 0}% (${precipSum || 0} mm)</b>
        </div>
        <div class="weekly-detail-pill">
          <span>💨 Maks. shamol</span>
          <b>${windMax} km/soat</b>
        </div>
        <div class="weekly-detail-pill">
          <span>☀️ UV Indeksi</span>
          <b>${uvMax} (${getUvLabel(uvMax)})</b>
        </div>
        <div class="weekly-detail-pill">
          <span>🌅 Quyosh</span>
          <b>${sr} – ${ss}</b>
        </div>
      </div>
    `;

    wrap.querySelector('.weekly-item').addEventListener('click', () => {
      wrap.classList.toggle('expanded');
    });

    container.appendChild(wrap);
  }
}

// ==========================================
// 11. JONLI SOAT VA SANA (SHAHAR VAQTI BO'YICHA)
// ==========================================
function updateLiveDate() {
  const cityNow = getCityLocalDate();
  const dateStr = `Bugun, ${cityNow.getUTCDate()}-${getUzbekMonthName(cityNow.getUTCMonth())}`;
  const hours = cityNow.getUTCHours().toString().padStart(2, '0');
  const minutes = cityNow.getUTCMinutes().toString().padStart(2, '0');
  const clockStr = `${hours}:${minutes}`;

  const dateEl = document.getElementById('currentDateStr');
  const clockEl = document.getElementById('liveClockStr');
  if (dateEl) dateEl.textContent = dateStr;
  if (clockEl) clockEl.textContent = clockStr;

  const updatedEl = document.getElementById('lastUpdatedStr');
  if (updatedEl && state.lastUpdatedAt) {
    const uH = state.lastUpdatedAt.getHours().toString().padStart(2, '0');
    const uM = state.lastUpdatedAt.getMinutes().toString().padStart(2, '0');
    updatedEl.textContent = `Yangilandi: ${uH}:${uM}`;
  }
}

function startLiveClock() {
  if (state.liveClockInterval) clearInterval(state.liveClockInterval);
  state.liveClockInterval = setInterval(updateLiveDate, 1000);
}

// ==========================================
// 12. SHAHARNI YUKLASH TIZIMI
// ==========================================
async function loadCityWeather(cityObj, sourceLabel = 'Tanlangan shahar', showSuccessToast = false) {
  showLoader(true);
  hideError();
  const refreshBtn = document.getElementById('refreshWeatherBtn');
  if (refreshBtn) refreshBtn.classList.add('spinning');

  try {
    const [weatherRes, aqiRes] = await Promise.allSettled([
      fetchWeather(cityObj.latitude, cityObj.longitude),
      fetchAirQuality(cityObj.latitude, cityObj.longitude)
    ]);

    if (weatherRes.status !== 'fulfilled') {
      throw weatherRes.reason;
    }

    state.weatherData = weatherRes.value;
    state.airQualityData = (aqiRes.status === 'fulfilled') ? aqiRes.value : null;
    state.currentCity = { ...cityObj };
    state.lastUpdatedAt = new Date();

    try {
      localStorage.setItem('obhavo_last_city', JSON.stringify(state.currentCity));
    } catch (e) { /* ignore storage quota errors */ }

    document.getElementById('locationSourceText').textContent = sourceLabel;
    renderUI();
    updateQuickChipsActiveState(cityObj.name);

    if (showSuccessToast) {
      showToast(`${cityObj.name} ob-havosi yangilandi`, 'success');
    }
  } catch (err) {
    console.error('Ob-havoni yuklashda xatolik:', err);
    showError('Ob-havo ma‘lumotlarini olib bo‘lmadi', 'Internet aloqasini tekshiring yoki boshqa shaharni tanlab ko‘ring.');
  } finally {
    showLoader(false);
    if (refreshBtn) refreshBtn.classList.remove('spinning');
  }
}

function showLoader(isLoading) {
  const loader = document.getElementById('loaderState');
  const dashboard = document.getElementById('dashboard');
  if (loader && dashboard) {
    loader.style.display = isLoading ? 'flex' : 'none';
    dashboard.style.opacity = isLoading ? '0.45' : '1';
  }
}

function showError(title, message) {
  const banner = document.getElementById('errorBanner');
  if (banner) {
    document.getElementById('errorTitle').textContent = title;
    document.getElementById('errorMessage').textContent = message;
    banner.style.display = 'flex';
  }
}

function hideError() {
  const banner = document.getElementById('errorBanner');
  if (banner) banner.style.display = 'none';
}

// ==========================================
// 13. GEOLOKATSIYA (MENING JOYLASHUVIM)
// ==========================================
async function detectUserLocation() {
  const geoBtn = document.getElementById('geoBtn');
  if (!navigator.geolocation) {
    showToast('Kechirasiz, brauzeringiz geolokatsiyani qo‘llab-quvvatlamaydi.', 'error');
    return;
  }

  geoBtn.classList.add('loading');
  const originalText = geoBtn.querySelector('.geo-btn-text').textContent;
  geoBtn.querySelector('.geo-btn-text').textContent = 'Aniqlanmoqda...';

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      try {
        const place = await reverseGeocode(lat, lon);
        await loadCityWeather({
          name: place.name,
          region: place.region,
          country: place.country,
          latitude: lat,
          longitude: lon
        }, '📍 Sizning joylashuvingiz', true);
      } catch (e) {
        await loadCityWeather({
          name: 'Mening Joylashuvim',
          region: 'Aniq koordinata',
          country: 'O‘zbekiston',
          latitude: lat,
          longitude: lon
        }, '📍 Sizning joylashuvingiz', true);
      } finally {
        geoBtn.classList.remove('loading');
        geoBtn.querySelector('.geo-btn-text').textContent = originalText;
      }
    },
    (err) => {
      geoBtn.classList.remove('loading');
      geoBtn.querySelector('.geo-btn-text').textContent = originalText;

      let msg = 'Joylashuvni aniqlab bo‘lmadi.';
      if (err.code === 1) {
        msg = 'Joylashuvga ruxsat berilmadi. Brauzer sozlamalaridan ruxsat bering.';
      } else if (err.code === 2) {
        msg = 'Joylashuv tarmog‘i mavjud emas.';
      }
      showToast(msg, 'error');
    },
    { timeout: 10000, enableHighAccuracy: true }
  );
}

// ==========================================
// 14. QIDIRUV VA AUTOCOMPLETE (+ KLAVIATURA)
// ==========================================
function initSearch() {
  const input = document.getElementById('searchInput');
  const dropdown = document.getElementById('searchDropdown');
  const clearBtn = document.getElementById('clearSearchBtn');

  input.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    clearBtn.style.display = val.length > 0 ? 'flex' : 'none';
    state.searchHighlightIndex = -1;

    clearTimeout(state.debounceTimeout);
    if (val.length < 2) {
      dropdown.style.display = 'none';
      dropdown.innerHTML = '';
      return;
    }

    state.debounceTimeout = setTimeout(async () => {
      const results = await searchCities(val);
      renderSearchDropdown(results);
    }, 280);
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.style.display = 'none';
    dropdown.style.display = 'none';
    input.focus();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-section')) {
      dropdown.style.display = 'none';
    }
  });

  // '/' tugmasi bilan tezkor qidiruvga fokus
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      input.focus();
    }
  });

  // Klaviatura bilan ro'yxatda harakatlanish
  input.addEventListener('keydown', (e) => {
    const items = dropdown.querySelectorAll('.search-item');
    if (e.key === 'Escape') {
      dropdown.style.display = 'none';
      input.blur();
      return;
    }
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.searchHighlightIndex = (state.searchHighlightIndex + 1) % items.length;
      updateSearchHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.searchHighlightIndex = (state.searchHighlightIndex - 1 + items.length) % items.length;
      updateSearchHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = state.searchHighlightIndex >= 0 ? items[state.searchHighlightIndex] : items[0];
      if (target) target.click();
    }
  });
}

function updateSearchHighlight(items) {
  items.forEach((el, idx) => {
    el.classList.toggle('highlighted', idx === state.searchHighlightIndex);
  });
}

function renderSearchDropdown(cities) {
  const dropdown = document.getElementById('searchDropdown');
  dropdown.innerHTML = '';
  state.searchHighlightIndex = -1;

  if (!cities || cities.length === 0) {
    dropdown.innerHTML = `<div class="search-dropdown-empty">Afsuski, shahar topilmadi. Qaytadan tekshiring.</div>`;
    dropdown.style.display = 'block';
    return;
  }

  cities.forEach(item => {
    const div = document.createElement('div');
    div.className = 'search-item';
    div.innerHTML = `
      <div class="search-item-left">
        <span class="search-item-name">${escapeHtml(item.name)}</span>
        <span class="search-item-admin">${escapeHtml(item.admin1 || item.country || '')}</span>
      </div>
      <span class="search-item-country">${escapeHtml(item.country_code || item.country || '')}</span>
    `;

    div.addEventListener('click', () => {
      document.getElementById('searchInput').value = item.name;
      document.getElementById('clearSearchBtn').style.display = 'flex';
      dropdown.style.display = 'none';
      loadCityWeather({
        name: item.name,
        region: item.admin1 || item.name,
        country: item.country || 'Dunyo',
        latitude: item.latitude,
        longitude: item.longitude
      }, 'Qidiruv natijasi');
    });

    dropdown.appendChild(div);
  });

  dropdown.style.display = 'block';
}

// ==========================================
// 15. TEZKOR VILOYATLAR (CHIPS)
// ==========================================
function initQuickChips() {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const name = chip.getAttribute('data-city');
      const lat = parseFloat(chip.getAttribute('data-lat'));
      const lon = parseFloat(chip.getAttribute('data-lon'));

      loadCityWeather({
        name: name,
        region: `${name} Viloyati`,
        country: 'O‘zbekiston',
        latitude: lat,
        longitude: lon
      }, 'Tezkor viloyat');
    });
  });
}

function updateQuickChipsActiveState(cityName) {
  const chips = document.querySelectorAll('.city-chip');
  chips.forEach(c => {
    if (c.getAttribute('data-city').toLowerCase() === cityName.toLowerCase()) {
      c.classList.add('active');
    } else {
      c.classList.remove('active');
    }
  });
}

// ==========================================
// 16. SEVIMLILAR TIZIMI (FAVORITES)
// ==========================================
function loadFavoritesFromStorage() {
  try {
    const raw = localStorage.getItem('obhavo_favorites');
    state.favorites = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.favorites = [];
  }
  updateFavoritesBadge();
}

function saveFavoritesToStorage() {
  try {
    localStorage.setItem('obhavo_favorites', JSON.stringify(state.favorites));
  } catch (e) {
    console.error('Storage xatoligi:', e);
  }
  updateFavoritesBadge();
}

function updateFavoritesBadge() {
  const badge = document.getElementById('favCountBadge');
  if (badge) {
    if (state.favorites.length > 0) {
      badge.textContent = state.favorites.length;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
}

function isCurrentCityFavorited() {
  return state.favorites.some(f =>
    Math.abs(f.latitude - state.currentCity.latitude) < 0.05 &&
    Math.abs(f.longitude - state.currentCity.longitude) < 0.05
  );
}

function updateFavoriteButtonState() {
  const btn = document.getElementById('saveCityBtn');
  if (!btn) return;
  if (isCurrentCityFavorited()) {
    btn.classList.add('saved');
    btn.title = 'Sevimlilardan o‘chirish';
  } else {
    btn.classList.remove('saved');
    btn.title = 'Sevimlilarga saqlash';
  }
}

function toggleFavoriteCity() {
  const isFav = isCurrentCityFavorited();
  if (isFav) {
    state.favorites = state.favorites.filter(f =>
      !(Math.abs(f.latitude - state.currentCity.latitude) < 0.05 &&
        Math.abs(f.longitude - state.currentCity.longitude) < 0.05)
    );
    showToast(`${state.currentCity.name} sevimlilardan o‘chirildi`);
  } else {
    const curTempC = state.weatherData ? state.weatherData.current.temperature_2m : null;
    state.favorites.push({
      name: state.currentCity.name,
      region: state.currentCity.region,
      country: state.currentCity.country,
      latitude: state.currentCity.latitude,
      longitude: state.currentCity.longitude,
      lastTempC: curTempC
    });
    showToast(`${state.currentCity.name} sevimlilarga saqlandi`, 'success');
  }
  saveFavoritesToStorage();
  updateFavoriteButtonState();
  renderFavoritesList();
}

function renderFavoritesList() {
  const listEl = document.getElementById('favoritesList');
  if (!listEl) return;
  listEl.innerHTML = '';

  if (state.favorites.length === 0) {
    listEl.innerHTML = `<p class="empty-fav-msg">Hozircha saqlangan shaharlar yo'q. Biror shaharni saqlash uchun karta ustidagi yurakcha tugmasini bosing.</p>`;
    return;
  }

  state.favorites.forEach((fav, index) => {
    const displayTemp = fav.lastTempC !== undefined && fav.lastTempC !== null
      ? `${formatTemp(fav.lastTempC)}°`
      : (fav.lastTemp ? `${fav.lastTemp}°` : '');

    const item = document.createElement('div');
    item.className = 'fav-item';
    item.innerHTML = `
      <div class="fav-item-info">
        <span class="fav-item-city">${escapeHtml(fav.name)}</span>
        <span class="fav-item-region">${escapeHtml(fav.region || fav.country)}</span>
      </div>
      <div class="fav-item-actions">
        <span class="fav-item-temp">${displayTemp}</span>
        <button class="remove-fav-btn" title="O‘chirish" data-index="${index}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    `;

    item.addEventListener('click', (e) => {
      if (e.target.closest('.remove-fav-btn')) return;
      loadCityWeather(fav, 'Saqlangan shahar');
      toggleFavoritesDrawer(false);
    });

    const delBtn = item.querySelector('.remove-fav-btn');
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.favorites.splice(index, 1);
      saveFavoritesToStorage();
      updateFavoriteButtonState();
      renderFavoritesList();
    });

    listEl.appendChild(item);
  });
}

function toggleFavoritesDrawer(open) {
  const drawer = document.getElementById('favoritesDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  if (open) {
    renderFavoritesList();
    drawer.classList.add('open');
    backdrop.classList.add('open');
  } else {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
  }
}

// ==========================================
// 17. HARORAT BIRLIGINI ALMASHTIRISH (°C / °F)
// ==========================================
function initUnitToggle() {
  const toggle = document.getElementById('unitToggle');
  const btns = toggle.querySelectorAll('.unit-btn');

  // Saqlangan birlikni tiklash
  try {
    const savedUnit = localStorage.getItem('obhavo_unit');
    if (savedUnit === 'c' || savedUnit === 'f') {
      state.unit = savedUnit;
      btns.forEach(b => b.classList.toggle('active', b.getAttribute('data-unit') === savedUnit));
    }
  } catch (e) { /* ignore */ }

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const unit = btn.getAttribute('data-unit');
      if (unit === state.unit) return;

      state.unit = unit;
      try { localStorage.setItem('obhavo_unit', unit); } catch (e) { /* ignore */ }
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (state.weatherData) {
        renderUI();
      }
    });
  });
}

// ==========================================
// 18. ULASHISH / NUSXALASH & HOURLY SKROLL
// ==========================================
function initShareWeather() {
  const btn = document.getElementById('shareWeatherBtn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    if (!state.weatherData || !state.weatherData.current) return;
    const cur = state.weatherData.current;
    const wTitle = (WMO_CODES[cur.weather_code] || { title: 'Ochiq havo' }).title;
    const summary = `🌤️ ${state.currentCity.name}: ${formatTempWithUnit(cur.temperature_2m)} (${wTitle})\n💧 Namlik: ${cur.relative_humidity_2m}% | 💨 Shamol: ${Math.round(cur.wind_speed_10m)} km/soat\n— ObHavo.uz`;

    try {
      if (navigator.share) {
        await navigator.share({ title: `${state.currentCity.name} Ob-Havo`, text: summary });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary);
        showToast('Ob-havo ma‘lumoti nusxalandi!', 'success');
      } else {
        showToast(summary);
      }
    } catch (e) {
      if (e.name !== 'AbortError') {
        showToast('Nusxalab bo‘lmadi', 'error');
      }
    }
  });
}

function initHourlyScrollButtons() {
  const wrapper = document.getElementById('hourlyCardsWrapper');
  const leftBtn = document.getElementById('hourlyScrollLeft');
  const rightBtn = document.getElementById('hourlyScrollRight');

  if (leftBtn && wrapper) {
    leftBtn.addEventListener('click', () => {
      wrapper.scrollBy({ left: -260, behavior: 'smooth' });
    });
  }

  if (rightBtn && wrapper) {
    rightBtn.addEventListener('click', () => {
      wrapper.scrollBy({ left: 260, behavior: 'smooth' });
    });
  }
}

// ==========================================
// 19. DASTURNI BOSHLASH (INIT)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  startLiveClock();
  initSearch();
  initQuickChips();
  initUnitToggle();
  initAdviceFilters();
  initHourlyViewToggle();
  initHourlyScrollButtons();
  initShareWeather();
  loadFavoritesFromStorage();

  const geoBtn = document.getElementById('geoBtn');
  if (geoBtn) geoBtn.addEventListener('click', detectUserLocation);

  const refreshBtn = document.getElementById('refreshWeatherBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => loadCityWeather(state.currentCity, document.getElementById('locationSourceText').textContent, true));
  }

  const brandHomeBtn = document.getElementById('brandHomeBtn');
  if (brandHomeBtn) {
    brandHomeBtn.addEventListener('click', () => loadCityWeather({ ...DEFAULT_CITY }, 'Standart joylashuv'));
  }

  const favBtn = document.getElementById('favoritesToggleBtn');
  const closeDrawer = document.getElementById('closeDrawerBtn');
  const backdrop = document.getElementById('drawerBackdrop');
  const saveCityBtn = document.getElementById('saveCityBtn');

  if (favBtn) favBtn.addEventListener('click', () => toggleFavoritesDrawer(true));
  if (closeDrawer) closeDrawer.addEventListener('click', () => toggleFavoritesDrawer(false));
  if (backdrop) backdrop.addEventListener('click', () => toggleFavoritesDrawer(false));
  if (saveCityBtn) saveCityBtn.addEventListener('click', toggleFavoriteCity);

  const retryBtn = document.getElementById('errorRetryBtn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => loadCityWeather(state.currentCity));
  }

  // Oxirgi ko'rilgan shaharni tiklash yoki Toshkentni yuklash
  let initialCity = { ...DEFAULT_CITY };
  let initialLabel = 'Standart joylashuv';
  try {
    const savedCityRaw = localStorage.getItem('obhavo_last_city');
    if (savedCityRaw) {
      const parsed = JSON.parse(savedCityRaw);
      if (parsed && parsed.latitude && parsed.longitude && parsed.name) {
        initialCity = parsed;
        initialLabel = 'Oxirgi tanlangan shahar';
      }
    }
  } catch (e) { /* ignore */ }

  loadCityWeather(initialCity, initialLabel);
});
