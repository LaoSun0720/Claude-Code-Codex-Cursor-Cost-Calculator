/* AIBuy AI Coding Break-Even & Relay Multiplier Reverse Calculator (v1.1.0)
 * Reads daily synced data/live_prices.json (no API keys, zero tracking).
 */
(function () {
  "use strict";

  var eco = window.AIBuyEco;
  var $ = function (id) { return document.getElementById(id); };

  var MODELS = {
    "claude-sonnet-4.6": { name: "Claude Sonnet 4.6", in: 3.0, out: 15.0, cache: 0.30, cats: ["Claude", "Cursor"] },
    "claude-opus-4.6":   { name: "Claude Opus 4.6",   in: 15.0, out: 75.0, cache: 1.50, cats: ["Claude"] },
    "gpt-5.2-codex":     { name: "GPT-5.2 / Codex",   in: 1.75, out: 14.0, cache: 0.175, cats: ["ChatGPT", "Cursor"] },
    "gemini-2.5-pro":    { name: "Gemini 2.5 Pro",    in: 1.25, out: 10.0, cache: 0.125, cats: ["Gemini"] },
    "deepseek-r1-v3":    { name: "DeepSeek R1 / V3",  in: 0.55, out: 2.19, cache: 0.14, cats: [] }
  };

  var PRESETS = {
    light: { inM: 0.6, outM: 0.1, cache: 40, days: 22 },
    daily: { inM: 3.0, outM: 0.4, cache: 65, days: 22 },
    heavy: { inM: 10.0, outM: 1.2, cache: 80, days: 24 },
    agent: { inM: 25.0, outM: 3.0, cache: 85, days: 26 }
  };

  var state = {
    mode: "calc",
    revCur: "USD",
    liveData: { updatedAt: "", items: [] },
    lastReport: ""
  };

  function num(id, fallback) {
    var v = parseFloat($(id).value);
    return Number.isFinite(v) ? v : (fallback || 0);
  }

  function populateModelSelects() {
    var opts = Object.keys(MODELS).map(function (k) {
      return '<option value="' + eco.esc(k) + '">' + eco.esc(MODELS[k].name) + '</option>';
    }).join("");
    $("calcModel").innerHTML = opts;
    $("revModel").innerHTML = opts;
    $("calcModel").value = "claude-sonnet-4.6";
    $("revModel").value = "claude-sonnet-4.6";
    applyModelRates("claude-sonnet-4.6");
  }

  function applyModelRates(key) {
    var m = MODELS[key] || MODELS["claude-sonnet-4.6"];
    $("rateIn").value = String(m.in);
    $("rateOut").value = String(m.out);
    $("rateCache").value = String(m.cache);
  }

  function syncPair(rangeId, numId, onChange) {
    var r = $(rangeId), n = $(numId);
    r.addEventListener("input", function () { n.value = r.value; onChange(); });
    n.addEventListener("input", function () {
      var v = parseFloat(n.value);
      if (Number.isFinite(v)) {
        r.value = String(Math.min(parseFloat(r.max), Math.max(parseFloat(r.min), v)));
      }
      onChange();
    });
  }

  function fmtCny(v) {
    return "¥" + (Math.abs(v) >= 1000 ? v.toFixed(0) : v.toFixed(2));
  }

  function switchMode(mode) {
    state.mode = mode;
    $("panel-calc").hidden = mode !== "calc";
    $("panel-relay").hidden = mode !== "relay";
    var btn = document.querySelector('#costModeNav > button[data-mode="' + mode + '"]');
    if (btn) eco.setSegActive($("costModeNav"), btn);
    eco.rescanGlass();
    if (mode === "relay") renderReverse();
    else renderCalc();
  }

  function renderLivePricesTable() {
    var tbody = $("livePricesBody");
    var items = state.liveData.items || [];
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--ui-faint);padding:20px;">暂无同步价格数据</td></tr>';
      return;
    }
    tbody.innerHTML = items.map(function (it) {
      return (
        '<tr>' +
          '<td><b>' + eco.esc(it.label) + '</b></td>' +
          '<td class="num" style="color:var(--ui-emerald);font-weight:700;">¥' + Number(it.minCny).toFixed(2) + '</td>' +
          '<td class="num" style="color:var(--ui-muted);">¥' + Number(it.medianCny).toFixed(2) + '</td>' +
          '<td class="num">' + Number(it.availableCount || 0) + '</td>' +
          '<td><a href="' + eco.esc(it.url || "https://aibuy.top/deals") + '" target="_blank" rel="noopener">核验 ↗</a></td>' +
        '</tr>'
      );
    }).join("");
  }

  function renderCalc() {
    var mKey = $("calcModel").value;
    var m = MODELS[mKey] || MODELS["claude-sonnet-4.6"];
    var rIn = Math.max(0, num("rateIn", m.in));
    var rOut = Math.max(0, num("rateOut", m.out));
    var rCache = Math.max(0, num("rateCache", m.cache));
    var inM = Math.max(0, num("inMNum", 3));
    var outM = Math.max(0, num("outMNum", 0.4));
    var hit = Math.max(0, Math.min(98, num("cacheNum", 65))) / 100;
    var days = Math.max(1, num("daysNum", 22));
    var mult = Math.max(0.01, num("relayMult", 0.3));
    var relayFx = Math.max(0.1, num("relayFx", 7.2));
    var offFx = Math.max(0.1, num("officialFx", 7.2));

    var dailyUsd = inM * (1 - hit) * rIn + inM * hit * rCache + outM * rOut;
    var monthlyUsd = dailyUsd * days;
    var officialCny = monthlyUsd * offFx;
    var relayCny = monthlyUsd * mult * relayFx;

    var options = [
      { name: "官方 API (" + m.name + ")", type: "api", cny: officialCny },
      { name: "中转 API (" + mult.toFixed(2) + "× / " + relayFx.toFixed(1) + ")", type: "relay", cny: relayCny }
    ];

    (state.liveData.items || []).forEach(function (it) {
      if (m.cats.length && m.cats.indexOf(it.category) === -1) return;
      if (Number(it.minCny) > 0) {
        options.push({ name: it.label + " 底价", type: "sub", cny: Number(it.minCny) });
      }
    });

    options.sort(function (a, b) { return a.cny - b.cny; });
    var best = options[0];
    var savedVsOfficial = Math.max(0, officialCny - best.cny);

    $("kpiOfficial").textContent = fmtCny(officialCny);
    $("kpiOfficialUsd").textContent = "$" + monthlyUsd.toFixed(2) + " / 月";
    $("kpiRelay").textContent = fmtCny(relayCny);
    $("kpiRelayMeta").textContent = mult.toFixed(2) + "× · 汇率 " + relayFx.toFixed(1);
    $("kpiBestSave").textContent = savedVsOfficial > 0 ? ("省 " + fmtCny(savedVsOfficial)) : "已是最低";
    $("kpiBestName").textContent = best.name + "（" + fmtCny(best.cny) + "/月）";

    var badge = $("verdictBadge");
    var vt = $("verdictText");
    if (best.type === "sub") {
      badge.className = "eco-badge is-ok";
      badge.textContent = "订阅更划算";
      vt.textContent = "当前用量下，「" + best.name + "」比官方 API 便宜 " + fmtCny(savedVsOfficial) + "/月" +
        (relayCny > best.cny ? "，比中转 API 省 " + fmtCny(relayCny - best.cny) + "/月。" : "。");
    } else if (best.type === "relay") {
      badge.className = "eco-badge is-info";
      badge.textContent = "中转更低";
      vt.textContent = "按标称 " + mult.toFixed(2) + "× 折算低于订阅，但建议用「中转倍率反推」核验是否偷倍率。";
    } else {
      badge.className = "eco-badge is-warn";
      badge.textContent = "用量较轻";
      vt.textContent = "当前月用量低于订阅底价，直连官方 API 按量付费最透明省心。";
    }

    var maxCny = Math.max.apply(null, options.map(function (o) { return o.cny; }).concat([1]));
    $("costBars").innerHTML = options.slice(0, 7).map(function (o, idx) {
      var pct = Math.max(2, Math.min(100, (o.cny / maxCny) * 100));
      var cls = "bar-row" + (idx === 0 ? " is-best" : (o.type === "relay" ? " is-relay" : (o.type === "api" ? " is-api" : "")));
      return (
        '<div class="' + cls + '">' +
          '<span class="bar-name" title="' + eco.esc(o.name) + '">' + eco.esc(o.name) + '</span>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
          '<span class="bar-val">' + fmtCny(o.cny) + '</span>' +
        '</div>'
      );
    }).join("");

    state.lastReport = [
      "【AIBuy 成本测算】" + m.name + "（日均 " + inM + "M In / " + outM + "M Out / 缓存 " + Math.round(hit * 100) + "% / " + days + " 天）",
      "官方 API：" + fmtCny(officialCny) + "/月（$" + monthlyUsd.toFixed(2) + "）",
      "中转 API：" + fmtCny(relayCny) + "/月（" + mult.toFixed(2) + "× / 汇率 " + relayFx + "）",
      "最省方案：" + best.name + " = " + fmtCny(best.cny) + "/月（较官方省 " + fmtCny(savedVsOfficial) + "）",
      "实时底价核验：https://aibuy.top/deals"
    ].join("\n");
  }

  function renderReverse() {
    var m = MODELS[$("revModel").value] || MODELS["claude-sonnet-4.6"];
    var inTok = Math.max(0, num("revInTok", 0));
    var outTok = Math.max(0, num("revOutTok", 0));
    var cacheTok = Math.max(0, num("revCacheTok", 0));
    var claimMult = Math.max(0.01, num("revClaimMult", 1));
    var chargeRaw = Math.max(0, num("revCharge", 0));
    var fx = Math.max(0.1, num("revFx", 7.2));

    var offUsd = (inTok / 1e6) * m.in + (outTok / 1e6) * m.out + (cacheTok / 1e6) * m.cache;
    var offCny = offUsd * fx;
    var claimUsd = offUsd * claimMult;
    var claimCny = claimUsd * fx;
    var actualUsd = state.revCur === "CNY" ? (chargeRaw / fx) : chargeRaw;
    var actualCny = state.revCur === "CNY" ? chargeRaw : (chargeRaw * fx);

    var effMult = offUsd > 0 ? (actualUsd / offUsd) : 0;
    var premiumPct = claimMult > 0 ? (((effMult - claimMult) / claimMult) * 100) : 0;
    var diffUsd = actualUsd - claimUsd;
    var diffCny = actualCny - claimCny;

    var multEl = $("revEffMult");
    var badge = $("revBadge");
    multEl.textContent = effMult.toFixed(2) + "×";
    $("revPremiumText").textContent = "相对标称 " + claimMult.toFixed(2) + "×：偏差 " + (premiumPct >= 0 ? "+" : "") + premiumPct.toFixed(1) + "%";
    $("revPremiumPct").textContent = (premiumPct >= 0 ? "+" : "") + premiumPct.toFixed(1) + "%";

    if (premiumPct > 25) {
      multEl.className = "rev-mult-big is-bad";
      badge.className = "eco-badge is-bad";
      badge.textContent = "疑似虚标偷倍率";
      $("revPremiumPct").style.color = "var(--ui-danger-ink)";
    } else if (premiumPct > 8) {
      multEl.className = "rev-mult-big is-warn";
      badge.className = "eco-badge is-warn";
      badge.textContent = "扣费偏高";
      $("revPremiumPct").style.color = "var(--ui-warn-ink)";
    } else {
      multEl.className = "rev-mult-big is-ok";
      badge.className = "eco-badge is-ok";
      badge.textContent = "计费正常";
      $("revPremiumPct").style.color = "var(--ui-emerald)";
    }

    $("revOffCost").textContent = "$" + offUsd.toFixed(4) + " / ¥" + offCny.toFixed(4);
    $("revClaimCost").textContent = "$" + claimUsd.toFixed(4) + " / ¥" + claimCny.toFixed(4);
    $("revActualCost").textContent = "$" + actualUsd.toFixed(4) + " / ¥" + actualCny.toFixed(4);
    $("revDiffCost").textContent = (diffUsd >= 0 ? "+" : "") + "$" + diffUsd.toFixed(4) + " / " + (diffCny >= 0 ? "+" : "") + "¥" + diffCny.toFixed(4);
    $("revMonthDiff").textContent = (diffCny >= 0 ? "多花 ¥" : "节省 ¥") + Math.abs(diffCny * 300).toFixed(2);

    var maxM = Math.max(1.0, claimMult, effMult, 0.1);
    $("revBars").innerHTML = [
      { label: "官方基准 1.00×", val: 1.0, text: "1.00×", cls: "bar-row is-api" },
      { label: "平台标称倍率", val: claimMult, text: claimMult.toFixed(2) + "×", cls: "bar-row is-relay" },
      { label: "实测有效倍率", val: effMult, text: effMult.toFixed(2) + "×", cls: "bar-row" + (premiumPct <= 8 ? " is-best" : "") }
    ].map(function (b) {
      var w = Math.max(3, Math.min(100, (b.val / maxM) * 100));
      var fillStyle = (b.label === "实测有效倍率" && premiumPct > 25)
        ? "background:var(--ui-danger-ink);"
        : (b.label === "实测有效倍率" && premiumPct > 8 ? "background:var(--ui-warn-ink);" : "");
      return (
        '<div class="' + b.cls + '">' +
          '<span class="bar-name">' + eco.esc(b.label) + '</span>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + w.toFixed(1) + '%;' + fillStyle + '"></div></div>' +
          '<span class="bar-val">' + eco.esc(b.text) + '</span>' +
        '</div>'
      );
    }).join("");
  }

  async function loadLivePrices() {
    try {
      var resp = await fetch("./data/live_prices.json", { cache: "no-store" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      var data = await resp.json();
      state.liveData = data || { updatedAt: "", items: [] };
      $("syncBadge").textContent = "已同步 " + (state.liveData.updatedAt || "最新");
    } catch (_e) {
      $("syncBadge").textContent = "离线参考模式";
      state.liveData = {
        updatedAt: "",
        items: [
          { label: "Claude Pro", minCny: 128, medianCny: 156, availableCount: 0, category: "Claude", url: "https://aibuy.top/deals" },
          { label: "Claude Max 5x", minCny: 490, medianCny: 1300, availableCount: 0, category: "Claude", url: "https://aibuy.top/deals" },
          { label: "GPT Plus 成品号", minCny: 55.12, medianCny: 78, availableCount: 0, category: "ChatGPT", url: "https://aibuy.top/deals" }
        ]
      };
    }
    renderLivePricesTable();
    renderCalc();
  }

  function bindSeg(id, onVal) {
    var seg = $(id);
    if (!seg) return;
    seg.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
      if (!btn || !seg.contains(btn)) return;
      eco.setSegActive(seg, btn);
      onVal(btn);
    });
  }

  function init() {
    populateModelSelects();

    bindSeg("costModeNav", function (btn) { switchMode(btn.getAttribute("data-mode")); });
    bindSeg("segPresets", function (btn) {
      var p = PRESETS[btn.getAttribute("data-preset")];
      if (!p) return;
      $("inMNum").value = $("inMRange").value = String(p.inM);
      $("outMNum").value = $("outMRange").value = String(p.outM);
      $("cacheNum").value = $("cacheRange").value = String(p.cache);
      $("daysNum").value = $("daysRange").value = String(p.days);
      renderCalc();
    });
    bindSeg("segRevCur", function (btn) {
      state.revCur = btn.getAttribute("data-cur") === "CNY" ? "CNY" : "USD";
      renderReverse();
    });

    $("calcModel").addEventListener("change", function () {
      applyModelRates($("calcModel").value);
      renderCalc();
    });
    ["rateIn", "rateOut", "rateCache", "relayMult", "relayFx", "officialFx"].forEach(function (id) {
      $(id).addEventListener("input", renderCalc);
    });

    syncPair("inMRange", "inMNum", renderCalc);
    syncPair("outMRange", "outMNum", renderCalc);
    syncPair("cacheRange", "cacheNum", renderCalc);
    syncPair("daysRange", "daysNum", renderCalc);

    $("copyReportBtn").addEventListener("click", function () {
      eco.copy(state.lastReport, "已复制测算结论");
    });

    ["revModel", "revInTok", "revOutTok", "revCacheTok", "revClaimMult", "revCharge", "revFx"].forEach(function (id) {
      $(id).addEventListener("input", renderReverse);
      $(id).addEventListener("change", renderReverse);
    });

    $("revSampleBtn").addEventListener("click", function () {
      $("revModel").value = "claude-sonnet-4.6";
      $("revInTok").value = "12000";
      $("revOutTok").value = "2500";
      $("revCacheTok").value = "40000";
      $("revClaimMult").value = "1.00";
      state.revCur = "USD";
      var usdBtn = document.querySelector('#segRevCur > button[data-cur="USD"]');
      if (usdBtn) eco.setSegActive($("segRevCur"), usdBtn);
      // Official = (12000*3 + 2500*15 + 40000*0.3)/1e6 = 0.0855 USD -> 1.72x = 0.1471 USD
      $("revCharge").value = "0.1471";
      renderReverse();
      eco.toast("已填入 1.72× 虚标样例");
    });

    renderCalc();
    renderReverse();
    loadLivePrices();
    eco.rescanGlass();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
