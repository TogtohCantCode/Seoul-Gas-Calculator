const blocks = ["morning", "daytime", "evening", "night"];
const STORAGE_KEY = "kr_gas_saver_v3";

const REGION_DEFAULTS = {
  seoul: { rate: "22.5268", base: "1250" },
  gyeonggi: { rate: "22.6226", base: "1250" },
  incheon: { rate: "22.5084", base: "1000" },
};

const I18N = {
  en: {
    eyebrow: "Capital Area Thermal Physics + 14-Day Live Forecast",
    heroTitle: "Calculate your gas bill. Keep your home warm.",
    heroSub: "Tracks daily temperatures and wind speeds from your billing start date, projects your full-cycle bill, and simulates real KRW savings without freezing.",
    presetOneroom: "Oneroom · Cold",
    presetWfh: "WFH · Ondol 58°C",
    presetApt: "Apartment · 3 Residents",
    step01: "Billing Cycle & Home Profile",
    lblRegion: "Region & Tariff",
    lblStart: "Billing Cycle Start Date",
    lblDays: "Cycle Length (Days)",
    lblMonth: "Fallback Month (Day 15+)",
    lblHousing: "Housing Type",
    lblArea: "Floor Area (pyeong)",
    lblPeople: "Household Size",
    lblOrient: "Sun Exposure & Floor",
    lblStove: "Cooking Stove",
    chkCorner: "Top / Corner Unit",
    chkOlder: "Older Building",
    tariffSummary: "City gas tariff and calorific value adjustment (from your bill)",
    step02: "Boiler Mode & Temperature Control",
    step03: "Coming 7-Day Forecast Action Plan",
    fcstPill: "NEXT 7 DAYS",
    lblBoilerMode: "Boiler Control Mode",
    btnConst: "Constant Temp Slider",
    btnSched: "24h Temp Schedule",
    lblTargetTemp: "Target Indoor Temperature",
    lblOndolTemp: "Floor Heating Water Temperature",
    lblAwayPattern: "Interval Heating Pattern",
    lblDuration: "Active Heating Duration",
    projTitle: "Projected Full-Cycle Bill",
    kvTemp: "Elapsed Avg Temp & Wind",
    kvHdd: "Cumulative HDD & Fcst",
    optTitle: "Smart Warmth & Savings Optimizer",
    shareBtn: "Copy Plan",
    linkBtn: "Copy Link",
    copied: "Copied!",
    wxTitle: "Cycle-to-Date Weather & Daily Log",
    waking: "Waking weather & thermal engine...",
    optimized: "OPTIMIZED",
    optEmpty: "Your settings are already well-tuned for warmth and low gas usage.",
    pageTitle: "Seoul Gas Calculator: Save on heating bills while staying warm",
    pageDescription: "Track daily temperatures from your billing start date, project your full-cycle gas bill, and simulate real KRW savings while staying warm.",
    skipContent: "Skip to content",
    brand: "Seoul Gas Calculator",
    navHow: "How it works",
    navCalculator: "Calculator",
    navForecast: "Forecast",
    navSavings: "Savings",
    startCalculating: "Start calculating",
    heroTitle: "Calculate your gas bill.<br>Keep your home warm.",
    factWeather: "Live weather",
    factWeatherDetail: "14-day forecast + history",
    factModes: "3 boiler modes",
    factModesDetail: "Indoor, Floor Heating, Away timer",
    factSavings: "Smart savings",
    factSavingsDetail: "Warmth-safe adjustments",
    previewCycle: "Seoul Gas Calculator · November Cycle",
    previewDashboard: "Dashboard",
    previewProfile: "Profile",
    previewForecast: "Forecast",
    previewSavings: "Savings",
    previewBill: "Projected Bill",
    cycleUnit: "/ cycle",
    totalM3: "m³ total",
    breakdown: "Breakdown",
    heating: "Heating",
    waterCook: "Water & Cook",
    forecast7Day: "7-Day Forecast",
    syncActive: "Sync active",
    previewColdDay: "Fri 15th",
    previewColdText: "drops to -3°C",
    previewPauseHeating: "Pause daytime heating Mon 18th",
    calcTitle: 'Interactive Calculator. <span class="muted">Enter your home profile.</span>',
    regionLabel: "Region",
    regionSeoul: "Seoul",
    regionGyeonggi: "Gyeonggi",
    regionIncheon: "Incheon",
    cycleStart: "Cycle Start",
    housingType: "Housing Type",
    housingOneroom: "Studio",
    housingOfficetel: "Officetel",
    housingVilla: "Villa",
    housingApartment: "Apartment",
    areaLabel: "Area (pyeong)",
    boilerSettings: "Boiler Settings",
    modeIndoor: "Indoor Thermostat",
    modeOndol: "Floor Heating Water",
    modeAway: "Away/Interval",
    targetTemp: "Target Temp",
    waterTemp: "Water Temp",
    cornerUnit: "Corner Unit",
    oldBuilding: "Old Building",
    projectedBill: "Projected Full Bill",
    cycleBreakdown: "Cycle Breakdown",
    averageTemp: "Avg Temp",
    accrued: "Accrued",
    weatherTitle: 'Weather & Usage History. <span class="muted">Daily tracking.</span>',
    dailyTemperatureTrack: "Daily Temperature Track",
    dailyLedger: "Daily Ledger",
    savingsTitle: 'Optimization Plan. <span class="muted">Cut costs, stay warm.</span>',
    forecastAction: "7-Day Forecast Action",
    footerTagline: "Built for efficiency. Powered by real KMA weather data.",
    menu: "Menu",
    mainNavigation: "Main navigation",
    heroArtLabel: "Seoul Gas Calculator dashboard preview",
    // New keys for enhanced UI
    orientationLabel: "Orientation",
    householdSizeLabel: "Household Size",
    orientationEastWest: "East/West",
    orientationSouth: "South",
    orientationNorthGround: "North/Ground",
    householdSize1: "1 person",
    householdSize2: "2 people",
    householdSize3: "3 people",
    householdSize4: "4 people",
    householdSize5: "5+ people",
  },
  ko: {
    eyebrow: "수도권 난방 열역학 + 14일 실시간 기상 예보",
    heroTitle: "도시가스 요금을 계산하고, 따뜻한 집을 유지하세요.",
    heroSub: "검침 시작일부터 오늘까지의 기온·풍속과 14일 예보를 반영해 이번 달 예상 요금을 계산하고, 추위 없이 아낄 수 있는 맞춤 절약액을 시뮬레이션합니다.",
    presetOneroom: "원룸 · 한파 모드",
    presetWfh: "재택근무 · 온돌 58°C",
    presetApt: "아파트 · 3인 가구",
    step01: "검침 주기 및 주거 환경 설정",
    lblRegion: "지역 (도시가스 요금)",
    lblStart: "검침 시작일 (당월 기준)",
    lblDays: "청구 주기 (일)",
    lblMonth: "예보 이후 기준 월 (15일+)",
    lblHousing: "주거 형태",
    lblArea: "전용 면적 (평)",
    lblPeople: "거주 인원 (명)",
    lblOrient: "채광 및 층수",
    lblStove: "주방 화구",
    chkCorner: "탑층 / 코너 세대",
    chkOlder: "노후 건물 (단열 취약)",
    tariffSummary: "도시가스 단가 및 평균열량 직접 수정 (고지서 기준)",
    step02: "보일러 난방모드 및 온도 설정",
    step03: "향후 7일 기상예보 맞춤 행동 가이드",
    fcstPill: "향후 7일 예보",
    lblBoilerMode: "보일러 제어 방식",
    btnConst: "일정 온도 유지",
    btnSched: "24시간 온도 스케줄",
    lblTargetTemp: "희망 실내온도",
    lblOndolTemp: "온돌 난방수 온도",
    lblAwayPattern: "예약 가동 간격",
    lblDuration: "일일 난방 가동 시간",
    projTitle: "이번 주기 예상 도시가스 청구액",
    kvTemp: "경과 평균 기온 · 풍속",
    kvHdd: "누적 난방도일 · 예보",
    optTitle: "따뜻함 유지 + 가스비 절약 시뮬레이터",
    shareBtn: "절약 계획 복사",
    linkBtn: "링크 복사",
    copied: "복사 완료!",
    wxTitle: "검침일 이후 일별 기온 및 추정 사용량",
    waking: "날씨 및 난방 엔진 연결 중...",
    optimized: "최적화 완료",
    optEmpty: "현재 설정은 따뜻함과 가스 사용량의 균형이 잘 맞습니다.",
    pageTitle: "서울 도시가스 계산기 | 따뜻하게 지내며 난방비 절약하기",
    pageDescription: "검침 시작일부터 기온과 풍속을 추적해 이번 청구 주기의 도시가스 요금을 예측하고, 따뜻함을 유지하며 절약할 수 있는 방법을 확인하세요.",
    skipContent: "본문으로 건너뛰기",
    brand: "서울 도시가스 계산기",
    navHow: "이용 방법",
    navCalculator: "요금 계산",
    navForecast: "날씨 예보",
    navSavings: "절약 방법",
    startCalculating: "계산 시작하기",
    heroTitle: "도시가스 요금을 계산하고,<br>따뜻한 집을 유지하세요.",
    heroSub: "검침 시작일부터 기온과 풍속을 추적해 이번 주기 전체 요금을 예측하고, 추위 걱정 없이 절약할 수 있는 방법을 확인하세요. 서울·경기·인천 지역을 지원합니다.",
    factWeather: "실시간 날씨",
    factWeatherDetail: "과거 기록 및 14일 예보",
    factModes: "보일러 모드 3가지",
    factModesDetail: "실내온도·온돌·외출/예약",
    factSavings: "똑똑한 절약",
    factSavingsDetail: "따뜻함을 지키는 설정 제안",
    previewCycle: "서울 도시가스 계산기 · 11월 청구 주기",
    previewDashboard: "대시보드",
    previewProfile: "주거 정보",
    previewForecast: "날씨 예보",
    previewSavings: "절약 정보",
    previewBill: "예상 요금",
    cycleUnit: "/ 주기",
    totalM3: "총 사용량(m³)",
    breakdown: "요금 구성",
    heating: "난방",
    waterCook: "온수 및 취사",
    forecast7Day: "7일 예보",
    syncActive: "동기화 중",
    previewColdDay: "15일 금요일",
    previewColdText: "최저 -3°C 예상",
    previewPauseHeating: "18일 월요일 낮 난방 잠시 끄기",
    calcTitle: '요금 계산기. <span class="muted">주거 환경을 입력하세요.</span>',
    regionLabel: "지역",
    regionSeoul: "서울",
    regionGyeonggi: "경기",
    regionIncheon: "인천",
    cycleStart: "검침 시작일",
    housingType: "주거 형태",
    housingOneroom: "원룸",
    housingOfficetel: "오피스텔",
    housingVilla: "빌라",
    housingApartment: "아파트",
    areaLabel: "면적 (평)",
    boilerSettings: "보일러 설정",
    modeIndoor: "실내온도 모드",
    modeOndol: "온돌 난방수 모드",
    modeAway: "외출/예약 모드",
    targetTemp: "희망 실내온도",
    waterTemp: "난방수 온도",
    cornerUnit: "탑층 또는 코너 세대",
    oldBuilding: "노후 건물",
    projectedBill: "이번 주기 예상 요금",
    cycleBreakdown: "요금 구성",
    averageTemp: "평균 기온",
    accrued: "현재까지 누적",
    weatherTitle: '날씨 및 사용량 기록. <span class="muted">일별 추이</span>',
    dailyTemperatureTrack: "일별 기온 추이",
    dailyLedger: "일별 사용 기록",
    savingsTitle: '절약 계획. <span class="muted">따뜻함은 지키고 요금은 낮추세요.</span>',
    forecastAction: "향후 7일 실천 가이드",
    footerTagline: "효율적인 난방을 위한 계산기입니다. 기상청 실측 자료를 활용합니다.",
    menu: "메뉴",
    mainNavigation: "주 메뉴",
    heroArtLabel: "서울 도시가스 계산기 대시보드 미리 보기",
    // New keys for enhanced UI
    orientationLabel: "방향",
    householdSizeLabel: "거주 인원",
    orientationEastWest: "동/서",
    orientationSouth: "남",
    orientationNorthGround: "북/지상",
    householdSize1: "1명",
    householdSize2: "2명",
    householdSize3: "3명",
    householdSize4: "4명",
    householdSize5: "5명 이상",
  },
};

let currentLang = window.location.pathname === "/ko" ? "ko" : "en";
let useSchedule = false;
let debounceTimer = null;
let inflightController = null;
let latestResponse = null;
let latestRecommendations = null;

const el = (id) => document.getElementById(id);
const valueOf = (id, fallback) => (el(id) ? el(id).value : fallback);

function setLanguage(lang) {
  currentLang = lang === "ko" ? "ko" : "en";
  document.documentElement.lang = currentLang;
  el("lang-en").classList.toggle("active", currentLang === "en");
  el("lang-ko").classList.toggle("active", currentLang === "ko");

  const dict = I18N[currentLang];
  document.title = dict.pageTitle;
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = dict.pageDescription;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (dict[key]) node.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((node) => {
    const key = node.dataset.i18nHtml;
    if (dict[key]) node.innerHTML = dict[key];
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    const key = node.dataset.i18nAriaLabel;
    if (dict[key]) node.setAttribute("aria-label", dict[key]);
  });

  if (latestResponse) {
    renderForecastPlan(latestResponse.forecast_plan);
    renderRecommendations(latestResponse);
    renderHeroPreview(latestResponse);
  }
  saveStateToBrowser();
}

function switchLanguage(lang) {
  if (lang === currentLang) return;
  saveStateToBrowser();
  window.location.assign(lang === "ko" ? "/ko" : "/");
}

function syncBoilerModeUI() {
  const mode = el("boiler_mode").value;
  el("panel-ondol").style.display = mode === "ondol_water" ? "block" : "none";
  el("panel-indoor-slider").style.display = mode === "indoor_temp" ? "block" : "none";
}

function collectState() {
  const schedule = {};
  for (const b of blocks) {
    const temp = el("temp-" + b);
    const active = el("act-" + b);
    if (temp && active) {
      schedule[b] = { temp_c: parseFloat(temp.value), active: active.checked };
    }
  }
  return {
    region: valueOf("region", "seoul"),
    billing_start_date: valueOf("billing_start_date", ""),
    billing_cycle_days: valueOf("billing_cycle_days", "30"),
    month: valueOf("month", "nov"),
    building_type: valueOf("building_type", "oneroom"),
    area_pyeong: valueOf("area_pyeong", "8"),
    household_size: valueOf("household_size", "1"),
    orientation: valueOf("orientation", "east_west"),
    stove_type: valueOf("stove_type", "gas"),
    boiler_mode: valueOf("boiler_mode", "indoor_temp"),
    ondol_temp_c: parseFloat(valueOf("ondol_temp_c", "60")),
    away_interval_min: parseFloat(valueOf("away_interval_min", "20")),
    away_cycle_hours: parseFloat(valueOf("away_cycle_hours", "3")),
    is_top_or_corner_unit: el("is_top_or_corner_unit").checked,
    is_older_building: el("is_older_building").checked,
    target_temp_c: parseFloat(valueOf("target_temp_c", "22")),
    heating_hours_per_day: parseFloat(valueOf("heating_hours_per_day", "12")),
    use_schedule: valueOf("boiler_mode", "indoor_temp") === "indoor_temp" ? useSchedule : false,
    schedule,
  };
}

function applyState(state) {
  if (!state || typeof state !== "object") return;
  const fields = [
    "region", "billing_start_date", "billing_cycle_days", "month",
    "building_type", "area_pyeong", "household_size", "orientation",
    "stove_type", "boiler_mode", "ondol_temp_c", "away_interval_min",
    "away_cycle_hours", "target_temp_c", "heating_hours_per_day",
    "unit_rate_krw_per_mj", "base_charge_krw", "avg_calorific_mj_per_m3",
    "correction_factor",
  ];
  for (const key of fields) {
    if (state[key] !== undefined && el(key)) {
      el(key).value = String(state[key]);
    }
  }
  if (el("is_top_or_corner_unit") && typeof state.is_top_or_corner_unit === "boolean") {
    el("is_top_or_corner_unit").checked = state.is_top_or_corner_unit;
  }
  if (el("is_older_building") && typeof state.is_older_building === "boolean") {
    el("is_older_building").checked = state.is_older_building;
  }
  if (typeof state.use_schedule === "boolean" && el("btn-sched") && el("btn-const")) {
    useSchedule = state.use_schedule;
    el("btn-sched").classList.toggle("active", useSchedule);
    el("btn-const").classList.toggle("active", !useSchedule);
  }
  if (state.schedule && typeof state.schedule === "object") {
    for (const b of blocks) {
      if (state.schedule[b] && el("act-" + b) && el("temp-" + b)) {
        el("act-" + b).checked = Boolean(state.schedule[b].active);
        el("temp-" + b).value = String(state.schedule[b].temp_c);
      }
    }
  }
}

function saveStateToBrowser() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectState()));
  } catch (_) {}
}

function loadInitialState() {
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get("cfg");
  if (encoded) {
    try {
      const decoded = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      applyState(decoded);
      return;
    } catch (_) {}
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) applyState(JSON.parse(saved));
  } catch (_) {}
}

function applyRecommendation(index) {
  const tip = latestRecommendations ? latestRecommendations[index] : null;
  if (!tip || !tip.action_payload) return;
  const p = tip.action_payload;

  if (p.boiler_mode) el("boiler_mode").value = p.boiler_mode;
  if (typeof p.use_schedule === "boolean" && el("btn-sched") && el("btn-const")) {
    useSchedule = p.use_schedule;
    el("btn-sched").classList.toggle("active", useSchedule);
    el("btn-const").classList.toggle("active", !useSchedule);
  }
  if (typeof p.target_temp_c === "number") el("target_temp_c").value = String(p.target_temp_c);
  if (typeof p.ondol_temp_c === "number") el("ondol_temp_c").value = String(p.ondol_temp_c);
  if (p.schedule && typeof p.schedule === "object") {
    for (const b of blocks) {
      if (p.schedule[b] && el("act-" + b) && el("temp-" + b)) {
        el("act-" + b).checked = Boolean(p.schedule[b].active);
        el("temp-" + b).value = String(p.schedule[b].temp_c);
      }
    }
  }
  syncBoilerModeUI();
  scheduleUpdate();
}

function renderForecastPlan(plan) {
  if (!plan || !Array.isArray(plan.days)) return;
  const strip = el("fcst-strip");
  const list = el("fcst-actions");

  if (strip) strip.innerHTML = plan.days
    .map((d) => {
      const dayName = currentLang === "ko" ? d.day_ko : d.day_en;
      return `
      <div class="fcst-day ${d.regime}" style="background:var(--p-surface);border:1px solid var(--p-border);border-radius:8px;padding:12px 8px;text-align:center;">
        <div class="fcst-dow" style="font-size:13px;font-weight:700;color:var(--p-ink);">${dayName} <span style="display:block;font-family:var(--font-mono);font-size:11px;font-weight:500;color:var(--p-muted);">${d.date}</span></div>
        <div class="fcst-temps" style="font-family:var(--font-mono);font-size:13px;color:var(--p-muted);margin-top:4px;">${Math.round(d.min_c)}° / <strong>${Math.round(d.max_c)}°</strong></div>
        <div class="fcst-wind" style="font-family:var(--font-mono);font-size:11px;color:var(--p-muted);margin-top:2px;">${Math.round(d.wind_kmh)}km/h</div>
      </div>
    `
    })
    .join("");

  if (list) list.innerHTML = (plan.actions || [])
    .map((act) => {
      const badge = currentLang === "ko" ? act.badge_ko : act.badge_en;
      const text = currentLang === "ko" ? act.text_ko : act.text_en;
      const toneClass = act.tone || "mild";
      const toneColors = {
        cold: { bg: "#EFF6FF", border: "#BFDBFE", color: "#1D4ED8" },
        wind: { bg: "#FFFBEB", border: "#FDE68A", color: "#B45309" },
        mild: { bg: "#F0FDF4", border: "#BBF7D0", color: "#15803D" },
      };
      const tc = toneColors[toneClass] || toneColors.mild;
      return `
      <div class="fcst-action-item" style="display:flex;align-items:flex-start;gap:10px;background:var(--p-surface);border:1px solid var(--p-border);border-radius:8px;padding:12px 14px;font-size:14px;line-height:1.5;color:var(--p-ink);">
        <span class="fcst-tag" style="font-family:var(--font-mono);font-size:11px;font-weight:800;padding:4px 10px;border-radius:6px;white-space:nowrap;flex-shrink:0;margin-top:2px;background:${tc.bg};border:1px solid ${tc.border};color:${tc.color};">${badge}</span>
        <span class="fcst-text">${text}</span>
      </div>
    `
    })
    .join("");
}

function renderRecommendations(data) {
  const recs = Array.isArray(data.recommendations) ? data.recommendations : [];
  latestRecommendations = recs;
  const list = el("savings-list");
  const badge = el("max-save-badge");
  const banner = el("combined-banner");
  const alertBox = el("shock-alert");
  const dict = I18N[currentLang];

  if (alertBox && data.shock_alert) {
    alertBox.style.display = "block";
    alertBox.textContent = currentLang === "ko" ? data.shock_alert.ko : data.shock_alert.en;
  } else if (alertBox) {
    alertBox.style.display = "none";
  }

  if (recs.length === 0) {
    if (badge) badge.textContent = dict.optimized;
    if (banner) banner.style.display = "none";
    list.innerHTML = `<div style="font-size:14px;color:var(--p-muted);background:var(--p-surface);border:1px solid var(--p-border);padding:16px;border-radius:8px;">${dict.optEmpty}</div>`;
    return;
  }

  const combined = Number(data.combined_savings_krw || recs[0].savings_krw);
  if (badge) badge.textContent =
    currentLang === "ko"
      ? `최대 ₩${combined.toLocaleString("ko-KR")} 절약`
      : `SAVE UP TO ₩${combined.toLocaleString("ko-KR")}`;

  if (banner) banner.style.display = "block";
  if (banner) banner.innerHTML =
    currentLang === "ko"
      ? `아래 절약 팁을 함께 적용하면 이번 주기 예상 요금을 최대 <strong>₩${combined.toLocaleString("ko-KR")}</strong> 줄일 수 있습니다.`
      : `Combining these warmth-safe adjustments can cut up to <strong>₩${combined.toLocaleString("ko-KR")}</strong> off this cycle.`;

  list.innerHTML = recs
    .map((tip, idx) => {
      const title = currentLang === "ko" ? tip.title_ko : tip.title_en;
      const note = currentLang === "ko" ? tip.note_ko || tip.note_en : tip.note_en;
      const btnLabel = currentLang === "ko" ? tip.label_ko : tip.label_en;
      const cycleUnit = currentLang === "ko" ? "/주기" : "/cycle";
      return `
      <div class="tip-card" style="background:var(--p-surface);border:1px solid var(--p-border);border-left:3px solid var(--p-action);border-radius:8px;padding:16px 18px;margin-bottom:12px;">
        <div class="tip-top" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div class="tip-title" style="font-size:15px;font-weight:700;color:var(--p-ink);line-height:1.35;">${title}</div>
          ${tip.savings_krw > 0 ? `<span class="tip-save" style="font-family:var(--font-mono);font-size:14px;font-weight:800;color:var(--p-action);white-space:nowrap;">-₩${Number(tip.savings_krw).toLocaleString("ko-KR")}${cycleUnit}</span>` : ""}
        </div>
        <div class="tip-note" style="font-size:14px;color:var(--p-muted);margin-top:8px;line-height:1.5;">${note}</div>
        ${btnLabel ? `<button type="button" class="tip-apply-btn" data-tip-idx="${idx}" style="margin-top:10px;background:#fff;border:1px solid var(--p-border);color:var(--p-action);font-size:13px;font-weight:700;padding:8px 14px;border-radius:6px;cursor:pointer;">${btnLabel}</button>` : ""}
      </div>
    `
    })
    .join("");

  list.querySelectorAll(".tip-apply-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyRecommendation(Number(btn.dataset.tipIdx)));
  });
}

function applyPreset(name) {
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.preset === name));
  const setIf = (id, val) => { const node = el(id); if (node) node.value = val; };
  const checkIf = (id, val) => { const node = el(id); if (node) node.checked = val; };
  if (name === "oneroom_jan") {
    setIf("month", "jan");
    setIf("building_type", "oneroom");
    setIf("area_pyeong", "8");
    setIf("household_size", "1");
    setIf("orientation", "east_west");
    setIf("stove_type", "induction");
    setIf("boiler_mode", "indoor_temp");
    setIf("target_temp_c", "22");
    setIf("heating_hours_per_day", "12");
    checkIf("is_top_or_corner_unit", true);
    checkIf("is_older_building", false);
  } else if (name === "wfh_balanced") {
    setIf("month", "dec");
    setIf("building_type", "officetel");
    setIf("area_pyeong", "14");
    setIf("household_size", "1");
    setIf("orientation", "south");
    setIf("stove_type", "induction");
    setIf("boiler_mode", "ondol_water");
    setIf("ondol_temp_c", "58");
    setIf("heating_hours_per_day", "18");
    checkIf("is_top_or_corner_unit", false);
    checkIf("is_older_building", false);
  } else if (name === "apt_family") {
    setIf("month", "jan");
    setIf("building_type", "apartment");
    setIf("area_pyeong", "26");
    setIf("household_size", "3");
    setIf("orientation", "south");
    setIf("stove_type", "gas");
    setIf("boiler_mode", "indoor_temp");
    setIf("target_temp_c", "22.5");
    setIf("heating_hours_per_day", "14");
    checkIf("is_top_or_corner_unit", false);
    checkIf("is_older_building", true);
  }
  syncBoilerModeUI();
  scheduleUpdate();
}

const fmtDay = (dateStr) => {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(currentLang === 'ko' ? 'ko-KR' : 'en-GB', { day: 'numeric', month: 'short' });
  } catch (_) {
    return dateStr;
  }
};

function renderWeatherChart(dailyLedger, forecastDays = []) {
  const svg = el("temp-chart");
  if (!Array.isArray(dailyLedger) || dailyLedger.length === 0) {
    svg.innerHTML = "";
    return;
  }
  const w = 420, h = 180, padX = 28, padY = 22;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const combined = [
    ...dailyLedger.map(d => ({ date: d.date, temp: Number(d.avg_temp_c), type: 'past' })),
    ...forecastDays.map(d => ({ date: d.full_date, temp: Number(d.avg_c), type: 'future' }))
  ];

  const temps = combined.map((d) => d.temp);
  const minT = Math.min(-10, Math.floor(Math.min(...temps) - 2));
  const maxT = Math.max(15, Math.ceil(Math.max(...temps) + 2));

  const xFor = (i) =>
    combined.length === 1 ? padX + innerW / 2 : padX + (i / (combined.length - 1)) * innerW;
  const yFor = (t) => padY + innerH - ((t - minT) / Math.max(1, maxT - minT)) * innerH;

  const pts = combined.map((d, i) => ({
    x: xFor(i),
    y: yFor(d.temp),
    d,
  }));

  const pastPts = pts.filter(p => p.d.type === 'past');
  const futurePts = pts.filter(p => p.d.type === 'future');

  let pathsHtml = '';

  // Past path
  if (pastPts.length > 0) {
    const linePath = pastPts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L ${pastPts[pastPts.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${pastPts[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;
    pathsHtml += `<path d="${areaPath}" fill="url(#wxGrad)" />`;
    pathsHtml += `<path d="${linePath}" fill="none" stroke="var(--p-action)" stroke-width="2.2" />`;
  }

  // Future path (dashed)
  if (futurePts.length > 0) {
    const lastPast = pastPts[pastPts.length - 1];
    const linePath = [lastPast, ...futurePts].map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    pathsHtml += `<path d="${linePath}" fill="none" stroke="var(--p-action)" stroke-width="2.2" stroke-dasharray="4 4" opacity="0.6" />`;
  }

  svg.innerHTML = `
    <defs>
      <linearGradient id="wxGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--p-action)" stop-opacity="0.28" />
        <stop offset="100%" stop-color="var(--p-action)" stop-opacity="0.02" />
      </linearGradient>
    </defs>
    <line x1="${padX}" y1="${padY + innerH}" x2="${w - padX}" y2="${padY + innerH}" stroke="var(--p-border)" stroke-width="1" />
    ${pathsHtml}
    ${pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.5" fill="${p.d.type === 'past' ? 'var(--p-action)' : 'var(--p-surface)'}" stroke="var(--p-action)" stroke-width="1" />`).join("")}
    <text x="${padX}" y="${h - 4}" fill="var(--p-muted)" font-family="var(--font-mono)" font-size="9">${combined[0].date.slice(5)}</text>
    <text x="${w - padX}" y="${h - 4}" text-anchor="end" fill="var(--p-muted)" font-family="var(--font-mono)" font-size="9">${combined[combined.length - 1].date.slice(5)}</text>
    <line x1="${xFor(pastPts.length - 1)}" y1="${padY}" x2="${xFor(pastPts.length - 1)}" y2="${padY + innerH}" stroke="#f44336" stroke-width="1" stroke-dasharray="2 2" />
    <text x="${xFor(pastPts.length - 1)}" y="${padY - 4}" text-anchor="middle" fill="#f44336" font-family="var(--font-mono)" font-size="8" font-weight="700">TODAY</text>
  `;

  // Re-add hover elements
  const crosshair = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  crosshair.setAttribute('stroke', 'var(--p-action)');
  crosshair.setAttribute('stroke-width', '1.5');
  crosshair.setAttribute('stroke-dasharray', '4 4');
  crosshair.style.opacity = '0';
  crosshair.style.pointerEvents = 'none';
  svg.appendChild(crosshair);

  const hoverCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  hoverCircle.setAttribute('r', '4');
  hoverCircle.setAttribute('fill', 'var(--p-action)');
  hoverCircle.style.opacity = '0';
  hoverCircle.style.pointerEvents = 'none';
  svg.appendChild(hoverCircle);

  const hoverText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  hoverText.setAttribute('font-size', '10');
  hoverText.setAttribute('font-family', 'var(--font-mono)');
  hoverText.setAttribute('fill', 'var(--p-ink)');
  hoverText.style.pointerEvents = 'none';
  hoverText.style.display = 'none';
  svg.appendChild(hoverText);

  svg.addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect();
    if (r.width === 0) return;
    const coord = e.clientX - r.left;
    const idx = Math.round(coord / r.width * (combined.length - 1));
    if (idx >= 0 && idx < combined.length) {
      const pt = pts[idx];
      crosshair.setAttribute('x1', pt.x);
      crosshair.setAttribute('x2', pt.x);
      crosshair.setAttribute('y1', padY);
      crosshair.setAttribute('y2', padY + innerH);
      crosshair.style.opacity = '1';
      hoverCircle.setAttribute('cx', pt.x);
      hoverCircle.setAttribute('cy', pt.y);
      hoverCircle.style.opacity = '1';
      hoverText.textContent = `${pt.d.date.slice(5)}: ${pt.d.temp.toFixed(1)}°C`;
      hoverText.setAttribute('x', pt.x);
      hoverText.setAttribute('y', pt.y - 10);
      hoverText.setAttribute('text-anchor', idx > combined.length / 2 ? 'end' : 'start');
      hoverText.style.display = 'block';
    }
  });

  svg.addEventListener('pointerleave', () => {
    crosshair.style.opacity = '0';
    hoverCircle.style.opacity = '0';
    hoverText.style.display = 'none';
  });
}

function renderLedger(dailyLedger) {
  const container = el("daily-ledger");
  if (!Array.isArray(dailyLedger) || dailyLedger.length === 0) {
    container.innerHTML = "";
    return;
  }
  container.innerHTML = [...dailyLedger]
    .reverse()
    .map(
      (row) => `
      <div class="ledger-row" style="display:flex;justify-content:space-between;padding:8px 6px;border-bottom:1px solid var(--p-border);color:var(--p-muted);font-family:var(--font-mono);font-size:12px;">
        <span>${row.date} · <strong>${Number(row.avg_temp_c).toFixed(1)}°C</strong> · ${Number(row.wind_kmh).toFixed(0)}km/h</span>
        <span>${Number(row.total_m3).toFixed(2)} m³ · ~₩${Number(row.approx_usage_krw).toLocaleString("ko-KR")}</span>
      </div>
    `
    )
    .join("");
}

async function runEstimate() {
  const targetTemp = parseFloat(el("target_temp_c")?.value || "22");
  const ondolTemp = parseFloat(el("ondol_temp_c")?.value || "60");
  const heatingHours = parseFloat(el("heating_hours_per_day")?.value || "12");
  const awayMin = parseFloat(el("away_interval_min")?.value || "20");
  const awayHrs = parseFloat(el("away_cycle_hours")?.value || "3");

  if (el("lbl-target-temp")) el("lbl-target-temp").textContent = targetTemp.toFixed(1) + "°C";
  if (el("lbl-ondol-temp")) el("lbl-ondol-temp").textContent = ondolTemp.toFixed(0) + "°C";
  if (el("lbl-hours")) el("lbl-hours").textContent = heatingHours + (currentLang === "ko" ? "시간 / 일" : "h / day");
  if (el("lbl-away-pattern")) {
    el("lbl-away-pattern").textContent =
      currentLang === "ko" ? `${awayHrs}시간마다 ${awayMin}분` : `${awayMin}m every ${awayHrs}h`;
  }

  const payload = collectState();
  saveStateToBrowser();

  if (inflightController) inflightController.abort();
  inflightController = new AbortController();

  let res;
  try {
    res = await fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: inflightController.signal,
    });
  } catch (err) {
    if (err && err.name === "AbortError") return;
    return;
  }

  if (!res.ok) {
    return;
  }

  const data = await res.json();
  latestResponse = data;

  const wx = data.weather_tracker;
  const fcTag = wx.forecast_live ? ` + ${wx.live_forecast_days_used}D FCST` : "";
  // Update any status badge if present

  const cycleUnit = currentLang === "ko" ? "/ 주기" : "/ cycle";
  el("hero-total").innerHTML = `₩${Number(data.billing.total_bill_krw).toLocaleString("ko-KR")} <span style="font-size:1.15rem;font-weight:500;color:#94A3B8;">${cycleUnit}</span>`;
  el("hero-usage").textContent =
    currentLang === "ko"
      ? `${data.estimated_m3} m³ · ${data.billing.billed_mj} MJ (경과 ${wx.days_tracked}일 + 잔여 ${wx.remaining_days}일)`
      : `${data.estimated_m3} m³ · ${data.billing.billed_mj} MJ (${wx.days_tracked}d elapsed + ${wx.remaining_days}d est)`;

  el("accrued-summary").innerHTML =
    currentLang === "ko"
      ? `오늘까지 누적 (${wx.billing_start_date} → ${wx.as_of_date}): <strong style="font-family:var(--font-mono);color:#FDBA74;">₩${Number(wx.accrued_to_date_krw).toLocaleString("ko-KR")}</strong> (<strong style="font-family:var(--font-mono);color:#FDBA74;">${wx.accrued_to_date_m3} m³</strong>)`
      : `Accrued (${wx.billing_start_date} → ${wx.as_of_date}): <strong style="font-family:var(--font-mono);color:#FDBA74;">₩${Number(wx.accrued_to_date_krw).toLocaleString("ko-KR")}</strong> (<strong style="font-family:var(--font-mono);color:#FDBA74;">${wx.accrued_to_date_m3} m³</strong>)`;

  el("kv-avg-temp").textContent = `${Number(wx.elapsed_avg_temp_c).toFixed(1)}°C (${Number(wx.elapsed_avg_wind_kmh).toFixed(0)}km/h)`;
  if (el("kv-hdd")) el("kv-hdd").textContent = `${Number(wx.cumulative_hdd).toFixed(1)} (Fcst ${Number(wx.forecast_avg_temp_c).toFixed(1)}°C)`;

  const heatM3 = data.breakdown_m3.space_heating;
  const hwM3 = data.breakdown_m3.hot_water_and_cooking;
  const splitSum = Math.max(0.01, heatM3 + hwM3);
  el("bar-heat").style.width = ((heatM3 / splitSum) * 100).toFixed(1) + "%";
  el("bar-hw").style.width = ((hwM3 / splitSum) * 100).toFixed(1) + "%";
  el("leg-heat").textContent = currentLang === "ko" ? `난방: ${heatM3} m³` : `Heating: ${heatM3} m³`;
  el("leg-hw").textContent = currentLang === "ko" ? `온수·취사: ${hwM3} m³` : `Hot Water/Cook: ${hwM3} m³`;

  for (const item of data.comparison.schedule_blocks) {
    const cEl = el("cost-" + item.id);
    if (cEl) cEl.textContent = "₩" + Number(item.monthly_heating_cost_krw).toLocaleString("ko-KR");
  }

  renderForecastPlan(data.forecast_plan);
  renderRecommendations(data);
  renderWeatherChart(wx.daily_ledger, data.forecast_plan.days);
  renderLedger(wx.daily_ledger);
  renderHeroPreview(data);
}

/* Hero preview: the small dashboard picture in the hero shows the live estimate. */
function renderHeroPreview(data) {
  if (!data || !el("hero-mini-bill")) return;
  const ko = currentLang === "ko";
  const wx = data.weather_tracker;
  const start = new Date(wx.billing_start_date + "T00:00:00");
  const month = start.toLocaleDateString(ko ? "ko-KR" : "en-GB", { month: "long" });
  el("hero-mini-cycle").textContent = ko ? `서울 도시가스 계산기 · ${month} 주기` : `Seoul Gas Calculator · ${month} cycle`;
  el("hero-mini-bill").textContent = "₩" + Number(data.billing.total_bill_krw).toLocaleString("ko-KR");
  el("hero-mini-m3").textContent = Number(data.estimated_m3).toFixed(1);
  const heat = Number(data.breakdown_m3.space_heating), hw = Number(data.breakdown_m3.hot_water_and_cooking);
  const sum = Math.max(0.01, heat + hw);
  el("hero-mini-heat").style.width = ((heat / sum) * 100).toFixed(1) + "%";
  el("hero-mini-hw").style.width = ((hw / sum) * 100).toFixed(1) + "%";
  const live = wx.source !== "fallback";
  el("hero-mini-sync").textContent = live ? (ko ? "실시간 날씨" : "Live weather") : (ko ? "평년값" : "Seasonal averages");

  const days = (data.forecast_plan && data.forecast_plan.days) || [];
  if (days.length) {
    const cold = days.reduce((a, b) => (b.min_c < a.min_c ? b : a));
    const d = new Date(cold.full_date + "T00:00:00");
    el("hero-note-day").textContent = d.toLocaleDateString(ko ? "ko-KR" : "en-GB", ko ? { month: "long", day: "numeric", weekday: "short" } : { weekday: "short", day: "numeric", month: "short" });
    el("hero-note-cold").textContent = ko ? `최저 ${Math.round(cold.min_c)}°C` : `drops to ${Math.round(cold.min_c)}°C`;
  }
  const tip = (data.recommendations || []).find((r) => r.savings_krw > 0);
  if (tip) {
    const label = (ko ? tip.label_ko : tip.label_en) || (ko ? tip.title_ko : tip.title_en);
    const won = "₩" + Number(tip.savings_krw).toLocaleString("ko-KR");
    el("hero-note-tip").textContent = ko ? `${label}: ${won} 절약` : `${label} saves ${won}`;
  } else {
    el("hero-note-tip").textContent = ko ? "지금 설정이 이 날씨에 잘 맞습니다" : "Your settings already suit this weather";
  }
}

function scheduleUpdate() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runEstimate, 220);
}

function on(id, event, handler) {
  const node = el(id);
  if (node) node.addEventListener(event, handler);
}

on("region", "change", scheduleUpdate);

on("boiler_mode", "change", () => {
  syncBoilerModeUI();
  scheduleUpdate();
});

on("btn-const", "click", () => {
  useSchedule = false;
  el("btn-const").classList.add("active");
  el("btn-sched").classList.remove("active");
  syncBoilerModeUI();
  scheduleUpdate();
});

on("btn-sched", "click", () => {
  useSchedule = true;
  el("btn-sched").classList.add("active");
  el("btn-const").classList.remove("active");
  syncBoilerModeUI();
  scheduleUpdate();
});

on("lang-en", "click", () => setLanguage("en"));
on("lang-ko", "click", () => setLanguage("ko"));

on("btn-copy-plan", "click", async () => {
  if (!latestResponse) return;
  const bill = Number(latestResponse.billing.total_bill_krw).toLocaleString("ko-KR");
  const save = Number(latestResponse.combined_savings_krw || 0).toLocaleString("ko-KR");
  const topTip = latestRecommendations ? latestRecommendations[0] : null;
  const tipText = topTip ? (currentLang === "ko" ? topTip.title_ko : topTip.title_en) : "";
  const summary =
    currentLang === "ko"
      ? `[도시가스 절약 계산기] 이번 달 예상 요금: ₩${bill} (${latestResponse.estimated_m3}m³)\n💡 추천 절약법: ${tipText} (최대 ₩${save} 절약)\n👉 ${window.location.origin}`
      : `[Korea Gas Bill Saver] Projected bill: ₩${bill} (${latestResponse.estimated_m3} m³)\n💡 Top warmth-safe tip: ${tipText} (Save up to ₩${save})\n👉 ${window.location.origin}`;
  try {
    await navigator.clipboard.writeText(summary);
    el("btn-copy-plan").textContent = I18N[currentLang].copied;
    setTimeout(() => (el("btn-copy-plan").textContent = I18N[currentLang].shareBtn), 1800);
  } catch (_) {}
});

on("btn-copy-link", "click", async () => {
  try {
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(collectState()))));
    const shareUrl = `${window.location.origin}/?cfg=${encodeURIComponent(encoded)}`;
    await navigator.clipboard.writeText(shareUrl);
    el("btn-copy-link").textContent = I18N[currentLang].copied;
    setTimeout(() => (el("btn-copy-link").textContent = I18N[currentLang].linkBtn), 1800);
  } catch (_) {}
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => applyPreset(chip.dataset.preset));
});

document.querySelectorAll("input, select").forEach((node) => {
  node.addEventListener("input", scheduleUpdate);
  node.addEventListener("change", scheduleUpdate);
});

loadInitialState();
setLanguage(currentLang);
syncBoilerModeUI();

// Trigger initial calculation
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", runEstimate);
} else {
  runEstimate();
}