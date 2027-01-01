#!/usr/bin/env python3
"""Break-even calculator comparing Official API vs Relay API vs Subscriptions (CNY/month)."""
import argparse
import json

# Verified 2026-2027 official API prices in USD per 1M tokens (input, output, cached_input)
MODELS = {
    "claude-opus-4.6":   {"name": "Claude Opus 4.6",   "provider": "Anthropic", "ctx": "1M",   "in": 5.00, "out": 25.00, "cache": 0.50},
    "claude-sonnet-4.6": {"name": "Claude Sonnet 4.6", "provider": "Anthropic", "ctx": "1M",   "in": 3.00, "out": 15.00, "cache": 0.30},
    "claude-haiku-4.5":  {"name": "Claude Haiku 4.5",  "provider": "Anthropic", "ctx": "200K", "in": 1.00, "out": 5.00,  "cache": 0.10},
    "gpt-5.4":           {"name": "GPT-5.4",           "provider": "OpenAI",    "ctx": "1M",   "in": 2.50, "out": 15.00, "cache": 0.25},
    "gpt-5.4-mini":      {"name": "GPT-5.4 mini",      "provider": "OpenAI",    "ctx": "400K", "in": 0.75, "out": 4.50,  "cache": 0.075},
    "gpt-5.3-codex":     {"name": "GPT-5.3 Codex",     "provider": "OpenAI",    "ctx": "400K", "in": 1.75, "out": 14.00, "cache": 0.175},
    "gpt-5.2-codex":     {"name": "GPT-5.2",           "provider": "OpenAI",    "ctx": "400K", "in": 1.75, "out": 14.00, "cache": 0.175},
    "o4-mini":           {"name": "o4-mini",           "provider": "OpenAI",    "ctx": "200K", "in": 1.10, "out": 4.40,  "cache": 0.275},
    "gemini-3.1-pro":    {"name": "Gemini 3.1 Pro",    "provider": "Google",    "ctx": "1M",   "in": 2.00, "out": 12.00, "cache": 0.20},
    "gemini-3-flash":    {"name": "Gemini 3 Flash",    "provider": "Google",    "ctx": "1M",   "in": 0.50, "out": 3.00,  "cache": 0.05},
    "gemini-2.5-pro":    {"name": "Gemini 2.5 Pro",    "provider": "Google",    "ctx": "1M",   "in": 1.25, "out": 10.00, "cache": 0.125},
    "deepseek-v3.2":     {"name": "DeepSeek V3.2",     "provider": "DeepSeek",  "ctx": "128K", "in": 0.27, "out": 0.42,  "cache": 0.07},
    "grok-4":            {"name": "Grok 4",            "provider": "xAI",       "ctx": "256K", "in": 3.00, "out": 15.00, "cache": 0.75},
    "grok-code-fast":    {"name": "Grok Code Fast",    "provider": "xAI",       "ctx": "256K", "in": 0.20, "out": 1.50,  "cache": 0.02},
    "qwen3-coder":       {"name": "Qwen3 Coder",       "provider": "国产",      "ctx": "256K", "in": 0.30, "out": 1.20,  "cache": 0.06},
    "kimi-k2.5":         {"name": "Kimi K2.5",         "provider": "国产",      "ctx": "256K", "in": 0.60, "out": 3.00,  "cache": 0.10},
    "glm-4.7":           {"name": "GLM-4.7",           "provider": "国产",      "ctx": "200K", "in": 0.60, "out": 2.20,  "cache": 0.11},
    "minimax-m2":        {"name": "MiniMax M2",        "provider": "国产",      "ctx": "200K", "in": 0.30, "out": 1.20,  "cache": 0.06},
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
