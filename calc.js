/* Zero-dependency AI Coding Subscription vs API Break-Even Calculator. */
(function () {
  "use strict";
  var THEME_KEY = "aibuy_cost_calc_theme";
  var MODELS = {
    "claude-sonnet-4.6": { name: "Claude Sonnet 4.6", inP: 3.0, outP: 15.0, cacheP: 0.3 },
    "claude-opus-4.6": { name: "Claude Opus 4.6", inP: 15.0, outP: 75.0, cacheP: 1.5 },
    "gpt-5.2-codex": { name: "GPT-5.2 / Codex", inP: 1.75, outP: 14.0, cacheP: 0.175 },
    "gemini-2.5-pro": { name: "Gemini 2.5 Pro", inP: 1.25, outP: 10.0, cacheP: 0.125 }
  };
  var FALLBACK_PRICES = {
    updatedAt: "内置参考价（离线）",
    items: [
      { key: "gpt_plus_acct", label: "GPT Plus 满月成品号", specName: "GPT Plus 满月成品号", minCny: 59.81, medianCny: 78.0, availableCount: 0, url: "https://aibuy.top/deals" },
      { key: "gpt_plus_topup", label: "GPT Plus 正价代充", specName: "GPT Plus 卡充代充", minCny: 104.72, medianCny: 118.0, availableCount: 0, url: "https://aibuy.top/deals" },
      { key: "claude_pro", label: "Claude Pro", specName: "Claude Pro", minCny: 140.0, medianCny: 165.0, availableCount: 0, url: "https://aibuy.top/deals" },
      { key: "cursor_pro", label: "Cursor Pro", specName: "Cursor Pro", minCny: 135.0, medianCny: 155.0, availableCount: 0, url: "https://aibuy.top/deals" }
    ]
  };
  var liveData = FALLBACK_PRICES;
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t === "dark" ? "dark" : "light");
    try { localStorage.setItem(THEME_KEY, t === "dark" ? "dark" : "light"); } catch (_e) {}
  }

  function num(id, def) {
    var v = parseFloat($(id).value);
    return isFinite(v) && v >= 0 ? v : def;
  }

  function recompute() {
    var mKey = $("modelSelect").value;
    var m = MODELS[mKey] || MODELS["claude-sonnet-4.6"];
    var inM = num("inM", 2.0);
    var outM = num("outM", 0.3);
    var hit = Math.max(0, Math.min(0.95, num("cachePct", 60) / 100));
    var days = Math.max(1, num("days", 22));
    var fx = num("fxRate", 7.2);
    var rMult = num("relayMult", 0.3);
    var rFx = num("relayFx", 7.2);

    var dailyUsd = inM * (1 - hit) * m.inP + inM * hit * m.cacheP + outM * m.outP;
    var monthlyUsd = dailyUsd * days;
    var officialCny = monthlyUsd * fx;
    var relayCny = monthlyUsd * rMult * rFx;

    $("kpiOfficial").textContent = "¥" + officialCny.toFixed(0);
    $("kpiUsd").textContent = "$" + monthlyUsd.toFixed(1) + " / 月";
    $("kpiRelay").textContent = "¥" + relayCny.toFixed(0);
    $("kpiRelaySub").textContent = rMult + "x 倍率 · ¥" + rFx + "/刀";

    var items = liveData.items || [];
    var rows = [
      { name: "官方 API (" + m.name + ")", price: officialCny },
      { name: "中转 API (" + rMult + "x)", price: relayCny }
    ];
    items.forEach(function (it) {
      if (it.minCny > 0) rows.push({ name: it.label, price: Number(it.minCny) });
    });
    rows.sort(function (a, b) { return a.price - b.price; });
    var best = rows[0];
    $("kpiBest").textContent = "¥" + best.price.toFixed(0);
    $("kpiBestSub").textContent = best.name;

    var maxP = Math.max.apply(null, rows.map(function (r) { return r.price; }).concat([1]));
    $("bars").innerHTML = rows.slice(0, 8).map(function (r, idx) {
      var pct = Math.max(2, Math.min(100, (r.price / maxP) * 100));
      return '<div class="bar-row">' +
        '<div class="bar-name">' + esc(r.name) + '</div>' +
        '<div class="bar-track"><div class="bar-fill' + (idx === 0 ? " best" : "") + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
        '<div class="bar-val">¥' + r.price.toFixed(1) + '</div>' +
      '</div>';
    }).join("");

    $("priceRows").innerHTML = items.map(function (it) {
      return "<tr>" +
        "<td><strong>" + esc(it.label) + "</strong></td>" +
        "<td>" + esc(it.specName) + "</td>" +
        '<td><strong style="color:var(--green)">¥' + Number(it.minCny).toFixed(2) + "</strong></td>" +
        "<td>¥" + Number(it.medianCny).toFixed(2) + "</td>" +
        "<td>" + (it.availableCount || "-") + "</td>" +
        '<td><a href="' + esc(it.url) + '" target="_blank" rel="noopener">核验 ↗</a></td>' +
      "</tr>";
    }).join("");
  }

  var saved = "";
  try { saved = localStorage.getItem(THEME_KEY) || ""; } catch (_e) {}
  applyTheme(saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("themeBtn").addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  ["modelSelect", "inM", "outM", "cachePct", "days", "relayMult", "relayFx", "fxRate"].forEach(function (id) {
    $(id).addEventListener("input", recompute);
    $(id).addEventListener("change", recompute);
  });

  recompute();
  fetch("./data/live_prices.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (d && Array.isArray(d.items) && d.items.length) {
        liveData = d;
        $("syncBadge").textContent = "✅ 已同步最新行情：" + (d.updatedAt || "今日") + "（共 " + d.items.length + " 项订阅底价）";
        recompute();
      } else {
        $("syncBadge").textContent = "使用内置参考价（点击完整比价库查看实时报价）";
      }
    })
    .catch(function () {
      $("syncBadge").textContent = "离线参考模式（可前往 aibuy.top 查看实时行情）";
    });
})();
