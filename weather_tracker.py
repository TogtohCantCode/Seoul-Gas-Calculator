from __future__ import annotations

import json
import logging
import urllib.error
import urllib.parse
import urllib.request
import time
from datetime import date, datetime, timedelta, timezone
from typing import Any, Optional

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("weather_tracker")

REGION_COORDS = {
    "seoul": (37.5665, 126.9780),
    "gyeonggi": (37.2636, 127.0286),  # Suwon / Gyeonggi central
    "incheon": (37.4563, 126.7052),
}

MONTHLY_FALLBACK_TEMP_C = {
    1: -1.8,
    2: 1.2,
    3: 6.5,
    4: 13.0,
    5: 18.5,
    6: 22.8,
    7: 25.5,
    8: 26.2,
    9: 21.8,
    10: 15.2,
    11: 7.5,
    12: 1.0,
}

MONTHLY_FALLBACK_WIND_KMH = {
    1: 15.0,
    2: 15.5,
    3: 16.0,
    4: 15.0,
    5: 13.5,
    6: 12.5,
    7: 12.0,
    8: 12.0,
    9: 11.5,
    10: 12.0,
    11: 13.5,
    12: 14.5,
}

# Korea has no daylight saving time, so a fixed UTC+9 offset is exact.
KST = timezone(timedelta(hours=9))

# One raw Open-Meteo response per region, shared by every request: (fetched_at, rows).
_RAW: dict[str, tuple[float, list[dict[str, Any]]]] = {}
# After a failed fetch, wait before asking again: region -> (retry_after_ts, reason).
_FAILED: dict[str, tuple[float, str]] = {}
CACHE_TTL_SECONDS = 1800        # refresh live weather every 30 minutes
STALE_OK_SECONDS = 24 * 3600    # if a refresh fails, keep serving data up to a day old
RETRY_AFTER_SECONDS = 300       # after a failure, don't hit Open-Meteo again for 5 minutes
PAST_DAYS = 60                  # covers the 45-day billing window plus slack
FORECAST_DAYS = 14
FETCH_TIMEOUT = 10.0


def seoul_today() -> date:
    """Today's date in Korea, whatever timezone the server runs in."""
    return datetime.now(KST).date()


def resolve_billing_start_date(raw_start: Any, today: Optional[date] = None) -> date:
    ref_today = today or seoul_today()
    if isinstance(raw_start, date) and not isinstance(raw_start, datetime):
        start_dt = raw_start
    elif isinstance(raw_start, str) and raw_start.strip():
        try:
            start_dt = date.fromisoformat(raw_start.strip()[:10])
        except ValueError:
            start_dt = date(ref_today.year, ref_today.month, 1)
    else:
        start_dt = date(ref_today.year, ref_today.month, 1)

    if start_dt > ref_today:
        start_dt = date(ref_today.year, ref_today.month, 1)
    earliest = ref_today - timedelta(days=45)
    return max(earliest, start_dt)


def _fallback_series(start_dt: date, end_dt: date) -> list[dict[str, Any]]:
    days: list[dict[str, Any]] = []
    cur = start_dt
    while cur <= end_dt:
        base_t = MONTHLY_FALLBACK_TEMP_C.get(cur.month, 5.0)
        base_w = MONTHLY_FALLBACK_WIND_KMH.get(cur.month, 14.0)
        days.append({
            "date": cur.isoformat(),
            "avg_temp_c": base_t,
            "min_temp_c": round(base_t - 4.0, 1),
            "max_temp_c": round(base_t + 4.0, 1),
            "wind_kmh": base_w,
            "source": "fallback",
        })
        cur += timedelta(days=1)
    return days


def _parse_open_meteo_daily(payload: Any, source_label: str) -> list[dict[str, Any]]:
    daily = payload.get("daily") if isinstance(payload, dict) else None
    if not isinstance(daily, dict):
        return []

    times = daily.get("time")
    means = daily.get("temperature_2m_mean")
    mins = daily.get("temperature_2m_min")
    maxs = daily.get("temperature_2m_max")
    winds = daily.get("wind_speed_10m_max") or daily.get("windspeed_10m_max")

    if not isinstance(times, list) or len(times) == 0:
        return []

    rows: list[dict[str, Any]] = []
    for idx, d_str in enumerate(times):
        try:
            dt_obj = date.fromisoformat(str(d_str)[:10])
        except ValueError:
            continue

        # Extract values with smart fallback
        min_v = mins[idx] if isinstance(mins, list) and idx < len(mins) and mins[idx] is not None else None
        max_v = maxs[idx] if isinstance(maxs, list) and idx < len(maxs) and maxs[idx] is not None else None
        m_val = means[idx] if isinstance(means, list) and idx < len(means) and means[idx] is not None else None

        if m_val is None:
            if min_v is not None and max_v is not None:
                m_val = (float(min_v) + float(max_v)) / 2.0
            else:
                m_val = MONTHLY_FALLBACK_TEMP_C.get(dt_obj.month, 5.0)

        if min_v is None:
            min_v = float(m_val) - 4.0
        if max_v is None:
            max_v = float(m_val) + 4.0

        wind_v = (
            winds[idx]
            if isinstance(winds, list) and idx < len(winds) and winds[idx] is not None
            else MONTHLY_FALLBACK_WIND_KMH.get(dt_obj.month, 14.0)
        )

        rows.append({
            "date": dt_obj.isoformat(),
            "avg_temp_c": round(float(m_val), 1),
            "min_temp_c": round(float(min_v), 1),
            "max_temp_c": round(float(max_v), 1),
            "wind_kmh": round(float(wind_v), 1),
            "source": source_label,
        })
    return rows


def _fetch_region(region: str) -> tuple[Optional[list[dict[str, Any]]], Optional[str]]:
    """Fetch PAST_DAYS of history plus the forecast for one region. Returns (rows, error)."""
    lat, lon = REGION_COORDS[region]
    params = urllib.parse.urlencode({
        "latitude": lat,
        "longitude": lon,
        "past_days": PAST_DAYS,
        "forecast_days": FORECAST_DAYS,
        "daily": "temperature_2m_mean,temperature_2m_min,temperature_2m_max,wind_speed_10m_max",
        "timezone": "Asia/Seoul",
    })
    url = f"https://api.open-meteo.com/v1/forecast?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "SeoulGasCalculator/5.0 (+https://github.com/TogtohCantCode/Seoul-Gas-Calculator)"})
    error = "unknown"
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=FETCH_TIMEOUT) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
            rows = _parse_open_meteo_daily(payload, "live")
            if rows:
                return rows, None
            error = "empty response"
        except urllib.error.HTTPError as e:
            error = f"HTTP {e.code}"
            if e.code == 429 or 400 <= e.code < 500:
                break  # rate limited or bad request: retrying now won't help
        except urllib.error.URLError as e:
            error = "timeout" if "timed out" in str(e.reason) else f"network error ({type(e.reason).__name__})"
        except TimeoutError:
            error = "timeout"
        except (ValueError, OSError) as e:
            error = f"{type(e).__name__}"
        if attempt == 0:
            time.sleep(0.5)
    logger.error("Open-Meteo fetch failed for %s: %s", region, error)
    return None, error


def _region_rows(region: str) -> tuple[Optional[list[dict[str, Any]]], Optional[str], bool]:
    """Cached rows for a region: (rows, error, stale). Fetches at most once per TTL, and
    after a failure waits RETRY_AFTER_SECONDS before trying again."""
    now = time.time()
    cached = _RAW.get(region)
    if cached and now - cached[0] < CACHE_TTL_SECONDS:
        return cached[1], None, False

    failed = _FAILED.get(region)
    if failed and now < failed[0]:
        error = failed[1]
    else:
        rows, error = _fetch_region(region)
        if rows:
            _RAW[region] = (now, rows)
            _FAILED.pop(region, None)
            return rows, None, False
        _FAILED[region] = (now + RETRY_AFTER_SECONDS, error or "unknown")

    if cached and now - cached[0] < STALE_OK_SECONDS:
        return cached[1], error, True  # serve the last good data rather than averages
    return None, error, False


MAX_CLIENT_ROWS = 120


def _num(value: Any, lo: float, hi: float) -> Optional[float]:
    try:
        v = float(value)
    except (TypeError, ValueError):
        return None
    return v if lo <= v <= hi else None  # also rejects NaN and infinities


def clean_client_rows(raw: Any, today: date) -> Optional[list[dict[str, Any]]]:
    """Validate weather rows the visitor's browser fetched from Open-Meteo.

    They only ever affect that visitor's own estimate, but are checked strictly anyway:
    a bounded list of distinct ISO dates near today with physically plausible values.
    Returns None if anything is off, so the server falls back to its own fetch.
    """
    if not isinstance(raw, list) or not raw or len(raw) > MAX_CLIENT_ROWS:
        return None
    earliest, latest = today - timedelta(days=100), today + timedelta(days=20)
    rows: dict[str, dict[str, Any]] = {}
    for item in raw:
        if not isinstance(item, dict):
            return None
        try:
            d = date.fromisoformat(str(item.get("date", ""))[:10])
        except ValueError:
            return None
        if not (earliest <= d <= latest):
            return None
        avg = _num(item.get("avg_temp_c"), -50, 50)
        lo = _num(item.get("min_temp_c"), -60, 50)
        hi = _num(item.get("max_temp_c"), -50, 60)
        wind = _num(item.get("wind_kmh"), 0, 300)
        if avg is None or wind is None:
            return None
        rows[d.isoformat()] = {
            "date": d.isoformat(),
            "avg_temp_c": round(avg, 1),
            "min_temp_c": round(lo if lo is not None else avg - 4.0, 1),
            "max_temp_c": round(hi if hi is not None else avg + 4.0, 1),
            "wind_kmh": round(wind, 1),
            "source": "live",
        }
    return [rows[k] for k in sorted(rows)]


def fetch_seoul_weather_range(
    raw_start_date: Any,
    region: str = "seoul",
    today: Optional[date] = None,
    client_rows: Any = None,
) -> dict[str, Any]:
    end_dt = today or seoul_today()
    start_dt = resolve_billing_start_date(raw_start_date, today=end_dt)
    clean_region = region if region in REGION_COORDS else "seoul"

    # Prefer weather the visitor's browser fetched (it uses the visitor's own IP, so
    # shared hosting IPs being rate-limited by Open-Meteo doesn't matter). Fall back to
    # fetching on the server when it's missing, invalid or doesn't cover today.
    browser_rows = clean_client_rows(client_rows, end_dt)
    if browser_rows and any(r["date"] == end_dt.isoformat() for r in browser_rows):
        rows, error, stale, via = browser_rows, None, False, "browser"
    else:
        rows, error, stale = _region_rows(clean_region)
        via = "server"
    start_iso, end_iso = start_dt.isoformat(), end_dt.isoformat()

    daily_rows: list[dict[str, Any]] = []
    forecast_rows: list[dict[str, Any]] = []
    source = "live_open_meteo"
    if rows:
        daily_rows = [r for r in rows if start_iso <= r["date"] <= end_iso]
        forecast_rows = [r for r in rows if r["date"] > end_iso]
    if not daily_rows:
        daily_rows = _fallback_series(start_dt, end_dt)
        forecast_rows = []
        source = "fallback"

    temps = [row["avg_temp_c"] for row in daily_rows]
    winds = [row["wind_kmh"] for row in daily_rows]
    elapsed_avg_temp = round(sum(temps) / max(1, len(temps)), 1)
    elapsed_avg_wind = round(sum(winds) / max(1, len(winds)), 1)
    cumulative_hdd = round(sum(max(0.0, 18.0 - t) for t in temps), 1)

    fetched_at = _RAW.get(clean_region, (None,))[0] if via == "server" else None
    return {
        "region": clean_region,
        "billing_start_date": start_iso,
        "as_of_date": end_iso,
        "days_tracked": len(daily_rows),
        "elapsed_avg_temp_c": elapsed_avg_temp,
        "elapsed_avg_wind_kmh": elapsed_avg_wind,
        "cumulative_hdd": cumulative_hdd,
        "source": source,
        "forecast_live": bool(forecast_rows),
        "forecast_daily": forecast_rows,
        "daily": daily_rows,
        # Why live weather is missing or old (short, safe to show), and when it was fetched.
        "weather_error": error if (source == "fallback" or stale) else None,
        "weather_stale": stale,
        "weather_fetched_at": datetime.fromtimestamp(fetched_at, KST).isoformat(timespec="minutes") if fetched_at else None,
        "weather_via": via if source != "fallback" else None,
    }
