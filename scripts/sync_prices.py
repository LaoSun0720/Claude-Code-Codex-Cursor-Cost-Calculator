#!/usr/bin/env python3
"""Sync live subscription reference prices from AI-Price-And-Blacklist-CN/data/latest.json."""
import argparse
import json
import re
import urllib.request
from pathlib import Path

RAW_URL = "https://raw.githubusercontent.com/LaoSun0720/AI-Price-And-Blacklist-CN/main/data/latest.json"
ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / "data" / "live_prices.json"
README_PATH = ROOT / "README.md"

TARGETS = [
    ("claude_pro", "Claude Pro", ["Claude Pro 满月", "Claude Pro 代充", "Claude Pro"]),
    ("claude_max_5x", "Claude Max 5x", ["Claude Max 5x", "Max 5x"]),
    ("claude_max_20x", "Claude Max 20x", ["Claude Max 20x", "Max 20x"]),
    ("gpt_plus_topup", "GPT Plus 正价代充", ["GPT Plus 卡充代充", "GPT Plus 半价代充"]),
    ("gpt_plus_acct", "GPT Plus 满月成品号", ["GPT Plus 满月成品号"]),
    ("gpt_pro_100", "GPT Pro 100 代充", ["GPT Pro 100 代充"]),
    ("gpt_pro_200", "GPT Pro 200 代充", ["GPT Pro 200 代充"]),
    ("cursor_pro", "Cursor Pro", ["Cursor Pro 代充", "Cursor Pro 成品号", "Cursor Pro"]),
    ("gemini_pro", "Gemini Pro 代充", ["Gemini Pro 代充", "Gemini Pro 拼车"]),
    ("gemini_ultra_5x", "Gemini Ultra 5x", ["Gemini Ultra 5x 代充", "Gemini Ultra 5x 拼车"]),
    ("grok_plus", "Grok Plus", ["Grok Plus 代充", "Grok Plus 成品号", "Grok Plus"]),
    ("copilot_pro", "Copilot Pro", ["Copilot Pro 成品号", "Copilot Pro 代充", "Copilot Pro"]),
    ("kiro_pro", "Kiro Pro", ["Kiro Pro 成品号", "Kiro Pro 代充", "Kiro Pro"]),
]


def load_snapshot(local_path: str | None = None) -> dict:
    if local_path:
        return json.loads(Path(local_path).read_text(encoding="utf-8"))
    req = urllib.request.Request(RAW_URL, headers={"User-Agent": "AIBuy-Cost-Calc-Sync/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def pick_spec(specs: list[dict], keywords: list[str]) -> dict | None:
    for kw in keywords:
        matches = [s for s in specs if kw.lower() in (s.get("name") or "").lower() and float(s.get("cleanMinPrice") or 0) > 0]
        if matches:
            matches.sort(key=lambda x: float(x.get("cleanMinPrice") or 999999))
            return matches[0]
    return None


def extract_live_prices(snap: dict) -> dict:
    specs = snap.get("priceSpecs") or []
    items = []
    for key, label, kws in TARGETS:
        sp = pick_spec(specs, kws)
        if not sp:
            continue
        items.append({
            "key": key,
            "label": label,
            "specName": sp.get("name"),
            "category": sp.get("category"),
            "minCny": float(sp.get("cleanMinPrice")),
            "medianCny": float(sp.get("medianPrice") or sp.get("cleanMinPrice")),
            "availableCount": int(sp.get("availableCount") or 0),
            "url": sp.get("url") or "https://aibuy.top/deals",
        })
    return {
        "updatedAt": snap.get("updatedAt") or snap.get("date") or "",
        "source": "https://aibuy.top/deals",
        "items": items,
    }


def update_readme(data: dict) -> None:
    if not README_PATH.is_file():
        return
    txt = README_PATH.read_text(encoding="utf-8")
    lines = [
        f"> 同步时间：`{data['updatedAt']}`（来源：[aibuy.top/deals](https://aibuy.top/deals)）",
        "",
        "| 订阅项 | 匹配规格 | 今日去噪底价 | 市场中位价 | 在售 | 核验 |",
        "| --- | --- | ---: | ---: | ---: | --- |",
    ]
    for it in data["items"]:
        lines.append(
            f"| {it['label']} | {it['specName']} | **¥{it['minCny']:.2f}** | "
            f"¥{it['medianCny']:.2f} | {it['availableCount']} | [比价 ↗]({it['url']}) |"
        )
    block = "\n".join(lines)
    new_txt, count = re.subn(
        r"(<!-- LIVE_PRICES_START -->).*?(<!-- LIVE_PRICES_END -->)",
        lambda m: f"{m.group(1)}\n{block}\n{m.group(2)}",
        txt,
        flags=re.S,
    )
    if count == 1 and new_txt != txt:
        README_PATH.write_text(new_txt, encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--local", help="Path to local latest.json")
    args = ap.parse_args()
    data = extract_live_prices(load_snapshot(args.local))
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    update_readme(data)
    print(f"SYNCED {len(data['items'])} subscription benchmarks ({data['updatedAt']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
