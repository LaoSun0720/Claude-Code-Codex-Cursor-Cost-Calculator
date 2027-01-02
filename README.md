# CostLab · AI Coding Cost & Relay Multiplier Workbench — from AIBuy

> **Live Web Workbench / 在线工作台:** [https://laosun0720.github.io/Claude-Code-Codex-Cursor-Cost-Calculator/](https://laosun0720.github.io/Claude-Code-Codex-Cursor-Cost-Calculator/)

**CostLab (`v1.4.0`, MIT)** is a free, zero-signup, local-first web workbench and zero-dependency Python CLI for comparing monthly AI coding costs across **24 verified January 2027 models** (Claude Fable 5.2 / Opus 5.6 / Sonnet 5.6 / Haiku 5.5, GPT-6.3 Astra / 6.2 Sol / 6.1 Terra / 6 Luna / 5.6 Sol, Gemini 4 Carbon / Neon / Helium / 3.8 Flash / 3.5 Flash-Lite, DeepSeek V4 Pro / V4.1 Flash, Grok 5 / 4.7 / 4.2, Qwen4 Max / 3.5 Plus, GLM-5.3, Kimi K3.1 Pro, MiniMax M4). Estimate official API costs with prompt-cache hits, compare against third-party relay multipliers and daily-synced subscription prices, or audit billing logs to uncover inflated effective multipliers.

**CostLab**（`from AIBuy`）**v1.4.0** 开源全视口双栏工作台（零原生 `<select>`、毛玻璃模型选择器、动态光谱条与滚动数字），支持两大模式：

- **订阅 vs API**：内置 `轻度 / 日常编程 / 重度 Claude Code / 高并发 Agent` 四档预设，覆盖 **24 款 2027 年 1 月最新模型** 官方费率与缓存命中率，实时对比官方 API、中转倍率与每日同步的 `aibuy.top` 13 项订阅底价。
- **倍率反推**：输入单条请求日志的 `Input / Output / Cache Read Tokens`、标称倍率与实际扣费（支持 `USD / CNY`），一键反推**实际有效倍率**、相对标称溢价 % 与月度多花差额，快速识破 `billing_units` 偷倍率。

<table>
  <tr>
    <td width="50%" align="center"><b>Light Mode · Model Picker</b><br/><img src="./docs/screenshots/costlab-light.png" alt="CostLab Light Mode with Frosted-Glass Model Picker" width="100%"/></td>
    <td width="50%" align="center"><b>Dark Mode · GPT-6.2 Sol Selected</b><br/><img src="./docs/screenshots/costlab-dark.png" alt="CostLab Dark Mode with GPT-6.2 Sol Selected" width="100%"/></td>
  </tr>
</table>

## 今日订阅参考底价（每 12 小时自动同步）

<!-- LIVE_PRICES_START -->
> 同步时间：`2027-01-02 12:15 CST`（来源：[aibuy.top/deals](https://aibuy.top/deals)）

| 订阅项 | 匹配规格 | 今日去噪底价 | 市场中位价 | 在售 | 核验 |
| --- | --- | ---: | ---: | ---: | --- |
| Claude Pro | Claude Pro 代充 | **¥128.00** | ¥162.72 | 32 | [比价 ↗](https://aibuy.top/share/price/4d4cade2e889e33c27b50faa) |
| Claude Max 5x | Claude Max 5x 成品号 | **¥490.00** | ¥1300.00 | 16 | [比价 ↗](https://aibuy.top/share/price/d2ff3c4d5cf94a251f2885ea) |
| Claude Max 20x | Claude Max 20x 速刷号 | **¥1280.00** | ¥1280.00 | 1 | [比价 ↗](https://aibuy.top/share/price/01fb7ae86282171e2f6bcc17) |
| GPT Plus 正价代充 | GPT Plus 卡充代充 | **¥88.00** | ¥118.80 | 170 | [比价 ↗](https://aibuy.top/share/price/a506f5d086688c1318361622) |
| GPT Plus 满月成品号 | GPT Plus 满月成品号 | **¥55.12** | ¥77.00 | 103 | [比价 ↗](https://aibuy.top/share/price/1896796d682e7c51643cf654) |
| GPT Pro 100 代充 | GPT Pro 100 代充 | **¥570.00** | ¥650.00 | 194 | [比价 ↗](https://aibuy.top/share/price/f8fc3f137ffcb56081d21d55) |
| GPT Pro 200 代充 | GPT Pro 200 代充 | **¥949.80** | ¥1090.00 | 165 | [比价 ↗](https://aibuy.top/share/price/5eb64a941e71f09cffe62f8a) |
| Cursor Pro | Cursor Pro 成品号 | **¥80.00** | ¥80.00 | 1 | [比价 ↗](https://aibuy.top/share/price/fd09908b75833d1409be811f) |
| Gemini Pro 代充 | Gemini Pro 代充 | **¥48.00** | ¥132.50 | 67 | [比价 ↗](https://aibuy.top/share/price/fc897b98ac9928181f91bb03) |
| Gemini Ultra 5x | Gemini Ultra 5x 代充 | **¥475.00** | ¥667.80 | 60 | [比价 ↗](https://aibuy.top/share/price/69bf035f268dc7c12f4f3b0a) |
| Grok Plus | Grok Plus 代充 | **¥51.00** | ¥60.72 | 28 | [比价 ↗](https://aibuy.top/share/price/87c334840a4c455813d7a11e) |
| Copilot Pro | Copilot Pro 成品号 | **¥75.00** | ¥75.00 | 1 | [比价 ↗](https://aibuy.top/share/price/0ee8e53b08c539fb7290be77) |
| Kiro Pro | Kiro Pro 成品号 | **¥140.30** | ¥140.30 | 8 | [比价 ↗](https://aibuy.top/share/price/1bcc09a90a559e4bc7580799) |
<!-- LIVE_PRICES_END -->

## CLI 用法

```bash
python3 cost_calc.py --model claude-sonnet-5.6 --in-m 2.0 --out-m 0.3 --cache 0.6 --relay-mult 0.3
python3 -m unittest test_calc.py
```

## AIBuy 开源生态

- [aibuy.top/deals](https://aibuy.top/deals)（完整 145+ 规格去噪比价） ｜ [03 号回本攻略](https://aibuy.top/guides/03-claude-max-api-break-even.html) ｜ [防骗黑名单](https://aibuy.top/risk)
- [Sub2API-NewAPI-Relay-Benchmark-CN](https://github.com/LaoSun0720/Sub2API-NewAPI-Relay-Benchmark-CN)（检测中转站 Claude `billing_units` 1.7× 虚标偷倍率）
- [KeyMint · 离线 2FA 与卡密工作台](https://laosun0720.github.io/Local-2FA-TOTP-Vault-CN/)
- [ConfigDeck · AI CLI 配置与中转切换台](https://laosun0720.github.io/AI-CLI-Config-Studio/)

MIT License © 2027 CostLab · from AIBuy
