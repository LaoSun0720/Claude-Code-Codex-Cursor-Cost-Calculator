#!/usr/bin/env python3
"""Break-even calculator comparing Official API vs Relay API vs Subscriptions (CNY/month)."""
import argparse
import json

# Verified January 2027 official API prices in USD per 1M tokens (input, output, cached_input)
MODELS = {
    "claude-fable-5.2":      {"name": "Claude Fable 5.2",      "provider": "Anthropic", "ctx": "1M",   "in": 8.00, "out": 40.00, "cache": 0.20},
    "claude-opus-5.6":       {"name": "Claude Opus 5.6",       "provider": "Anthropic", "ctx": "1M",   "in": 4.00, "out": 20.00, "cache": 0.20},
    "claude-sonnet-5.6":     {"name": "Claude Sonnet 5.6",     "provider": "Anthropic", "ctx": "1M",   "in": 2.00, "out": 10.00, "cache": 0.10},
    "claude-haiku-5.5":      {"name": "Claude Haiku 5.5",      "provider": "Anthropic", "ctx": "200K", "in": 0.10, "out": 0.50,  "cache": 0.01},
    "gpt-6.3-astra":         {"name": "GPT-6.3 Astra",         "provider": "OpenAI",    "ctx": "1M",   "in": 8.00, "out": 40.00, "cache": 0.40},
    "gpt-6.2-sol":           {"name": "GPT-6.2 Sol",           "provider": "OpenAI",    "ctx": "1M",   "in": 2.00, "out": 10.00, "cache": 0.10},
    "gpt-6.1-terra":         {"name": "GPT-6.1 Terra",         "provider": "OpenAI",    "ctx": "1M",   "in": 1.00, "out": 5.00,  "cache": 0.05},
    "gpt-6-luna":            {"name": "GPT-6 Luna",            "provider": "OpenAI",    "ctx": "1M",   "in": 0.10, "out": 0.50,  "cache": 0.01},
    "gpt-5.6-sol":           {"name": "GPT-5.6 Sol",           "provider": "OpenAI",    "ctx": "1M",   "in": 5.00, "out": 30.00, "cache": 0.50},
    "gemini-4-carbon":       {"name": "Gemini 4 Carbon",       "provider": "Google",    "ctx": "1M",   "in": 4.00, "out": 20.00, "cache": 0.20},
    "gemini-4-neon":         {"name": "Gemini 4 Neon",         "provider": "Google",    "ctx": "1M",   "in": 3.00, "out": 15.00, "cache": 0.15},
    "gemini-4-helium":       {"name": "Gemini 4 Helium",       "provider": "Google",    "ctx": "1M",   "in": 1.50, "out": 7.50,  "cache": 0.075},
    "gemini-3.8-flash":      {"name": "Gemini 3.8 Flash",      "provider": "Google",    "ctx": "1M",   "in": 1.50, "out": 7.50,  "cache": 0.075},
    "gemini-3.5-flash-lite": {"name": "Gemini 3.5 Flash-Lite", "provider": "Google",    "ctx": "1M",   "in": 0.30, "out": 2.50,  "cache": 0.03},
    "deepseek-v4-pro":       {"name": "DeepSeek V4 Pro",       "provider": "DeepSeek",  "ctx": "256K", "in": 1.32, "out": 3.48,  "cache": 0.03},
    "deepseek-v4.1-flash":   {"name": "DeepSeek V4.1 Flash",   "provider": "DeepSeek",  "ctx": "256K", "in": 0.14, "out": 0.28,  "cache": 0.003},
    "grok-5":                {"name": "Grok 5",                "provider": "xAI",       "ctx": "1M",   "in": 2.00, "out": 6.00,  "cache": 0.20},
    "grok-4.7":              {"name": "Grok 4.7",              "provider": "xAI",       "ctx": "1M",   "in": 2.20, "out": 6.60,  "cache": 0.55},
    "grok-4.2":              {"name": "Grok 4.2",              "provider": "xAI",       "ctx": "1M",   "in": 1.25, "out": 2.50,  "cache": 0.20},
    "qwen4-max":             {"name": "Qwen4 Max",             "provider": "国产",      "ctx": "1M",   "in": 1.50, "out": 4.50,  "cache": 0.075},
    "qwen-3.5-plus":         {"name": "Qwen 3.5 Plus",         "provider": "国产",      "ctx": "1M",   "in": 0.40, "out": 2.40,  "cache": 0.04},
    "glm-5.3":               {"name": "GLM-5.3",               "provider": "国产",      "ctx": "256K", "in": 1.40, "out": 4.40,  "cache": 0.20},
    "kimi-k3.1-pro":         {"name": "Kimi K3.1 Pro",         "provider": "国产",      "ctx": "256K", "in": 2.00, "out": 10.00, "cache": 0.20},
    "minimax-m4":            {"name": "MiniMax M4",            "provider": "国产",      "ctx": "512K", "in": 0.80, "out": 3.10,  "cache": 0.08},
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
    ap.add_argument("--model", choices=list(MODELS.keys()), default="claude-sonnet-5.6")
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
