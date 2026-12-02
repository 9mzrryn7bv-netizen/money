"""從富邦人壽投資型保險專區擷取全數可配置投資標的清單，更新 fubon_funds.json。"""

import json
import re
import urllib.request
from datetime import datetime, timezone

OVERVIEW_URL = "https://invest.fubonlife.com.tw/funds/overview"
OUT_FILE = "fubon_funds.json"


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
        # 若單次配息就超過淨值 3%，代表該次可能為年配或特別配息
        if single_ratio > 0.032:
            return 1 if single_ratio > 0.06 else 4
        return 12
    return 1 if single_ratio > 0.035 else 12


def parse_float(val):
    if val in (None, "", "-", "N/A"):
        return None
    try:
        return round(float(str(val).replace(",", "")), 4)
    except Exception:
        return None


def parse_overview_html(html: str) -> dict:
    m = re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        raise RuntimeError("找不到 __NUXT_DATA__ 區塊")
    arr = json.loads(m.group(1))

    def get(v):
        return arr[v] if isinstance(v, int) and 0 <= v < len(arr) else v

    funds = {}
    for item in arr:
        if not (isinstance(item, dict) and "assetFbCode" in item and "assetChName" in item):
            continue
        code = str(get(item["assetFbCode"]) or "").strip()
        if not code:
            continue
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
            "nav": nav,
            "navDate": nav_date,
            "div": div,
            "divDate": div_date,
            "freq": freq,
            "ey": est_yield,
            "r1y": r1y,
            "r3y": r3y,
            "r5y": r5y,
            "sd": sd,
        }

    return {
        "updated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "source": OVERVIEW_URL,
        "count": len(funds),
        "funds": dict(sorted(funds.items())),
    }


def main():
    req = urllib.request.Request(OVERVIEW_URL, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")
    data = parse_overview_html(html)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"已寫入 {OUT_FILE}，共 {data['count']} 檔富邦人壽標的")


if __name__ == "__main__":
    main()
