# 🧮 2027 Claude Code / Codex / Cursor 真实成本与订阅回本计算器

> **在线交互计算器：** [https://laosun0720.github.io/Claude-Code-Codex-Cursor-Cost-Calculator/](https://laosun0720.github.io/Claude-Code-Codex-Cursor-Cost-Calculator/)

输入每日 Input / Output / Prompt 缓存命中率 Token 数与中转倍率，一键算出 **官方 API vs 中转 API vs 订阅底价** 的真实月度成本与回本临界点。

## 今日订阅参考底价（每 12 小时自动同步）

<!-- LIVE_PRICES_START -->
> 同步时间：`2027-01-02 00:16 CST`（来源：[aibuy.top/deals](https://aibuy.top/deals)）

| 订阅项 | 匹配规格 | 今日去噪底价 | 市场中位价 | 在售 | 核验 |
| --- | --- | ---: | ---: | ---: | --- |
| Claude Pro | Claude Pro 代充 | **¥128.00** | ¥156.88 | 31 | [比价 ↗](https://aibuy.top/share/price/4d4cade2e889e33c27b50faa) |
| Claude Max 5x | Claude Max 5x 成品号 | **¥490.00** | ¥1300.00 | 17 | [比价 ↗](https://aibuy.top/share/price/d2ff3c4d5cf94a251f2885ea) |
| Claude Max 20x | Claude Max 20x 速刷号 | **¥1280.00** | ¥1280.00 | 1 | [比价 ↗](https://aibuy.top/share/price/01fb7ae86282171e2f6bcc17) |
| GPT Plus 正价代充 | GPT Plus 卡充代充 | **¥88.00** | ¥118.00 | 178 | [比价 ↗](https://aibuy.top/share/price/a506f5d086688c1318361622) |
| GPT Plus 满月成品号 | GPT Plus 满月成品号 | **¥55.12** | ¥78.00 | 107 | [比价 ↗](https://aibuy.top/share/price/1896796d682e7c51643cf654) |
| GPT Pro 100 代充 | GPT Pro 100 代充 | **¥573.00** | ¥650.00 | 207 | [比价 ↗](https://aibuy.top/share/price/f8fc3f137ffcb56081d21d55) |
| GPT Pro 200 代充 | GPT Pro 200 代充 | **¥949.89** | ¥1090.00 | 178 | [比价 ↗](https://aibuy.top/share/price/5eb64a941e71f09cffe62f8a) |
| Cursor Pro | Cursor Pro 成品号 | **¥80.00** | ¥80.00 | 1 | [比价 ↗](https://aibuy.top/share/price/fd09908b75833d1409be811f) |
| Gemini Pro 代充 | Gemini Pro 代充 | **¥48.00** | ¥130.00 | 71 | [比价 ↗](https://aibuy.top/share/price/fc897b98ac9928181f91bb03) |
| Gemini Ultra 5x | Gemini Ultra 5x 代充 | **¥475.00** | ¥678.40 | 62 | [比价 ↗](https://aibuy.top/share/price/69bf035f268dc7c12f4f3b0a) |
<!-- LIVE_PRICES_END -->

## CLI 用法

```bash
python3 cost_calc.py --model claude-sonnet-4.6 --in-m 2.0 --out-m 0.3 --cache 0.6 --relay-mult 0.3
python3 -m unittest test_calc.py
```

## 配套防坑工具

- [aibuy.top/deals](https://aibuy.top/deals)（完整 145+ 规格去噪比价） ｜ [03 号回本攻略](https://aibuy.top/guides/03-claude-max-api-break-even.html)
- [Sub2API-NewAPI-Relay-Benchmark-CN](https://github.com/LaoSun0720/Sub2API-NewAPI-Relay-Benchmark-CN)（检测中转站 Claude `billing_units` 1.7× 虚标偷倍率）
- [Local-2FA-TOTP-Vault-CN](https://laosun0720.github.io/Local-2FA-TOTP-Vault-CN/)（离线本地 2FA 管理器）

MIT License © 2027 AIBuy
