#!/usr/bin/env python3
"""Break-even calculator comparing Official API vs Relay API vs Subscriptions (CNY/month)."""
import argparse
import json

# Official API prices in USD per 1M tokens (input, output, cached_input)
MODELS = {
    "claude-sonnet-4.6": {"name": "Claude Sonnet 4.6", "in": 3.0, "out": 15.0, "cache": 0.3},
    "claude-opus-4.6": {"name": "Claude Opus 4.6", "in": 15.0, "out": 75.0, "cache": 1.5},
    "gpt-5.2-codex": {"name": "GPT-5.2 / Codex", "in": 1.75, "out": 14.0, "cache": 0.175},
    "gemini-2.5-pro": {"name": "Gemini 2.5 Pro", "in": 1.25, "out": 10.0, "cache": 0.125},
}


def compute_monthly(
    model_key: str,
    daily_input_m: float,
    daily_output_m: float,
    cache_hit_ratio: float = 0.6,
    days: int = 22,
    fx_rate: float = 7.2,
    relay_mult: float = 0.3,
    relay_fx: float = 7.2,
    subscriptions: list[dict] | None = None,
) -> dict:
    m = MODELS[model_key]
    hit = max(0.0, min(0.98, cache_hit_ratio))
    uncached_in = daily_input_m * (1.0 - hit)
    cached_in = daily_input_m * hit
    daily_usd = uncached_in * m["in"] + cached_in * m["cache"] + daily_output_m * m["out"]
    monthly_usd = daily_usd * days
    official_cny = round(monthly_usd * fx_rate, 2)
    relay_cny = round(monthly_usd * relay_mult * relay_fx, 2)

    options = [
        {"name": f"官方 API ({m['name']})", "type": "api", "monthlyCny": official_cny},
        {"name": f"中转 API ({relay_mult}x / 汇率 {relay_fx})", "type": "relay", "monthlyCny": relay_cny},
    ]
    for sub in subscriptions or []:
        options.append({"name": sub["label"], "type": "sub", "monthlyCny": round(float(sub["minCny"]), 2)})
    options.sort(key=lambda x: x["monthlyCny"])
    break_even_sub = None
    for s in sorted(subscriptions or [], key=lambda x: float(x["minCny"])):
        if float(s["minCny"]) < official_cny:
            break_even_sub = s["label"]
            break
    return {
        "model": m["name"],
        "monthlyUsd": round(monthly_usd, 2),
        "officialCny": official_cny,
        "relayCny": relay_cny,
        "cheapest": options[0],
        "breakEvenSub": break_even_sub,
        "options": options,
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", choices=list(MODELS.keys()), default="claude-sonnet-4.6")
    ap.add_argument("--in-m", type=float, default=2.0, help="Daily input tokens in millions")
    ap.add_argument("--out-m", type=float, default=0.3, help="Daily output tokens in millions")
    ap.add_argument("--cache", type=float, default=0.6, help="Prompt cache hit ratio (0..0.95)")
    ap.add_argument("--days", type=int, default=22)
    ap.add_argument("--fx", type=float, default=7.2)
    ap.add_argument("--relay-mult", type=float, default=0.3)
    ap.add_argument("--relay-fx", type=float, default=7.2)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    res = compute_monthly(args.model, args.in_m, args.out_m, args.cache, args.days, args.fx, args.relay_mult, args.relay_fx)
    if args.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        print(f"Model: {res['model']} | Monthly USD: ${res['monthlyUsd']}")
        for o in res["options"]:
            print(f"  - {o['name']}: ¥{o['monthlyCny']:.2f}/月")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
