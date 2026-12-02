"""從富邦人壽投資型保險專區擷取全數可配置投資標的清單，並針對配息型標的往前抓取近 10 次配息取平均計算年化殖利率，更新 fubon_funds.json。"""

from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import json
import re
import statistics
import urllib.request

OVERVIEW_URL = "https://invest.fubonlife.com.tw/funds/overview"
FUND_DIV_API = "https://invest.fubonlife.com.tw/api/fund/getFundDividends"
DISC_DIV_API = "https://invest.fubonlife.com.tw/api/discretionary/getDiscretionaryDividends"
OUT_FILE = "fubon_funds.json"
HEADERS = {"User-Agent": "Mozilla/5.0", "Content-Type": "application/json"}


def infer_div_freq(name: str, nav: float, div: float) -> int:
    if div <= 0 or nav <= 0:
        return 0
    if re.search(r"半年配|半年撥回|Hdis|Sdis", name, re.I):
        return 2
    if re.search(r"季配|季撥回|Qdis|季收", name, re.I):
        return 4
    if re.search(r"年配|Ydis|\(A股", name, re.I) and not re.search(r"月|Mdis|AM|AA|AT|AP|A6|A10", name, re.I):
        return 1
    single_ratio = div / nav
    if single_ratio > 0.035 and not re.search(r"月|Mdis|月配|月收|撥回", name, re.I):
        return 1 if single_ratio > 0.06 else 2
    if re.search(r"月|Mdis|月配|月收|撥回|AP\(|AM|AA|AT|A6|A10|X股", name, re.I):
        if single_ratio > 0.032:
            return 1 if single_ratio > 0.06 else 4
        return 12
    return 1 if single_ratio > 0.035 else 12


def infer_freq_from_dates(dates: list, fallback_freq: int) -> int:
    parsed = []
    for d in dates:
        if not d:
            continue
        try:
            parsed.append(datetime.strptime(d.strip()[:10], "%Y/%m/%d"))
        except Exception:
            continue
    parsed.sort(reverse=True)
    if len(parsed) < 2:
        return fallback_freq
    gaps = [(parsed[i] - parsed[i + 1]).days for i in range(len(parsed) - 1)]
    gaps = [g for g in gaps if g > 5]
    if not gaps:
        return fallback_freq
    med = statistics.median(gaps)
    if med <= 45:
        return 12
    if med <= 125:
        return 4
    if med <= 240:
        return 2
    return 1


def parse_float(val):
    if val in (None, "", "-", "N/A"):
        return None
    try:
        return round(float(str(val).replace(",", "")), 6)
    except Exception:
        return None


def fetch_last10_dividends(code: str, option_type: str, option_company: str):
    """抓取單檔標的前 10 次配息/撥回金額與日期，失敗回傳 None。"""
    ep = DISC_DIV_API if option_type == "DIA" else FUND_DIV_API
    body = json.dumps({
        "assetFbCode": code,
        "optionFbCode": code,
        "optionType": option_type,
        "optionCompany": option_company,
    }).encode("utf-8")
    try:
        req = urllib.request.Request(ep, data=body, headers=HEADERS)
        raw = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", "ignore")
        resp = json.loads(raw)
        rows = resp.get("data") or []
        payouts = []
        dates = []
        for row in rows:
            amt = row.get("redemptionAmount") if option_type == "DIA" else row.get("dividendPerUnit")
            dt = row.get("redemptionDate") if option_type == "DIA" else row.get("dividendDate")
            val = parse_float(amt)
            if val is not None and val > 0:
                payouts.append(val)
                if dt:
                    dates.append(str(dt))
            if len(payouts) >= 10:
                break
        if payouts:
            return payouts, dates
    except Exception:
        pass
    return None


def parse_overview_html(html: str, fetch_div_history: bool = True) -> dict:
    m = re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        raise RuntimeError("找不到 __NUXT_DATA__ 區塊")
    arr = json.loads(m.group(1))

    def get(v):
        return arr[v] if isinstance(v, int) and 0 <= v < len(arr) else v

    funds = {}
    div_targets = []

    for item in arr:
        if not (isinstance(item, dict) and "assetFbCode" in item and "assetChName" in item):
            continue
        code = str(get(item["assetFbCode"]) or "").strip()
        if not code:
            continue
        ot = str(get(item.get("optionType")) or "").strip()
        oc = str(get(item.get("optionCompany")) or "").strip()
        ing = str(get(item.get("assetIngCode")) or code).strip()
        name = str(get(item.get("assetChName")) or code).strip()
        ftype = str(get(item.get("assetType")) or "其他").strip()
        cur = str(get(item.get("currencyName")) or "").strip()
        risk = str(get(item.get("riskLevel")) or "").strip()
        nav_date = str(get(item.get("navDate")) or "").strip()
        nav = parse_float(get(item.get("netAssetValue"))) or 0.0
        div = parse_float(get(item.get("dividendPerUnit"))) or 0.0
        div_date = str(get(item.get("dividendDate")) or "").strip()
        r1y = parse_float(get(item.get("oneYearReturn")))
        r3y = parse_float(get(item.get("threeYearReturn")))
        r5y = parse_float(get(item.get("fiveYearReturn")))
        sd = parse_float(get(item.get("annualizedSD")))
        freq = infer_div_freq(name, nav, div)
        est_yield = round((div * freq / nav) * 100, 2) if (nav > 0 and div > 0 and freq > 0) else 0.0

        funds[code] = {
            "code": code,
            "ing": ing if ing != code else "",
            "name": name,
            "type": ftype,
            "cur": cur,
            "risk": risk,
            "nav": round(nav, 4),
            "navDate": nav_date,
            "div": round(div, 6),
            "avgDiv": round(div, 6),
            "divN": 1 if div > 0 else 0,
            "divDate": div_date,
            "freq": freq,
            "ey": est_yield,
            "r1y": round(r1y, 2) if r1y is not None else None,
            "r3y": round(r3y, 2) if r3y is not None else None,
            "r5y": round(r5y, 2) if r5y is not None else None,
            "sd": round(sd, 2) if sd is not None else None,
        }
        if fetch_div_history and div > 0 and ot and oc:
            div_targets.append((code, ot, oc))

    if fetch_div_history and div_targets:
        with ThreadPoolExecutor(max_workers=10) as ex:
            futs = {ex.submit(fetch_last10_dividends, c, ot, oc): c for c, ot, oc in div_targets}
            for fut in as_completed(futs):
                code = futs[fut]
                res = fut.result()
                if not res:
                    continue
                payouts, dates = res
                rec = funds[code]
                avg_div = sum(payouts) / len(payouts)
                freq = infer_freq_from_dates(dates, rec["freq"] or 12)
                rec["avgDiv"] = round(avg_div, 6)
                rec["divN"] = len(payouts)
                rec["freq"] = freq
                if rec["nav"] > 0:
                    rec["ey"] = round((avg_div * freq / rec["nav"]) * 100, 2)

    return {
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "source": OVERVIEW_URL,
        "count": len(funds),
        "funds": dict(sorted(funds.items())),
    }


def main():
    req = urllib.request.Request(OVERVIEW_URL, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
    data = parse_overview_html(html, fetch_div_history=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"已寫入 {OUT_FILE}，共 {data['count']} 檔富邦人壽標的")


if __name__ == "__main__":
    main()
