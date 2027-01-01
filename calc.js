/* CostLab · from AIBuy (v1.4.0)
 * - 24 verified January 2027 models (Claude 5.6 / Fable 5.2, GPT-6.3 / 6.2 Sol, Gemini 4, DeepSeek V4, Grok 5, Qwen4 Max, GLM-5.3, Kimi K3.1 Pro, MiniMax M4)
 * - Custom portal-mounted frosted-glass Model Picker (zero native <select>)
 * - Blur-slide rolling digits (AIBuyEco.rollText) & gradient spectrum bars
 */
(function () {
  "use strict";

  var eco = window.AIBuyEco;
  var icons = window.AIBuyBrandIcons;
  var $ = function (id) { return document.getElementById(id); };

  var PROVIDERS = ["全部", "Anthropic", "OpenAI", "Google", "DeepSeek", "xAI", "国产"];

  var MODEL_LIST = [
    { key: "claude-fable-5.2",      name: "Claude Fable 5.2",      provider: "Anthropic", icon: "claude",   ctx: "1M",   tag: "旗舰",     in: 8.00, out: 40.00, cache: 0.20,  cats: ["Claude", "Cursor", "Kiro"], desc: "顶级复杂推理与超长程 Agent" },
    { key: "claude-opus-5.6",       name: "Claude Opus 5.6",       provider: "Anthropic", icon: "claude",   ctx: "1M",   tag: "重度编程", in: 4.00, out: 20.00, cache: 0.20,  cats: ["Claude", "Cursor", "Kiro"], desc: "旗舰代码与长程重构主力" },
    { key: "claude-sonnet-5.6",     name: "Claude Sonnet 5.6",     provider: "Anthropic", icon: "claude",   ctx: "1M",   tag: "编程主力", in: 2.00, out: 10.00, cache: 0.10,  cats: ["Claude", "Cursor", "Kiro"], desc: "Claude Code 日常黄金平衡点" },
    { key: "claude-haiku-5.5",      name: "Claude Haiku 5.5",      provider: "Anthropic", icon: "claude",   ctx: "200K", tag: "极速",     in: 0.10, out: 0.50,  cache: 0.01,  cats: ["Claude", "Cursor", "Kiro"], desc: "超低价高吞吐轻量调用" },

    { key: "gpt-6.3-astra",         name: "GPT-6.3 Astra",         provider: "OpenAI",    icon: "openai",   ctx: "1M",   tag: "旗舰",     in: 8.00, out: 40.00, cache: 0.40,  cats: ["ChatGPT", "Cursor", "GitHub Copilot"], desc: "OpenAI 最高规格深度推理旗舰" },
    { key: "gpt-6.2-sol",           name: "GPT-6.2 Sol",           provider: "OpenAI",    icon: "openai",   ctx: "1M",   tag: "主力",     in: 2.00, out: 10.00, cache: 0.10,  cats: ["ChatGPT", "Cursor", "GitHub Copilot"], desc: "全能旗舰与 Codex 主力档" },
    { key: "gpt-6.1-terra",         name: "GPT-6.1 Terra",         provider: "OpenAI",    icon: "openai",   ctx: "1M",   tag: "均衡",     in: 1.00, out: 5.00,  cache: 0.05,  cats: ["ChatGPT", "Cursor", "GitHub Copilot"], desc: "高性价比通用与日常编程" },
    { key: "gpt-6-luna",            name: "GPT-6 Luna",            provider: "OpenAI",    icon: "openai",   ctx: "1M",   tag: "极速",     in: 0.10, out: 0.50,  cache: 0.01,  cats: ["ChatGPT", "Cursor", "GitHub Copilot"], desc: "超低成本高频子任务" },
    { key: "gpt-5.6-sol",           name: "GPT-5.6 Sol",           provider: "OpenAI",    icon: "openai",   ctx: "1M",   tag: "经典",     in: 5.00, out: 30.00, cache: 0.50,  cats: ["ChatGPT", "Cursor", "GitHub Copilot"], desc: "生产级存量高频对接模型" },

    { key: "gemini-4-carbon",       name: "Gemini 4 Carbon",       provider: "Google",    icon: "gemini",   ctx: "1M",   tag: "旗舰",     in: 4.00, out: 20.00, cache: 0.20,  cats: ["Gemini", "Cursor"], desc: "谷歌最强代码与复杂推理旗舰" },
    { key: "gemini-4-neon",         name: "Gemini 4 Neon",         provider: "Google",    icon: "gemini",   ctx: "1M",   tag: "主力",     in: 3.00, out: 15.00, cache: 0.15,  cats: ["Gemini", "Cursor"], desc: "前沿规划与多模态全能主力" },
    { key: "gemini-4-helium",       name: "Gemini 4 Helium",       provider: "Google",    icon: "gemini",   ctx: "1M",   tag: "均衡",     in: 1.50, out: 7.50,  cache: 0.075, cats: ["Gemini", "Cursor"], desc: "高速日常开发主力" },
    { key: "gemini-3.8-flash",      name: "Gemini 3.8 Flash",      provider: "Google",    icon: "gemini",   ctx: "1M",   tag: "极速",     in: 1.50, out: 7.50,  cache: 0.075, cats: ["Gemini", "Cursor"], desc: "低延迟标准主力档" },
    { key: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "Google",    icon: "gemini",   ctx: "1M",   tag: "轻量",     in: 0.30, out: 2.50,  cache: 0.03,  cats: ["Gemini", "Cursor"], desc: "极低单价大批量处理" },

    { key: "deepseek-v4-pro",       name: "DeepSeek V4 Pro",       provider: "DeepSeek",  icon: "deepseek", ctx: "256K", tag: "旗舰",     in: 1.32, out: 3.48,  cache: 0.03,  cats: [], desc: "深度推理与工程代码主力" },
    { key: "deepseek-v4.1-flash",   name: "DeepSeek V4.1 Flash",   provider: "DeepSeek",  icon: "deepseek", ctx: "256K", tag: "高性价比", in: 0.14, out: 0.28,  cache: 0.003, cats: [], desc: "开源极速低价 MoE 标杆" },

    { key: "grok-5",                name: "Grok 5",                provider: "xAI",       icon: "grok",     ctx: "1M",   tag: "旗舰",     in: 2.00, out: 6.00,  cache: 0.20,  cats: ["Grok"], desc: "xAI 最新旗舰推理" },
    { key: "grok-4.7",              name: "Grok 4.7",              provider: "xAI",       icon: "grok",     ctx: "1M",   tag: "推理",     in: 2.20, out: 6.60,  cache: 0.55,  cats: ["Grok"], desc: "复杂工具调用与代码分析" },
    { key: "grok-4.2",              name: "Grok 4.2",              provider: "xAI",       icon: "grok",     ctx: "1M",   tag: "均衡",     in: 1.25, out: 2.50,  cache: 0.20,  cats: ["Grok"], desc: "低输出价长上下文档位" },

    { key: "qwen4-max",             name: "Qwen4 Max",             provider: "国产",      icon: "qwen",     ctx: "1M",   tag: "阿里",     in: 1.50, out: 4.50,  cache: 0.075, cats: [], desc: "阿里最新多模态深度思考旗舰" },
    { key: "qwen-3.5-plus",         name: "Qwen 3.5 Plus",         provider: "国产",      icon: "qwen",     ctx: "1M",   tag: "阿里",     in: 0.40, out: 2.40,  cache: 0.04,  cats: [], desc: "高性价比编程与长文主力" },
    { key: "glm-5.3",               name: "GLM-5.3",               provider: "国产",      icon: "glm",      ctx: "256K", tag: "智谱",     in: 1.40, out: 4.40,  cache: 0.20,  cats: [], desc: "智谱最新旗舰编码与 Agent" },
    { key: "kimi-k3.1-pro",         name: "Kimi K3.1 Pro",         provider: "国产",      icon: "kimi",     ctx: "256K", tag: "月之暗面", in: 2.00, out: 10.00, cache: 0.20,  cats: [], desc: "月之暗面长程 Agent 旗舰" },
    { key: "minimax-m4",            name: "MiniMax M4",            provider: "国产",      icon: "minimax",  ctx: "512K", tag: "MiniMax",  in: 0.80, out: 3.10,  cache: 0.08,  cats: [], desc: "MiniMax 最新多模态与代码旗舰" }
  ];

  var MODELS = {};
  MODEL_LIST.forEach(function (m) { MODELS[m.key] = m; });

  var PRESETS = {
    light: { inM: 0.6, outM: 0.1, cache: 40, days: 22 },
    daily: { inM: 3.0, outM: 0.4, cache: 65, days: 22 },
    heavy: { inM: 10.0, outM: 1.2, cache: 80, days: 24 },
    agent: { inM: 25.0, outM: 3.0, cache: 85, days: 26 }
  };

  var state = {
    mode: "calc",
    calcModel: "claude-sonnet-5.6",
    revModel: "claude-sonnet-5.6",
    revCur: "USD",
    liveData: { updatedAt: "", items: [] },
    lastReport: ""
  };

  /* ── Custom Frosted-Glass Model Picker Popover (Zero Native <select>) ── */
  var activePicker = null;

  function createModelPicker(hostId, initialKey, onSelect) {
    var host = $(hostId);
    if (!host) return null;

    var curKey = MODELS[initialKey] ? initialKey : MODEL_LIST[0].key;
    var filterProv = "全部";
    var searchQ = "";
    var focusedIdx = 0;
    var open = false;
    var popover = null;

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "ab-mp-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    host.appendChild(trigger);

    function renderTrigger() {
      var m = MODELS[curKey];
      trigger.innerHTML =
        icons.svg(m.icon, 20) +
        '<span class="ab-mp-trig-main">' +
          '<span class="ab-mp-trig-name">' + eco.esc(m.name) + '</span>' +
          '<span class="ab-mp-tag is-ctx">' + eco.esc(m.ctx) + '</span>' +
          '<span class="ab-mp-tag">' + eco.esc(m.tag) + '</span>' +
        '</span>' +
        '<span class="ab-mp-trig-price">$' + m.in.toFixed(2).replace(/\.00$/, "") + ' / $' + m.out.toFixed(2).replace(/\.00$/, "") + '</span>' +
        '<svg class="ab-mp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    }

    function filteredModels() {
      var q = searchQ.trim().toLowerCase();
      return MODEL_LIST.filter(function (m) {
        if (filterProv !== "全部" && m.provider !== filterProv) return false;
        if (!q) return true;
        var hay = (m.name + " " + m.provider + " " + m.tag + " " + m.desc + " " + m.key).toLowerCase();
        return hay.indexOf(q) >= 0;
      });
    }

    function positionPopover() {
      if (!popover) return;
      var r = trigger.getBoundingClientRect();
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var width = Math.min(480, Math.max(r.width, Math.min(360, vw - 24)));
      var left = Math.max(12, Math.min(r.left, vw - width - 12));
      var spaceBelow = vh - r.bottom - 14;
      var spaceAbove = r.top - 14;
      var flipUp = spaceBelow < 320 && spaceAbove > spaceBelow;
      var maxH = Math.max(240, Math.min(430, flipUp ? spaceAbove : spaceBelow));
      popover.style.width = width + "px";
      popover.style.left = left + "px";
      popover.style.maxHeight = maxH + "px";
      popover.classList.toggle("is-up", flipUp);
      if (flipUp) {
        popover.style.top = "auto";
        popover.style.bottom = (vh - r.top + 8) + "px";
      } else {
        popover.style.bottom = "auto";
        popover.style.top = (r.bottom + 8) + "px";
      }
    }

    function renderList() {
      if (!popover) return;
      var listEl = popover.querySelector(".ab-mp-list");
      var items = filteredModels();
      if (!items.length) {
        listEl.innerHTML = '<div class="ab-mp-empty">没有匹配的模型，换个关键词试试</div>';
        return;
      }
      if (focusedIdx >= items.length) focusedIdx = 0;
      var html = "";
      var lastProv = "";
      items.forEach(function (m, idx) {
        if (filterProv === "全部" && !searchQ.trim() && m.provider !== lastProv) {
          lastProv = m.provider;
          html += '<div class="ab-mp-group-lbl">' + eco.esc(m.provider) + '</div>';
        }
        var cls = "ab-mp-item" + (m.key === curKey ? " is-selected" : "") + (idx === focusedIdx ? " is-focused" : "");
        html +=
          '<button type="button" role="option" aria-selected="' + (m.key === curKey ? "true" : "false") + '" class="' + cls + '" data-model-key="' + eco.esc(m.key) + '">' +
            icons.svg(m.icon, 20) +
            '<span class="ab-mp-item-mid">' +
              '<span class="ab-mp-item-top">' +
                '<span class="ab-mp-item-name">' + eco.esc(m.name) + '</span>' +
                '<span class="ab-mp-tag is-ctx">' + eco.esc(m.ctx) + '</span>' +
                '<span class="ab-mp-tag">' + eco.esc(m.tag) + '</span>' +
              '</span>' +
              '<span class="ab-mp-item-sub">' + eco.esc(m.desc) + '</span>' +
            '</span>' +
            '<span class="ab-mp-item-right">' +
              '<span class="ab-mp-item-rate">$' + m.in.toFixed(2).replace(/\.00$/, "") + ' / $' + m.out.toFixed(2).replace(/\.00$/, "") + '</span>' +
              '<span class="ab-mp-item-cache">缓存 $' + m.cache + '</span>' +
            '</span>' +
          '</button>';
      });
      listEl.innerHTML = html;
    }

    function selectModel(key) {
      if (!MODELS[key]) return;
      curKey = key;
      renderTrigger();
      closePopover();
      onSelect(key, MODELS[key]);
    }

    function closePopover() {
      if (!open) return;
      open = false;
      trigger.setAttribute("aria-expanded", "false");
      if (popover) {
        var p = popover;
        popover = null;
        p.classList.remove("is-open");
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 180);
      }
      if (activePicker === api) activePicker = null;
    }

    function openPopover() {
      if (activePicker && activePicker !== api) activePicker.close();
      open = true;
      filterProv = "全部";
      searchQ = "";
      focusedIdx = 0;
      trigger.setAttribute("aria-expanded", "true");

      popover = document.createElement("div");
      popover.className = "ab-mp-popover";
      popover.setAttribute("role", "listbox");
      popover.setAttribute("aria-label", "选择 AI 模型");
      popover.innerHTML =
        '<div class="ab-mp-pop-head">' +
          '<div class="ab-mp-search-wrap">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>' +
            '<input type="search" class="ab-mp-search" placeholder="搜索 24 款模型（Claude 5.6 / GPT-6.2 / DeepSeek）" />' +
          '</div>' +
          '<div class="ab-mp-providers">' +
            PROVIDERS.map(function (p) {
              return '<button type="button" class="ab-mp-prov-btn' + (p === "全部" ? " is-active" : "") + '" data-prov="' + eco.esc(p) + '">' + eco.esc(p) + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="ab-mp-list"></div>';

      document.body.appendChild(popover);
      positionPopover();
      renderList();
      requestAnimationFrame(function () {
        if (popover) popover.classList.add("is-open");
      });

      var searchInp = popover.querySelector(".ab-mp-search");
      setTimeout(function () { if (searchInp) searchInp.focus({ preventScroll: true }); }, 30);

      searchInp.addEventListener("input", function () {
        searchQ = searchInp.value || "";
        focusedIdx = 0;
        renderList();
      });

      searchInp.addEventListener("keydown", function (ev) {
        var items = filteredModels();
        if (ev.key === "ArrowDown") {
          ev.preventDefault();
          focusedIdx = (focusedIdx + 1) % Math.max(1, items.length);
          renderList();
          var elD = popover && popover.querySelector('.ab-mp-item.is-focused');
          if (elD) elD.scrollIntoView({ block: "nearest" });
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          focusedIdx = (focusedIdx - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
          renderList();
          var elU = popover && popover.querySelector('.ab-mp-item.is-focused');
          if (elU) elU.scrollIntoView({ block: "nearest" });
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          if (items[focusedIdx]) selectModel(items[focusedIdx].key);
        } else if (ev.key === "Escape") {
          ev.preventDefault();
          closePopover();
          trigger.focus();
        }
      });

      popover.addEventListener("click", function (ev) {
        var provBtn = ev.target && ev.target.closest("[data-prov]");
        if (provBtn) {
          filterProv = provBtn.getAttribute("data-prov");
          focusedIdx = 0;
          popover.querySelectorAll(".ab-mp-prov-btn").forEach(function (b) {
            b.classList.toggle("is-active", b === provBtn);
          });
          renderList();
          return;
        }
        var itemBtn = ev.target && ev.target.closest("[data-model-key]");
        if (itemBtn) {
          selectModel(itemBtn.getAttribute("data-model-key"));
        }
      });

      activePicker = api;
    }

    trigger.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (open) closePopover();
      else openPopover();
    });

    var api = {
      setValue: function (key) {
        if (!MODELS[key]) return;
        curKey = key;
        renderTrigger();
      },
      getValue: function () { return curKey; },
      close: closePopover,
      reposition: positionPopover,
      contains: function (node) {
        return host.contains(node) || (popover && popover.contains(node));
      }
    };

    renderTrigger();
    return api;
  }

  document.addEventListener("click", function (ev) {
    if (activePicker && !activePicker.contains(ev.target)) {
      activePicker.close();
    }
  });
  window.addEventListener("resize", function () { if (activePicker) activePicker.reposition(); }, { passive: true });
  window.addEventListener("scroll", function () { if (activePicker) activePicker.reposition(); }, { passive: true, capture: true });

  /* ── Helpers ── */
  function num(id, fallback) {
    var v = parseFloat($(id).value);
    return Number.isFinite(v) ? v : (fallback || 0);
  }

  function applyModelRates(key) {
    var m = MODELS[key] || MODELS["claude-sonnet-5.6"];
    $("rateIn").value = String(m.in);
    $("rateOut").value = String(m.out);
    $("rateCache").value = String(m.cache);
  }

  function syncPair(rangeId, numId, onChange) {
    var r = $(rangeId), n = $(numId);
    eco.syncRangeFill(r);
    r.addEventListener("input", function () {
      n.value = r.value;
      eco.syncRangeFill(r);
      onChange();
    });
    n.addEventListener("input", function () {
      var v = parseFloat(n.value);
      if (Number.isFinite(v)) {
        r.value = String(Math.min(parseFloat(r.max), Math.max(parseFloat(r.min), v)));
        eco.syncRangeFill(r);
      }
      onChange();
    });
  }

  function fmtCny(v) {
    return "¥" + (Math.abs(v) >= 1000 ? v.toFixed(0) : v.toFixed(2));
  }

  function switchMode(mode) {
    if (activePicker) activePicker.close();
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
          '<td><span class="tbl-item-cell">' + icons.svg(it.category || it.label, 15) + '<b>' + eco.esc(it.label) + '</b></span></td>' +
          '<td class="num" style="color:var(--ui-emerald);font-weight:700;">¥' + Number(it.minCny).toFixed(2) + '</td>' +
          '<td class="num" style="color:var(--ui-muted);">¥' + Number(it.medianCny).toFixed(2) + '</td>' +
          '<td class="num">' + Number(it.availableCount || 0) + '</td>' +
          '<td><a href="' + eco.esc(it.url || "https://aibuy.top/deals") + '" target="_blank" rel="noopener">核验 ↗</a></td>' +
        '</tr>'
      );
    }).join("");
  }

  function renderCalc() {
    var m = MODELS[state.calcModel] || MODELS["claude-sonnet-5.6"];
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
      { name: "官方 API (" + m.name + ")", type: "api", icon: m.icon, cny: officialCny },
      { name: "中转 API (" + mult.toFixed(2) + "× / " + relayFx.toFixed(1) + ")", type: "relay", icon: m.icon, cny: relayCny }
    ];

    (state.liveData.items || []).forEach(function (it) {
      if (m.cats.length && m.cats.indexOf(it.category) === -1) return;
      if (Number(it.minCny) > 0) {
        options.push({ name: it.label + " 底价", type: "sub", icon: icons.catToKey(it.category || it.label), cny: Number(it.minCny) });
      }
    });

    options.sort(function (a, b) { return a.cny - b.cny; });
    var best = options[0];
    var savedVsOfficial = Math.max(0, officialCny - best.cny);

    eco.rollText($("kpiOfficial"), fmtCny(officialCny), officialCny);
    $("kpiOfficialUsd").textContent = "$" + monthlyUsd.toFixed(2) + " / 月";
    eco.rollText($("kpiRelay"), fmtCny(relayCny), relayCny);
    $("kpiRelayMeta").textContent = mult.toFixed(2) + "× · 汇率 " + relayFx.toFixed(1);
    eco.rollText($("kpiBestSave"), savedVsOfficial > 0 ? ("省 " + fmtCny(savedVsOfficial)) : "已是最低", savedVsOfficial);
    $("kpiBestName").textContent = best.name + "（" + fmtCny(best.cny) + "/月）";

    // Spectrum bar positioning relay cost between cheapest and official API
    var specLow = options[0].cny;
    var specHigh = Math.max(officialCny, specLow + 1);
    var dotPct = Math.max(3, Math.min(97, ((relayCny - specLow) / (specHigh - specLow)) * 100));
    $("specLowTxt").textContent = fmtCny(specLow);
    $("specMidTxt").textContent = fmtCny(relayCny);
    $("specHighTxt").textContent = fmtCny(officialCny);
    var cDot = $("calcSpectrumDot");
    cDot.style.left = dotPct.toFixed(1) + "%";
    cDot.className = "ab-pd-range-dot " + (dotPct < 35 ? "is-ok" : (dotPct < 70 ? "is-warn" : "is-bad"));

    var badge = $("verdictBadge");
    var vt = $("verdictText");
    if (best.type === "sub") {
      badge.className = "eco-badge is-ok";
      badge.textContent = "订阅更划算";
      vt.textContent = "「" + best.name + "」比官方 API 省 " + fmtCny(savedVsOfficial) + "/月" +
        (relayCny > best.cny ? "，比中转省 " + fmtCny(relayCny - best.cny) + "/月。" : "。");
    } else if (best.type === "relay") {
      badge.className = "eco-badge is-info";
      badge.textContent = "中转更低";
      vt.textContent = "按标称 " + mult.toFixed(2) + "× 折算低于订阅，建议切到「倍率反推」核验是否偷倍率。";
    } else {
      badge.className = "eco-badge is-warn";
      badge.textContent = "用量较轻";
      vt.textContent = "月用量低于订阅底价，直连官方 API 按量付费最透明省心。";
    }

    var maxCny = Math.max.apply(null, options.map(function (o) { return o.cny; }).concat([1]));
    $("costBars").innerHTML = options.slice(0, 6).map(function (o, idx) {
      var pct = Math.max(2, Math.min(100, (o.cny / maxCny) * 100));
      var cls = "bar-row" + (idx === 0 ? " is-best" : (o.type === "relay" ? " is-relay" : (o.type === "api" ? " is-api" : "")));
      return (
        '<div class="' + cls + '">' +
          '<span class="bar-name-wrap">' + icons.svg(o.icon, 14) + '<span class="bar-name" title="' + eco.esc(o.name) + '">' + eco.esc(o.name) + '</span></span>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
          '<span class="bar-val">' + fmtCny(o.cny) + '</span>' +
        '</div>'
      );
    }).join("");

    state.lastReport = [
      "【CostLab 成本测算】" + m.name + "（日均 " + inM + "M In / " + outM + "M Out / 缓存 " + Math.round(hit * 100) + "% / " + days + " 天）",
      "官方 API：" + fmtCny(officialCny) + "/月（$" + monthlyUsd.toFixed(2) + "）",
      "中转 API：" + fmtCny(relayCny) + "/月（" + mult.toFixed(2) + "× / 汇率 " + relayFx + "）",
      "最省方案：" + best.name + " = " + fmtCny(best.cny) + "/月（较官方省 " + fmtCny(savedVsOfficial) + "）",
      "实时底价核验：https://aibuy.top/deals"
    ].join("\n");
  }

  function renderReverse() {
    var m = MODELS[state.revModel] || MODELS["claude-sonnet-5.6"];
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
    var rDot = $("revSpectrumDot");
    eco.rollText(multEl, effMult.toFixed(2) + "×", effMult);
    $("revPremiumText").textContent = "相对标称 " + claimMult.toFixed(2) + "×：偏差 " + (premiumPct >= 0 ? "+" : "") + premiumPct.toFixed(1) + "%";
    eco.rollText($("revPremiumPct"), (premiumPct >= 0 ? "+" : "") + premiumPct.toFixed(1) + "%", premiumPct);

    var specPct = Math.max(2, Math.min(98, ((effMult - 0.2) / (2.0 - 0.2)) * 100));
    rDot.style.left = specPct.toFixed(1) + "%";

    if (premiumPct > 25) {
      multEl.className = "rev-mult-big is-bad";
      badge.className = "eco-badge is-bad";
      badge.textContent = "疑似虚标偷倍率";
      rDot.className = "ab-pd-range-dot is-bad";
      $("revPremiumPct").style.color = "var(--ui-danger-ink)";
    } else if (premiumPct > 8) {
      multEl.className = "rev-mult-big is-warn";
      badge.className = "eco-badge is-warn";
      badge.textContent = "扣费偏高";
      rDot.className = "ab-pd-range-dot is-warn";
      $("revPremiumPct").style.color = "var(--ui-warn-ink)";
    } else {
      multEl.className = "rev-mult-big is-ok";
      badge.className = "eco-badge is-ok";
      badge.textContent = "计费正常";
      rDot.className = "ab-pd-range-dot is-ok";
      $("revPremiumPct").style.color = "var(--ui-emerald)";
    }

    $("revOffCost").textContent = "$" + offUsd.toFixed(4) + " / ¥" + offCny.toFixed(4);
    $("revClaimCost").textContent = "$" + claimUsd.toFixed(4) + " / ¥" + claimCny.toFixed(4);
    $("revActualCost").textContent = "$" + actualUsd.toFixed(4) + " / ¥" + actualCny.toFixed(4);
    $("revDiffCost").textContent = (diffUsd >= 0 ? "+" : "") + "$" + diffUsd.toFixed(4) + " / " + (diffCny >= 0 ? "+" : "") + "¥" + diffCny.toFixed(4);
    $("revMonthDiff").textContent = (diffCny >= 0 ? "多花 ¥" : "节省 ¥") + Math.abs(diffCny * 300).toFixed(2);

    var maxM = Math.max(1.0, claimMult, effMult, 0.1);
    $("revBars").innerHTML = [
      { label: "官方基准 1.00×", icon: m.icon, val: 1.0, text: "1.00×", cls: "bar-row is-api" },
      { label: "平台标称倍率", icon: m.icon, val: claimMult, text: claimMult.toFixed(2) + "×", cls: "bar-row is-relay" },
      { label: "实测有效倍率", icon: m.icon, val: effMult, text: effMult.toFixed(2) + "×", cls: "bar-row" + (premiumPct <= 8 ? " is-best" : "") }
    ].map(function (b) {
      var w = Math.max(3, Math.min(100, (b.val / maxM) * 100));
      var fillStyle = (b.label === "实测有效倍率" && premiumPct > 25)
        ? "background:var(--ui-danger-ink);"
        : (b.label === "实测有效倍率" && premiumPct > 8 ? "background:var(--ui-warn-ink);" : "");
      return (
        '<div class="' + b.cls + '">' +
          '<span class="bar-name-wrap">' + icons.svg(b.icon, 14) + '<span class="bar-name">' + eco.esc(b.label) + '</span></span>' +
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
      state.liveData = (await resp.json()) || { updatedAt: "", items: [] };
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
    applyModelRates(state.calcModel);

    var calcPicker = createModelPicker("calcModelPicker", state.calcModel, function (key) {
      state.calcModel = key;
      applyModelRates(key);
      renderCalc();
    });
    var revPicker = createModelPicker("revModelPicker", state.revModel, function (key) {
      state.revModel = key;
      renderReverse();
    });

    bindSeg("costModeNav", function (btn) { switchMode(btn.getAttribute("data-mode")); });
    bindSeg("segPresets", function (btn) {
      var p = PRESETS[btn.getAttribute("data-preset")];
      if (!p) return;
      [["inMRange", "inMNum", p.inM], ["outMRange", "outMNum", p.outM], ["cacheRange", "cacheNum", p.cache], ["daysRange", "daysNum", p.days]].forEach(function (pair) {
        $(pair[0]).value = $(pair[1]).value = String(pair[2]);
        eco.syncRangeFill($(pair[0]));
      });
      renderCalc();
    });
    bindSeg("segRevCur", function (btn) {
      state.revCur = btn.getAttribute("data-cur") === "CNY" ? "CNY" : "USD";
      renderReverse();
    });

    $("multQuickChips").addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest("[data-mult]");
      if (!btn) return;
      $("relayMult").value = Number(btn.getAttribute("data-mult")).toFixed(2);
      $("multQuickChips").querySelectorAll(".token-chip").forEach(function (c) { c.classList.toggle("is-active", c === btn); });
      renderCalc();
    });

    ["rateIn", "rateOut", "rateCache", "relayMult", "relayFx", "officialFx"].forEach(function (id) {
      $(id).addEventListener("input", renderCalc);
    });

    syncPair("inMRange", "inMNum", renderCalc);
    syncPair("outMRange", "outMNum", renderCalc);
    syncPair("cacheRange", "cacheNum", renderCalc);
    syncPair("daysRange", "daysNum", renderCalc);

    $("copyReportBtn").addEventListener("click", function () { eco.copy(state.lastReport, "已复制测算结论"); });

    ["revInTok", "revOutTok", "revCacheTok", "revClaimMult", "revCharge", "revFx"].forEach(function (id) {
      $(id).addEventListener("input", renderReverse);
      $(id).addEventListener("change", renderReverse);
    });

    $("revSamples").addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest("[data-sample]");
      if (!btn) return;
      var kind = btn.getAttribute("data-sample");
      $("revSamples").querySelectorAll(".token-chip").forEach(function (c) { c.classList.toggle("is-active", c === btn); });
      state.revModel = "claude-sonnet-5.6";
      if (revPicker) revPicker.setValue(state.revModel);
      $("revInTok").value = "12000";
      $("revOutTok").value = "2500";
      $("revCacheTok").value = "40000";
      $("revFx").value = "7.2";
      // Official = (12000*2 + 2500*10 + 40000*0.10)/1e6 = 0.053 USD
      if (kind === "honest") {
        state.revCur = "USD";
        $("revClaimMult").value = "1.00";
        $("revCharge").value = "0.0530";
        eco.setSegActive($("segRevCur"), document.querySelector('#segRevCur > button[data-cur="USD"]'));
        eco.toast("已填入 1.00× 诚实样例");
      } else if (kind === "fxtrick") {
        state.revCur = "CNY";
        $("revClaimMult").value = "1.00";
        $("revCharge").value = "0.9158";
        eco.setSegActive($("segRevCur"), document.querySelector('#segRevCur > button[data-cur="CNY"]'));
        eco.toast("已填入 2.40× 汇率暗箱样例");
      } else {
        state.revCur = "USD";
        $("revClaimMult").value = "1.00";
        $("revCharge").value = "0.0912";
        eco.setSegActive($("segRevCur"), document.querySelector('#segRevCur > button[data-cur="USD"]'));
        eco.toast("已填入 1.72× 虚标样例");
      }
      renderReverse();
    });

    renderCalc();
    renderReverse();
    loadLivePrices();
    eco.rescanGlass();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
