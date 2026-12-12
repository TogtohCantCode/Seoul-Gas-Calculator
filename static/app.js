"use strict";

/* Seoul Gas Calculator — "Weather band" client.
   POST /api/estimate and POST /api/sweep. No dependencies. */

const BLOCKS = [
  { id: "morning", window: "06–09", def: 22, on: true },
  { id: "daytime", window: "09–18", def: 18, on: false },
  { id: "evening", window: "18–23", def: 23, on: true },
  { id: "night", window: "23–06", def: 20, on: true },
];
const STORAGE_KEY = "seoul_gas_v5";
const TARIFF_FIELDS = ["unit_rate_krw_per_mj", "base_charge_krw", "avg_calorific_mj_per_m3", "correction_factor"];
const FIELDS = [
  "region", "billing_start_date", "billing_cycle_days", "building_type", "area_pyeong",
  "household_size", "orientation", "stove_type", "boiler_mode", "target_temp_c", "ondol_temp_c",
  "away_interval_min", "away_cycle_hours", "heating_hours_per_day", "meter_m3_to_date", "budget",
  ...TARIFF_FIELDS,
];

/* Isotherm scale, as on KMA temperature maps. Outdoor temperature only. */
const ISO = [
  [-12, [104, 110, 224]], [-6, [64, 118, 212]], [0, [58, 128, 200]], [5, [159, 211, 230]],
  [10, [233, 228, 198]], [15, [243, 181, 98]], [20, [218, 106, 50]], [26, [186, 56, 36]],
];
function isoColor(t) {
  if (t <= ISO[0][0]) return `rgb(${ISO[0][1]})`;
  for (let i = 1; i < ISO.length; i++) {
    const [t1, c1] = ISO[i];
    if (t <= t1) {
      const [t0, c0] = ISO[i - 1];
      const k = (t - t0) / (t1 - t0);
      return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(",")})`;
    }
  }
  return `rgb(${ISO[ISO.length - 1][1]})`;
}
/* Text on a temperature cell: whichever of white or slate ink has the higher contrast. */
function isoInk(t) {
  const [r, g, b] = isoColor(t).match(/\d+/g).map(Number).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const vsWhite = 1.05 / (L + 0.05), vsInk = (L + 0.05) / (0.0086 + 0.05);
  return vsWhite >= vsInk ? "#ffffff" : "#0f172a";
}

const I18N = {
  en: {
    skip: "Skip to details", brand: "Seoul Gas Calculator", copyLink: "Copy link", copySummary: "Copy summary",
    thisCycle: "This cycle", projected: "Projected bill", soFar: "spent so far", perDay: "a day", usage: "of gas",
    editHome: "Edit home and boiler", done: "Done", hSplit: "Where the gas goes",
    privacyLink: "Privacy", termsLink: "Terms", weatherCredit: "Weather data by Open-Meteo.com",
    budget: "Budget for this cycle (₩)",
    kRecorded: "Recorded", kForecast: "Forecast", kAverage: "Seasonal average", kCost: "Bill so far",
    errLoad: "Couldn't reach the server.", retry: "Try again",
    settings: "Your home and boiler", hHome: "Home", preset: "Start from an example", presetNone: "Choose an example…",
    presetOneroom: "Studio, north-facing, cold corner", presetWfh: "Officetel, working from home, ondol 55°",
    presetFamily: "Family apartment, 4 people, schedule",
    region: "Region", seoul: "Seoul", gyeonggi: "Gyeonggi", incheon: "Incheon", cycleStart: "Meter read on",
    housing: "Housing", oneroom: "Studio", officetel: "Officetel", villa: "Villa", apartment: "Apartment",
    area: "Size (pyeong)", people: "People", cycleDays: "Days in cycle", exposure: "Sun and floor",
    south: "South-facing", eastWest: "East or west", northGround: "North or ground floor",
    stove: "Cooking", gasStove: "Gas stove", induction: "Induction", corner: "Top floor or corner", older: "Older building",
    hBoiler: "Boiler", modeIndoor: "Room temp", modeOndol: "Ondol", modeAway: "Timer",
    constant: "Same all day", schedule: "By time of day", targetTemp: "Room temperature",
    waterTemp: "Heating water temperature", awayMin: "Runs for (min)", awayEvery: "Every (hours)", hours: "Heating hours a day",
    advanced: "Meter reading and tariff", meter: "Gas used since meter read (m³)",
    meterHint: "From your meter or gas app. Tunes the estimate to your home.",
    rate: "Rate (₩/MJ)", baseCharge: "Base charge (₩)", calorific: "Heat value (MJ/m³)", correction: "Correction factor",
    resetTariff: "Use regional rates",
    hSavings: "Ways to save this cycle", hSens: "Bill at each setting", hWeek: "This week's weather advice", hLog: "Daily log",
    csv: "Download CSV", thDate: "Date", thTemp: "Temp", thWind: "Wind", thGas: "Gas", thCost: "Cost",
    foot: "Estimates from a heating model and Open-Meteo weather, not a bill from your gas company. Default rates may be out of date; enter the ones on your latest bill under “Meter reading and tariff”.",
    blk_morning: "Morning", blk_daytime: "Daytime", blk_evening: "Evening", blk_night: "Night",
    live: "Live weather", fallback: "Seasonal averages (offline)",
    dayOf: (a, b) => `Day ${a} of ${b}`, range: (a, b) => `${a} – ${b}`,
    heatLg: (v) => `Heating ${v} m³`, hwLg: (v) => `Hot water & cooking ${v} m³`,
    billLg: (b, u, v) => `Base ₩${b} + usage ₩${u} + VAT ₩${v}`,
    calibrated: (f) => `Tuned to your meter ×${f}`, calibOk: (f) => `Estimate scaled ×${f} to match your meter.`,
    upTo: (v) => `Up to ₩${v}`, noTips: "Your settings already suit this weather. Nothing to change.",
    budgetOk: (m) => `₩${m} under`, budgetNear: (m) => `₩${m} under, close`, budgetOver: (m) => `₩${m} over`,
    perDeg: (v) => `About ₩${v} for each 1°C.`, perMin: (v) => `About ₩${v} for each extra 10 minutes.`,
    schedShift: "Moves every time-of-day block together.", tapApply: "Select a bar to use that setting.",
    unitTemp: "Room °C", unitWater: "Water °C", unitMin: "Minutes per run", unitShift: "Schedule shift",
    srcRecorded: "recorded", srcForecast: "forecast", srcAverage: "seasonal average", today: "Today",
    detailCost: (m3, w) => `${m3} m³ · ₩${w}`, through: (w) => `bill ₩${w} by this day`,
    copied: "Copied", applied: "Setting applied", csvDone: "CSV downloaded", copyFail: "Couldn't copy",
    summary: (d) => `Seoul Gas Calculator: this cycle's bill is projected at ₩${d.bill} (${d.m3} m³). Spent so far: ₩${d.acc}.${d.tip ? `\nBest saving: ${d.tip} (₩${d.save})` : ""}`,
    profile: (p) => p, emptyLog: "No days recorded yet in this cycle.",
    mode_indoor_temp: "room temp", mode_ondol_water: "ondol", mode_away: "timer", py: "py", schedShort: "by time of day",
  },
  ko: {
    skip: "상세 정보로 건너뛰기", brand: "서울 도시가스 계산기", copyLink: "링크 복사", copySummary: "요약 복사",
    thisCycle: "이번 주기", projected: "예상 요금", soFar: "지금까지", perDay: "하루 평균", usage: "예상 사용량",
    editHome: "집 · 보일러 설정", done: "완료", hSplit: "가스가 쓰이는 곳",
    privacyLink: "개인정보 처리방침", termsLink: "이용약관", weatherCredit: "날씨 자료: Open-Meteo.com",
    budget: "이번 주기 예산 (원)",
    kRecorded: "실측", kForecast: "예보", kAverage: "평년값", kCost: "누적 요금",
    errLoad: "서버에 연결할 수 없습니다.", retry: "다시 시도",
    settings: "우리 집 · 보일러", hHome: "주거", preset: "예시로 시작", presetNone: "예시 선택…",
    presetOneroom: "원룸 · 북향 · 코너 세대", presetWfh: "오피스텔 · 재택 · 온돌 55°", presetFamily: "아파트 · 4인 · 시간대별",
    region: "지역", seoul: "서울", gyeonggi: "경기", incheon: "인천", cycleStart: "검침일",
    housing: "주거 형태", oneroom: "원룸", officetel: "오피스텔", villa: "빌라", apartment: "아파트",
    area: "면적 (평)", people: "인원", cycleDays: "청구 일수", exposure: "채광 · 층",
    south: "남향", eastWest: "동향 · 서향", northGround: "북향 · 1층",
    stove: "조리", gasStove: "가스레인지", induction: "인덕션", corner: "탑층 · 코너", older: "노후 건물",
    hBoiler: "보일러", modeIndoor: "실내온도", modeOndol: "온돌", modeAway: "예약",
    constant: "하루 종일 같게", schedule: "시간대별", targetTemp: "실내 온도",
    waterTemp: "난방수 온도", awayMin: "가동 (분)", awayEvery: "간격 (시간)", hours: "하루 난방 시간",
    advanced: "계량기 · 요금 단가", meter: "검침일 이후 사용량 (m³)",
    meterHint: "계량기나 도시가스 앱의 값을 넣으면 우리 집에 맞게 보정합니다.",
    rate: "단가 (원/MJ)", baseCharge: "기본요금 (원)", calorific: "열량 (MJ/m³)", correction: "보정계수",
    resetTariff: "지역 기본 단가로",
    hSavings: "이번 주기 절약 방법", hSens: "설정별 요금", hWeek: "이번 주 날씨 가이드", hLog: "일별 기록",
    csv: "CSV 받기", thDate: "날짜", thTemp: "기온", thWind: "바람", thGas: "사용량", thCost: "요금",
    foot: "난방 모델과 Open-Meteo 날씨로 계산한 추정치이며, 도시가스 회사의 고지서가 아닙니다. 기본 단가는 최신이 아닐 수 있으니 ‘계량기 · 요금 단가’에 고지서의 값을 넣어 주세요.",
    blk_morning: "아침", blk_daytime: "낮", blk_evening: "저녁", blk_night: "밤",
    live: "실시간 날씨", fallback: "평년값 (오프라인)",
    dayOf: (a, b) => `${b}일 중 ${a}일째`, range: (a, b) => `${a} – ${b}`,
    heatLg: (v) => `난방 ${v} m³`, hwLg: (v) => `온수 · 취사 ${v} m³`,
    billLg: (b, u, v) => `기본 ₩${b} + 사용 ₩${u} + 부가세 ₩${v}`,
    calibrated: (f) => `계량기 보정 ×${f}`, calibOk: (f) => `계량기 값에 맞춰 ×${f} 보정했습니다.`,
    upTo: (v) => `최대 ₩${v}`, noTips: "지금 설정이 이 날씨에 잘 맞습니다. 바꿀 것이 없습니다.",
    budgetOk: (m) => `₩${m} 여유`, budgetNear: (m) => `₩${m} 여유, 빠듯함`, budgetOver: (m) => `₩${m} 초과`,
    perDeg: (v) => `1°C마다 약 ₩${v}.`, perMin: (v) => `10분 늘릴 때마다 약 ₩${v}.`,
    schedShift: "시간대별 온도를 한꺼번에 옮깁니다.", tapApply: "막대를 누르면 그 설정이 적용됩니다.",
    unitTemp: "실내 °C", unitWater: "난방수 °C", unitMin: "1회 가동(분)", unitShift: "스케줄 이동",
    srcRecorded: "실측", srcForecast: "예보", srcAverage: "평년값", today: "오늘",
    detailCost: (m3, w) => `${m3} m³ · ₩${w}`, through: (w) => `이날까지 누적 ₩${w}`,
    copied: "복사했습니다", applied: "설정을 적용했습니다", csvDone: "CSV를 저장했습니다", copyFail: "복사하지 못했습니다",
    summary: (d) => `서울 도시가스 계산기: 이번 주기 예상 요금 ₩${d.bill} (${d.m3} m³), 지금까지 ₩${d.acc}.${d.tip ? `\n가장 큰 절약: ${d.tip} (₩${d.save})` : ""}`,
    profile: (p) => p, emptyLog: "이번 주기에 기록된 날이 아직 없습니다.",
    mode_indoor_temp: "실내온도", mode_ondol_water: "온돌", mode_away: "예약", py: "평", schedShort: "시간대별",
  },
};

// ---------- helpers ----------
const $ = (id) => document.getElementById(id);
const krw = (n) => Math.round(Number(n) || 0).toLocaleString("ko-KR");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NS = "http://www.w3.org/2000/svg";

let lang = location.pathname === "/ko" ? "ko" : "en";
const t = (key, ...args) => {
  const v = I18N[lang][key] ?? I18N.en[key] ?? key;
  return typeof v === "function" ? v(...args) : v;
};
let useSchedule = false;
let latest = null;
let latestSweep = null;
let debounce = null;
let inflight = null;
let regionTariffs = null;
let selectedDay = null; // ISO date the band detail shows

function fmtDate(iso, opts = { month: "short", day: "numeric" }) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(lang === "ko" ? "ko-KR" : "en-GB", opts);
}

let toastTimer = null;
function toast(msg) {
  const n = $("toast");
  n.textContent = msg;
  n.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (n.hidden = true), 1800);
}

// ---------- language ----------
function setLanguage(next, { push = true } = {}) {
  lang = next === "ko" ? "ko" : "en";
  document.documentElement.lang = lang;
  $("lang-en").setAttribute("aria-pressed", String(lang === "en"));
  $("lang-ko").setAttribute("aria-pressed", String(lang === "ko"));
  document.querySelectorAll("[data-i18n]").forEach((n) => {
    const v = I18N[lang][n.dataset.i18n];
    if (typeof v === "string") n.textContent = v;
  });
  document.title = t("brand");
  $("link-privacy").href = lang === "ko" ? "/ko/privacy" : "/privacy";
  $("link-terms").href = lang === "ko" ? "/ko/terms" : "/terms";
  if (push) {
    const path = lang === "ko" ? "/ko" : "/";
    if (location.pathname !== path) history.replaceState(null, "", path + location.search);
  }
  renderSchedule();
  updateLabels();
  if (latest) render(latest);
  if (latestSweep) renderSweep(latestSweep);
}

// ---------- schedule editor ----------
function renderSchedule() {
  const box = $("panel-schedule");
  const prev = readSchedule();
  box.innerHTML = BLOCKS.map((b) => {
    const s = prev[b.id] || { temp_c: b.def, active: b.on };
    return `<div class="sched-row${s.active ? "" : " off"}">
      <input type="checkbox" id="act-${b.id}" ${s.active ? "checked" : ""}>
      <label class="lbl" for="act-${b.id}">${esc(t("blk_" + b.id))}<small>${b.window}</small></label>
      <input type="number" id="temp-${b.id}" min="15" max="30" step="0.5" value="${s.temp_c}" aria-label="${esc(t("blk_" + b.id))} °C">
      <span class="cost" id="cost-${b.id}"></span>
    </div>`;
  }).join("");
  box.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("input", () => {
      const row = inp.closest(".sched-row");
      row.classList.toggle("off", !row.querySelector('input[type="checkbox"]').checked);
      userChanged();
    });
  });
  if (latest) renderScheduleCosts(latest);
}

function readSchedule() {
  const out = {};
  for (const b of BLOCKS) {
    const a = $("act-" + b.id), tmp = $("temp-" + b.id);
    if (a && tmp) out[b.id] = { temp_c: parseFloat(tmp.value) || b.def, active: a.checked };
  }
  return out;
}

function writeSchedule(sched) {
  if (!sched) return;
  for (const b of BLOCKS) {
    const s = sched[b.id];
    if (!s || !$("act-" + b.id)) continue;
    $("act-" + b.id).checked = Boolean(s.active);
    $("temp-" + b.id).value = String(s.temp_c);
    $("act-" + b.id).closest(".sched-row").classList.toggle("off", !s.active);
  }
}

// ---------- mode UI ----------
function setPressed(groupId, attr, value) {
  document.querySelectorAll(`#${groupId} button`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === value)));
}
function setMode(mode) {
  $("boiler_mode").value = mode;
  setPressed("mode-seg", "mode", mode);
  syncPanels();
}
function setSchedule(on) {
  useSchedule = Boolean(on);
  setPressed("sched-seg", "sched", useSchedule ? "1" : "0");
  syncPanels();
}
function syncPanels() {
  const mode = $("boiler_mode").value;
  const indoor = mode === "indoor_temp";
  $("panel-indoor").hidden = !indoor;
  $("panel-constant").hidden = useSchedule;
  $("panel-schedule").hidden = !useSchedule;
  $("panel-ondol").hidden = mode !== "ondol_water";
  $("panel-away").hidden = mode !== "away";
  $("panel-hours").hidden = indoor && useSchedule;
  updateLabels();
}
function updateLabels() {
  $("lbl-target").textContent = Number($("target_temp_c").value).toFixed(1) + "°C";
  $("lbl-ondol").textContent = Number($("ondol_temp_c").value).toFixed(0) + "°C";
  $("lbl-hours").textContent = $("heating_hours_per_day").value + " h";
  const typeSel = $("building_type");
  const mode = $("boiler_mode").value;
  let setting = "";
  if (mode === "indoor_temp") setting = useSchedule ? t("schedShort") : Number($("target_temp_c").value).toFixed(1) + "°C";
  else if (mode === "ondol_water") setting = $("ondol_temp_c").value + "°C";
  else setting = `${$("away_interval_min").value}′/${$("away_cycle_hours").value}h`;
  $("profile-line").textContent = `${typeSel.options[typeSel.selectedIndex].text} · ${$("area_pyeong").value}${t("py")} · ${t("mode_" + mode)} ${setting}`;
}

// ---------- state ----------
function collectState() {
  const s = {};
  for (const f of FIELDS) {
    const n = $(f);
    if (!n || n.dataset.auto === "1") continue;
    if (n.value !== "") s[f] = n.value;
  }
  s.is_top_or_corner_unit = $("is_top_or_corner_unit").checked;
  s.is_older_building = $("is_older_building").checked;
  s.use_schedule = s.boiler_mode === "indoor_temp" && useSchedule;
  s.schedule = readSchedule();
  return s;
}
function applyState(s) {
  if (!s || typeof s !== "object") return;
  for (const f of FIELDS) if (s[f] !== undefined && $(f)) { $(f).value = String(s[f]); delete $(f).dataset.auto; }
  if (typeof s.is_top_or_corner_unit === "boolean") $("is_top_or_corner_unit").checked = s.is_top_or_corner_unit;
  if (typeof s.is_older_building === "boolean") $("is_older_building").checked = s.is_older_building;
  if (s.schedule) writeSchedule(s.schedule);
  setMode(s.boiler_mode || $("boiler_mode").value);
  setSchedule(Boolean(s.use_schedule));
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(collectState())); } catch (_) { /* private mode */ }
}
function loadInitial() {
  const cfg = new URLSearchParams(location.search).get("cfg");
  if (cfg) {
    try {
      applyState(JSON.parse(decodeURIComponent(escape(atob(cfg)))));
      history.replaceState(null, "", location.pathname);
      return true;
    } catch (_) { /* bad link */ }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { applyState(JSON.parse(raw)); return true; }
  } catch (_) { /* ignore */ }
  return false;
}
function syncTariffPlaceholders() {
  if (!regionTariffs) return;
  const d = regionTariffs[$("region").value] || regionTariffs.seoul;
  for (const f of TARIFF_FIELDS) $(f).placeholder = d[f];
}

// ---------- network ----------
function userChanged() {
  $("preset").value = "";
  queue();
}
function queue() {
  updateLabels();
  clearTimeout(debounce);
  debounce = setTimeout(run, 220);
}
/* Weather is fetched by the visitor's browser and sent with each estimate, so the
   visitor's own IP is used: Open-Meteo rate-limits the shared IPs of free hosting.
   The server still fetches it itself if this fails. */
const REGION_COORDS = { seoul: [37.5665, 126.978], gyeonggi: [37.2636, 127.0286], incheon: [37.4563, 126.7052] };
const WX_TTL_MS = 30 * 60 * 1000;
const wxPending = {};

function parseOpenMeteo(payload) {
  const d = payload && payload.daily;
  if (!d || !Array.isArray(d.time)) return null;
  const at = (arr, i) => (Array.isArray(arr) && arr[i] != null ? Number(arr[i]) : null);
  const rows = d.time.map((day, i) => {
    const lo = at(d.temperature_2m_min, i), hi = at(d.temperature_2m_max, i);
    let avg = at(d.temperature_2m_mean, i);
    if (avg == null && lo != null && hi != null) avg = (lo + hi) / 2;
    const wind = at(d.wind_speed_10m_max, i);
    return avg == null || wind == null ? null
      : { date: String(day).slice(0, 10), avg_temp_c: avg, min_temp_c: lo, max_temp_c: hi, wind_kmh: wind };
  }).filter(Boolean);
  return rows.length ? rows : null;
}

async function browserWeather(region) {
  const key = "seoul_gas_wx_" + region;
  try {
    const cached = JSON.parse(localStorage.getItem(key) || "null");
    if (cached && Date.now() - cached.at < WX_TTL_MS && Array.isArray(cached.rows)) return cached.rows;
  } catch (_) { /* ignore bad cache */ }
  if (wxPending[region]) return wxPending[region];
  const [lat, lon] = REGION_COORDS[region] || REGION_COORDS.seoul;
  const url = "https://api.open-meteo.com/v1/forecast?" + new URLSearchParams({
    latitude: lat, longitude: lon, past_days: 60, forecast_days: 14, timezone: "Asia/Seoul",
    daily: "temperature_2m_mean,temperature_2m_min,temperature_2m_max,wind_speed_10m_max",
  });
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  wxPending[region] = fetch(url, { signal: ctrl.signal, credentials: "omit", referrerPolicy: "no-referrer" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const rows = parseOpenMeteo(j);
      if (rows) { try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), rows })); } catch (_) { /* storage full */ } }
      return rows;
    })
    .catch(() => null)
    .finally(() => { clearTimeout(timer); delete wxPending[region]; });
  return wxPending[region];
}

let runSeq = 0;
async function run() {
  const seq = ++runSeq;
  const payload = collectState();
  save();
  const rows = await browserWeather(payload.region || "seoul");
  if (seq !== runSeq) return; // a newer change started while the weather loaded
  if (rows) payload.client_weather = rows;
  if (inflight) inflight.abort();
  inflight = new AbortController();
  const opts = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: inflight.signal };
  const cycle = $("cycle");
  cycle.classList.add("updating");
  try {
    const [est, sw] = await Promise.all([
      fetch("/api/estimate", opts).then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)))),
      fetch("/api/sweep", opts).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);
    latest = est;
    regionTariffs = est.region_tariffs || regionTariffs;
    syncTariffPlaceholders();
    $("error").hidden = true;
    cycle.classList.remove("loading-first");
    render(est);
    if (sw) { latestSweep = sw; renderSweep(sw); }
  } catch (err) {
    if (err && err.name === "AbortError") return;
    $("error").hidden = false;
  } finally {
    cycle.classList.remove("updating");
  }
}

// ---------- rendering ----------
function render(d) {
  const wx = d.weather_tracker;
  const days = Number(d.billing_cycle_days) || wx.days_tracked + wx.remaining_days;

  const startInput = $("billing_start_date");
  if (!startInput.value || startInput.dataset.auto === "1") { startInput.value = wx.billing_start_date; startInput.dataset.auto = "1"; }

  const live = wx.source !== "fallback";
  $("source").className = "source " + (live ? "live" : "fallback");
  $("source-text").textContent = `${live ? t("live") : t("fallback")} · ${fmtDate(wx.as_of_date)}`;
  // Hover the source label to see why live weather is missing or which fetch it came from.
  $("source").title = wx.weather_error
    ? `Open-Meteo: ${wx.weather_error}${wx.weather_stale ? " (showing last good data)" : ""}`
    : wx.weather_via === "browser" ? "Open-Meteo, loaded by your browser"
    : wx.weather_fetched_at ? `Open-Meteo, fetched by the server ${wx.weather_fetched_at}` : "";

  const all = [...(wx.daily_ledger || []), ...(wx.projection_ledger || [])];
  const endIso = all.length ? all[all.length - 1].date : wx.as_of_date;
  $("cycle-range").textContent = t("range", fmtDate(wx.billing_start_date), fmtDate(endIso));
  const elapsed = Math.min(days, wx.days_tracked);
  $("cycle-day").textContent = t("dayOf", elapsed, days);

  $("bill").textContent = "₩" + krw(d.billing.total_bill_krw);
  $("so-far").textContent = "₩" + krw(wx.accrued_to_date_krw);
  $("per-day").textContent = "₩" + krw(d.billing.total_bill_krw / days);
  $("usage").textContent = `${Number(d.estimated_m3).toFixed(0)} m³`;

  const cal = d.calibration || {};
  $("calib-hint").textContent = cal.applied ? t("calibOk", cal.factor) : t("meterHint");
  $("calib-hint").classList.toggle("ok", Boolean(cal.applied));

  const heat = Number(d.breakdown_m3.space_heating), hw = Number(d.breakdown_m3.hot_water_and_cooking);
  const sum = Math.max(0.01, heat + hw);
  $("split-heat").style.width = ((heat / sum) * 100).toFixed(1) + "%";
  $("split-hw").style.width = ((hw / sum) * 100).toFixed(1) + "%";
  $("lg-heat").textContent = t("heatLg", heat.toFixed(1));
  $("lg-hw").textContent = t("hwLg", hw.toFixed(1));
  $("lg-bill").innerHTML = esc(t("billLg", krw(d.billing.base_charge_krw), krw(d.billing.usage_charge_krw), krw(d.billing.vat_krw))) +
    (cal.applied ? ` · <span class="calib">${esc(t("calibrated", cal.factor))}</span>` : "");

  $("shock").hidden = !d.shock_alert;
  if (d.shock_alert) $("shock").textContent = lang === "ko" ? d.shock_alert.ko : d.shock_alert.en;

  renderBudget(d);
  renderBand(d);
  renderAdvice(d.forecast_plan);
  renderTips(d);
  renderScheduleCosts(d);
  renderLog(wx.daily_ledger);
}

function renderScheduleCosts(d) {
  for (const b of d.comparison?.schedule_blocks || []) {
    const n = $("cost-" + b.id);
    if (n) n.textContent = "₩" + krw(b.monthly_heating_cost_krw);
  }
}

function renderBudget(d) {
  const limit = parseFloat($("budget").value);
  const pill = $("budget-state");
  if (!limit || limit <= 0) { pill.hidden = true; return; }
  const proj = d.billing.total_bill_krw;
  const ratio = proj / limit;
  pill.hidden = false;
  if (ratio > 1) { pill.className = "state bad"; pill.textContent = t("budgetOver", krw(proj - limit)); }
  else if (ratio > 0.9) { pill.className = "state warn"; pill.textContent = t("budgetNear", krw(limit - proj)); }
  else { pill.className = "state ok"; pill.textContent = t("budgetOk", krw(limit - proj)); }
}

/* The signature: one band of days coloured by temperature, with the bill accumulating over it. */
function renderBand(d) {
  const svg = $("band");
  const wx = d.weather_tracker;
  const past = (wx.daily_ledger || []).map((r) => ({ ...r, source: "recorded" }));
  const future = wx.projection_ledger || [];
  const days = [...past, ...future];
  const keepTitle = svg.querySelector("title");
  svg.replaceChildren(keepTitle);
  if (!days.length) return;

  const W = Math.max(300, Math.round(svg.getBoundingClientRect().width || 800));
  const H = Math.round(svg.getBoundingClientRect().height || 190);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const narrow = W < 560;
  const padL = 36, padR = narrow ? 6 : 74, padT = 22;
  const axisH = 18;
  // Two stacked charts sharing the day axis: the bill building up on top, temperature below.
  const lineTop = padT, lineBot = Math.round(H * 0.36);
  const tempTop = lineBot + 22, tempBot = H - axisH - 8;
  const n = days.length;
  const cw = (W - padL - padR) / n;
  const x = (i) => padL + i * cw;
  const cx = (i) => x(i) + cw / 2;

  // cumulative bill: base charge (with VAT) plus each day's usage cost
  const base = d.billing.base_charge_krw * 1.1;
  let run = base;
  const cum = days.map((r) => (run += r.approx_usage_krw));
  const scale = d.billing.total_bill_krw / Math.max(1, cum[cum.length - 1]); // absorb rounding
  const cumAdj = cum.map((v) => v * scale);
  const maxC = Math.max(...cumAdj, 1);
  const y = (v) => lineBot - (v / maxC) * (lineBot - lineTop);
  const todayIdx = past.length - 1;

  // temperature scale for the lower chart
  const lows = days.map((r) => Number(r.min_temp_c ?? r.avg_temp_c));
  const highs = days.map((r) => Number(r.max_temp_c ?? r.avg_temp_c));
  const span = Math.max(...highs) - Math.min(...lows);
  const step = span > 22 ? 10 : 5;
  // fit the scale to the data (a little headroom), gridlines stay on round numbers
  const lo = Math.floor(Math.min(...lows) - 1);
  const hi = Math.ceil(Math.max(...highs) + 1);
  const yT = (v) => tempBot - ((v - lo) / Math.max(1, hi - lo)) * (tempBot - tempTop);

  // the temperature line is painted with the isotherm scale along its height
  let grad = "";
  for (let k = 0; k <= 8; k++) {
    const tv = hi - (k / 8) * (hi - lo);
    grad += `<stop offset="${(k / 8).toFixed(3)}" stop-color="${isoColor(tv)}"/>`;
  }
  let s = `<defs><linearGradient id="isoV" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${yT(hi).toFixed(1)}" y2="${yT(lo).toFixed(1)}">${grad}</linearGradient></defs>`;

  // faint guide lines for the cost chart
  for (const f of [0.5, 1]) {
    const gy = y(maxC * f);
    s += `<line x1="${padL}" x2="${W - padR}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}" stroke="rgba(255,255,255,0.10)" stroke-dasharray="2 4"/>`;
  }
  // temperature gridlines and labels; 0°C a little stronger
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
    const gy = yT(v).toFixed(1);
    const zero = v === 0;
    s += `<line x1="${padL}" x2="${W - padR}" y1="${gy}" y2="${gy}" stroke="rgba(255,255,255,${zero ? 0.28 : 0.08})"${zero ? "" : ' stroke-dasharray="2 4"'}/>`;
    s += `<text x="${padL - 6}" y="${(+gy + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#8a8a8a">${v}°</text>`;
  }

  // daily low-to-high range as a soft band
  const rangePath = days.map((r, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)} ${yT(highs[i]).toFixed(1)}`).join(" ") + " " +
    days.map((r, i) => i).reverse().map((i) => `L${cx(i).toFixed(1)} ${yT(lows[i]).toFixed(1)}`).join(" ") + " Z";
  s += `<path d="${rangePath}" fill="rgba(255,255,255,0.07)"/>`;

  // average temperature line, split by data source: recorded solid, forecast dashed, seasonal average dotted
  const style = {
    recorded: 'stroke-width="2.6"',
    forecast: 'stroke-width="2.4" stroke-dasharray="6 5"',
    average: 'stroke-width="2.2" stroke-dasharray="1 5" opacity="0.75"',
  };
  let segStart = 0;
  for (let i = 1; i <= n; i++) {
    if (i === n || days[i].source !== days[segStart].source) {
      const from = Math.max(0, segStart - 1); // join to the previous segment's last point
      const pts = [];
      for (let k = from; k < i; k++) pts.push(`${k === from ? "M" : "L"}${cx(k).toFixed(1)} ${yT(days[k].avg_temp_c).toFixed(1)}`);
      if (pts.length > 1 || i - segStart === 1) {
        s += `<path d="${pts.join(" ")}" fill="none" stroke="url(#isoV)" stroke-linejoin="round" stroke-linecap="round" ${style[days[segStart].source] || style.recorded}/>`;
      }
      segStart = i;
    }
  }
  // small dots on recorded days
  past.forEach((r, i) => {
    if (i === todayIdx) return;
    s += `<circle cx="${cx(i).toFixed(1)}" cy="${yT(r.avg_temp_c).toFixed(1)}" r="${cw > 14 ? 2.6 : 1.8}" fill="${isoColor(r.avg_temp_c)}"/>`;
  });

  // label the coldest and warmest days of the cycle
  const avgs = days.map((r) => Number(r.avg_temp_c));
  const iMin = avgs.indexOf(Math.min(...avgs)), iMax = avgs.indexOf(Math.max(...avgs));
  for (const [i, below] of [[iMin, true], [iMax, false]]) {
    if (i === todayIdx) continue;
    const ly = yT(avgs[i]) + (below ? 16 : -9);
    s += `<text x="${cx(i).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="${isoColor(avgs[i])}">${Math.round(avgs[i])}°</text>`;
  }

  // hit areas: one full-height column per day
  days.forEach((r, i) => {
    s += `<rect class="day" data-i="${i}" x="${x(i).toFixed(1)}" y="0" width="${cw.toFixed(1)}" height="${H}" fill="transparent"/>`;
  });

  // cumulative bill line: solid through today, dashed after
  const pt = (i) => `${cx(i).toFixed(1)} ${y(cumAdj[i]).toFixed(1)}`;
  const startPt = `${(x(0)).toFixed(1)} ${y(base).toFixed(1)}`;
  const pastPath = [startPt, ...past.map((_, i) => pt(i))].map((p, k) => (k ? "L" : "M") + p).join(" ");
  s += `<path d="${pastPath}" fill="none" stroke="#a1ffcb" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (future.length) {
    const futPath = [todayIdx >= 0 ? pt(todayIdx) : startPt, ...future.map((_, k) => pt(past.length + k))].map((p, k) => (k ? "L" : "M") + p).join(" ");
    s += `<path d="${futPath}" fill="none" stroke="#a1ffcb" stroke-width="2" stroke-dasharray="4 4" opacity="0.7" stroke-linecap="round"/>`;
  }

  // selected day: a mint rule and ring (drawn under the today marker)
  s += `<line id="sel" y1="${lineTop}" y2="${tempBot}" stroke="#a1ffcb" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  s += `<circle id="selDot" r="5" fill="none" stroke="#a1ffcb" stroke-width="2" opacity="0"/>`;

  // today marker
  if (todayIdx >= 0) {
    const tx = cx(todayIdx);
    const tT = yT(past[todayIdx].avg_temp_c);
    s += `<line x1="${tx.toFixed(1)}" x2="${tx.toFixed(1)}" y1="${y(cumAdj[todayIdx]).toFixed(1)}" y2="${tempBot}" stroke="rgba(255,255,255,0.55)" stroke-width="1"/>`;
    s += `<circle cx="${tx.toFixed(1)}" cy="${y(cumAdj[todayIdx]).toFixed(1)}" r="4" fill="#ffffff"/>`;
    s += `<circle cx="${tx.toFixed(1)}" cy="${tT.toFixed(1)}" r="5" fill="${isoColor(past[todayIdx].avg_temp_c)}" stroke="#ffffff" stroke-width="2"/>`;
    s += `<text x="${(tx + 9).toFixed(1)}" y="${(tT + 4).toFixed(1)}" font-size="11" font-weight="600" fill="#ffffff">${Math.round(past[todayIdx].avg_temp_c)}°</text>`;
    const lbl = `₩${krw(wx.accrued_to_date_krw)}`;
    const anchor = todayIdx / n > 0.7 ? "end" : "start";
    s += `<text x="${(tx + (anchor === "start" ? 8 : -8)).toFixed(1)}" y="${(y(cumAdj[todayIdx]) - 8).toFixed(1)}" text-anchor="${anchor}" font-size="12" font-weight="600" fill="#ffffff">${esc(t("today"))} ${lbl}</text>`;
  }
  // projected total at the end
  const endY = y(cumAdj[n - 1]);
  if (!narrow) {
    s += `<circle cx="${cx(n - 1).toFixed(1)}" cy="${endY.toFixed(1)}" r="3.5" fill="#232323" stroke="#a1ffcb" stroke-width="1.5"/>`;
    s += `<text x="${W - padR + 8}" y="${(endY + 4).toFixed(1)}" font-size="13" font-weight="600" fill="#ffffff">₩${krw(d.billing.total_bill_krw)}</text>`;
  }

  // date axis
  // Korean dates ("12. 17.") are wider than English ("17/12"), so they get more room.
  const labelW = lang === "ko" ? 64 : 50;
  const every = Math.max(1, Math.ceil(labelW / cw));
  days.forEach((r, i) => {
    if (i % every !== 0 && i !== todayIdx) return;
    if (i !== todayIdx && Math.abs(i - todayIdx) * cw < labelW) return;
    const isToday = i === todayIdx;
    s += `<text x="${cx(i).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="12" ${isToday ? 'font-weight="600" fill="#ffffff"' : 'fill="#a4a4a4"'}>${esc(fmtDate(r.date, { month: "numeric", day: "numeric" }))}</text>`;
  });

  svg.insertAdjacentHTML("beforeend", s);

  // legend scale
  $("scale-bar").style.background = `linear-gradient(90deg, ${[-10, -5, 0, 5, 10, 15, 20, 25].map(isoColor).join(",")})`;

  // interaction: pick a day (pointer, tap, keyboard)
  const pick = (i, fromUser) => {
    const r = days[i];
    if (!r) return;
    if (fromUser) selectedDay = r.date;
    const sel = svg.querySelector("#sel"), dot = svg.querySelector("#selDot");
    const show = i === todayIdx ? "0" : "1";
    sel.setAttribute("x1", cx(i).toFixed(1)); sel.setAttribute("x2", cx(i).toFixed(1)); sel.setAttribute("opacity", show);
    dot.setAttribute("cx", cx(i).toFixed(1)); dot.setAttribute("cy", yT(r.avg_temp_c).toFixed(1)); dot.setAttribute("opacity", show);
    const src = r.source === "recorded" ? t("srcRecorded") : r.source === "forecast" ? t("srcForecast") : t("srcAverage");
    const range = r.min_temp_c != null && r.max_temp_c != null ? ` (${Math.round(r.min_temp_c)}° / ${Math.round(r.max_temp_c)}°)` : "";
    $("day-detail").innerHTML =
      `<b>${esc(fmtDate(r.date, { weekday: "short", month: "short", day: "numeric" }))}</b>` +
      `<span class="tag">${esc(i === todayIdx ? t("today") + " · " + src : src)}</span>` +
      `<span><span class="swatch" style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px;background:${isoColor(r.avg_temp_c)}"></span>${Number(r.avg_temp_c).toFixed(1)}°C${range} · ${Math.round(r.wind_kmh)} km/h</span>` +
      `<span>${esc(t("detailCost", Number(r.total_m3).toFixed(2), krw(r.approx_usage_krw)))}</span>` +
      `<span class="tag">${esc(t("through", krw(cumAdj[i])))}</span>`;
  };
  const idxFromEvent = (e) => {
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    return Math.max(0, Math.min(n - 1, Math.floor((px - padL) / cw)));
  };
  svg.onpointermove = (e) => { if (e.pointerType === "mouse") pick(idxFromEvent(e), false); };
  svg.onpointerleave = () => { const i = days.findIndex((r) => r.date === selectedDay); pick(i >= 0 ? i : Math.max(0, todayIdx), false); };
  svg.onclick = (e) => pick(idxFromEvent(e), true);
  svg.tabIndex = 0;
  svg.onkeydown = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    let i = days.findIndex((r) => r.date === selectedDay);
    if (i < 0) i = Math.max(0, todayIdx);
    pick(Math.max(0, Math.min(n - 1, i + (e.key === "ArrowRight" ? 1 : -1))), true);
  };
  const keep = days.findIndex((r) => r.date === selectedDay);
  pick(keep >= 0 ? keep : Math.max(0, todayIdx), false);
}

function renderAdvice(plan) {
  if (!plan) return;
  const lows = (plan.days || []).map((d) => d.min_c), highs = (plan.days || []).map((d) => d.max_c);
  $("week-meta").textContent = lows.length ? `${Math.round(Math.min(...lows))}° / ${Math.round(Math.max(...highs))}°` : "";
  const toneTemp = { cold: -6, wind: 15, mild: 10 };
  $("advice").innerHTML = (plan.actions || []).map((a) => `
    <li><span class="tag" style="--c:${isoColor(toneTemp[a.tone] ?? 10)}"><i></i>${esc(lang === "ko" ? a.badge_ko : a.badge_en)}</span>
    <span>${esc(lang === "ko" ? a.text_ko : a.text_en)}</span></li>`).join("");
}

function renderTips(d) {
  const recs = Array.isArray(d.recommendations) ? d.recommendations : [];
  const best = d.combined_savings_krw || Math.max(0, ...recs.map((r) => r.savings_krw || 0));
  $("save-total").textContent = best > 0 ? t("upTo", krw(best)) : "";
  const box = $("tips");
  if (!recs.length) { box.innerHTML = `<li class="empty">${esc(t("noTips"))}</li>`; return; }
  box.innerHTML = recs.map((tip, i) => {
    const title = lang === "ko" ? tip.title_ko : tip.title_en;
    const note = lang === "ko" ? tip.note_ko || tip.note_en : tip.note_en;
    const label = lang === "ko" ? tip.label_ko : tip.label_en;
    return `<li>
      <span class="t">${esc(title)}</span>${tip.savings_krw > 0 ? `<span class="amt">−₩${krw(tip.savings_krw)}</span>` : "<span></span>"}
      <span class="n">${esc(note)}</span>
      ${label && tip.action_payload ? `<button type="button" class="link-ink act" data-tip="${i}">${esc(label)}</button>` : ""}
    </li>`;
  }).join("");
  box.querySelectorAll("button[data-tip]").forEach((b) => b.addEventListener("click", () => applyTip(recs[Number(b.dataset.tip)])));
}

function applyTip(tip) {
  const p = tip && tip.action_payload;
  if (!p) return;
  if (p.boiler_mode) setMode(p.boiler_mode);
  if (typeof p.use_schedule === "boolean") setSchedule(p.use_schedule);
  if (typeof p.target_temp_c === "number") $("target_temp_c").value = String(p.target_temp_c);
  if (typeof p.ondol_temp_c === "number") $("ondol_temp_c").value = String(p.ondol_temp_c);
  if (p.schedule) writeSchedule(p.schedule);
  syncPanels();
  toast(t("applied"));
  userChanged();
}

function renderSweep(s) {
  const box = $("sens");
  const pts = s.points || [];
  if (!pts.length) { box.innerHTML = ""; return; }
  const max = Math.max(...pts.map((p) => p.bill_krw));
  let cur = 0;
  pts.forEach((p, i) => { if (Math.abs(p.value - s.current) < Math.abs(pts[cur].value - s.current)) cur = i; });
  box.innerHTML = pts.map((p, i) => {
    const h = Math.max(4, (p.bill_krw / max) * 100);
    const k = p.bill_krw >= 100000 ? Math.round(p.bill_krw / 1000) + "k" : (p.bill_krw / 1000).toFixed(1) + "k";
    return `<button type="button" aria-pressed="${i === cur}" data-i="${i}" aria-label="${esc(p.label)}: ₩${krw(p.bill_krw)}">
      <span class="v">₩${k}</span><span class="b" style="height:calc(${h.toFixed(0)}% - 36px)"></span><span class="x">${esc(p.label)}</span></button>`;
  }).join("");
  box.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => applySweep(s, pts[Number(b.dataset.i)])));
  const a = pts[Math.max(0, cur - 1)], c = pts[Math.min(pts.length - 1, cur + 1)];
  const dv = c.value - a.value;
  const per = dv ? (c.bill_krw - a.bill_krw) / dv : 0;
  let note = s.mode === "away" ? t("perMin", krw(per * 10)) : t("perDeg", krw(per));
  if (s.mode === "schedule") note += " " + t("schedShift");
  $("sens-note").textContent = note + " " + t("tapApply");
  $("sens-meta").textContent = { indoor_temp: t("unitTemp"), ondol_water: t("unitWater"), away: t("unitMin"), schedule: t("unitShift") }[s.mode] || "";
}

function applySweep(s, p) {
  if (s.mode === "ondol_water") $("ondol_temp_c").value = String(p.value);
  else if (s.mode === "away") $("away_interval_min").value = String(p.value);
  else if (s.mode === "schedule") {
    const sched = readSchedule();
    for (const b of BLOCKS) if (sched[b.id]) sched[b.id].temp_c = Math.max(15, Math.min(30, sched[b.id].temp_c + p.value));
    writeSchedule(sched);
  } else $("target_temp_c").value = String(p.value);
  toast(t("applied"));
  userChanged();
}

function renderLog(ledger) {
  const rows = [...(ledger || [])].reverse();
  $("log").innerHTML = rows.length ? rows.map((r) => `
    <tr><td>${esc(fmtDate(r.date, { month: "numeric", day: "numeric", weekday: "short" }))}</td>
    <td><span class="swatch" style="background:${isoColor(r.avg_temp_c)}"></span>${Number(r.avg_temp_c).toFixed(1)}°</td>
    <td>${Math.round(r.wind_kmh)} km/h</td><td>${Number(r.total_m3).toFixed(2)} m³</td><td>₩${krw(r.approx_usage_krw)}</td></tr>`).join("")
    : `<tr><td colspan="5" class="empty">${esc(t("emptyLog"))}</td></tr>`;
}

// ---------- exports ----------
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t("copied")); } catch (_) { toast(t("copyFail")); }
}
function exportCsv() {
  const wx = latest?.weather_tracker;
  const rows = [...(wx?.daily_ledger || []).map((r) => ({ ...r, source: "recorded" })), ...(wx?.projection_ledger || [])];
  if (!rows.length) return;
  const head = ["date", "source", "avg_temp_c", "min_temp_c", "max_temp_c", "wind_kmh", "heating_m3", "hot_water_m3", "total_m3", "approx_usage_krw"];
  const csv = [head.join(","), ...rows.map((r) => head.map((h) => r[h] ?? "").join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = `gas-cycle-${wx.billing_start_date}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(t("csvDone"));
}

// ---------- presets ----------
const PRESETS = {
  oneroom: { building_type: "oneroom", area_pyeong: 7, household_size: 1, orientation: "north_ground", stove_type: "induction",
    boiler_mode: "indoor_temp", use_schedule: false, target_temp_c: 22, heating_hours_per_day: 12, is_top_or_corner_unit: true, is_older_building: true },
  wfh: { building_type: "officetel", area_pyeong: 12, household_size: 1, orientation: "south", stove_type: "induction",
    boiler_mode: "ondol_water", use_schedule: false, ondol_temp_c: 55, heating_hours_per_day: 18, is_top_or_corner_unit: false, is_older_building: false },
  family: { building_type: "apartment", area_pyeong: 32, household_size: 4, orientation: "south", stove_type: "gas",
    boiler_mode: "indoor_temp", use_schedule: true, is_top_or_corner_unit: false, is_older_building: false,
    schedule: { morning: { temp_c: 22, active: true }, daytime: { temp_c: 19, active: true }, evening: { temp_c: 22.5, active: true }, night: { temp_c: 20.5, active: true } } },
};

// ---------- disclosure helpers ----------
function bindDisclosure(btnId, bodyId) {
  const btn = $(btnId), body = $(bodyId);
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    body.hidden = !open;
  });
}
function setRail(open, focus = false) {
  $("rail-toggle").setAttribute("aria-expanded", String(open));
  $("rail-body").hidden = !open;
  if (open && focus) $("preset").focus({ preventScroll: true });
}

// ---------- wiring ----------
function init() {
  renderSchedule();
  const hadState = loadInitial();
  setLanguage(lang, { push: false });
  syncPanels();
  // On narrow screens the settings fold away once the user has set them up.
  // First visit: open the settings so the estimate starts from the user's home.
  setRail(!hadState);

  document.querySelectorAll("#mode-seg button").forEach((b) => b.addEventListener("click", () => { setMode(b.dataset.mode); userChanged(); }));
  document.querySelectorAll("#sched-seg button").forEach((b) => b.addEventListener("click", () => { setSchedule(b.dataset.sched === "1"); userChanged(); }));
  $("preset").addEventListener("change", () => {
    const p = PRESETS[$("preset").value];
    if (!p) return;
    applyState(p);
    queue();
  });
  document.querySelectorAll("#rail-body input, #rail-body select").forEach((n) => {
    if (n.id === "preset" || n.closest("#panel-schedule")) return;
    n.addEventListener("input", () => {
      delete n.dataset.auto;
      if (n.id === "region") syncTariffPlaceholders();
      userChanged();
    });
  });
  $("budget").addEventListener("input", () => { save(); if (latest) renderBudget(latest); });

  $("rail-toggle").addEventListener("click", () => setRail($("rail-toggle").getAttribute("aria-expanded") !== "true", true));
  $("btn-close-drawer").addEventListener("click", () => { setRail(false); $("rail-toggle").focus(); });

  $("btn-reset-tariff").addEventListener("click", () => { for (const f of TARIFF_FIELDS) $(f).value = ""; userChanged(); });
  $("btn-retry").addEventListener("click", run);
  $("lang-en").addEventListener("click", () => setLanguage("en"));
  $("lang-ko").addEventListener("click", () => setLanguage("ko"));
  $("btn-csv").addEventListener("click", exportCsv);
  $("btn-link").addEventListener("click", () => {
    const enc = btoa(unescape(encodeURIComponent(JSON.stringify(collectState()))));
    copyText(`${location.origin}${lang === "ko" ? "/ko" : "/"}?cfg=${encodeURIComponent(enc)}`);
  });
  $("btn-summary").addEventListener("click", () => {
    if (!latest) return;
    const top = (latest.recommendations || []).find((r) => r.savings_krw > 0);
    copyText(t("summary", {
      bill: krw(latest.billing.total_bill_krw), m3: Number(latest.estimated_m3).toFixed(1), acc: krw(latest.weather_tracker.accrued_to_date_krw),
      tip: top ? (lang === "ko" ? top.title_ko : top.title_en) : "", save: top ? krw(top.savings_krw) : "",
    }));
  });

  let rz = null;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => latest && renderBand(latest), 120); });

  run();
}

init();
