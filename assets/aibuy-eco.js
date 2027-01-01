/* ==========================================================================
   AIBuy Standalone Tool Shared Runtime (aibuy-eco.js · v1.3.0)
   - Percentage-coordinate 480ms button-center radial startViewTransition
   - Main-site blur-slide rolling digits (ab-pd-d-roll)
   - Dynamic filled range slider helper (syncRangeFill)
   - Safe Liquid Glass rescan helper, toast, clipboard, download, esc
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "aibuy_eco_theme";

  function getSavedTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      if (t === "dark" || t === "light") return t;
    } catch (_e) {}
    return "";
  }

  function applyTheme(next) {
    var t = next === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", t);
    root.style.colorScheme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (_e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#0b101b" : "#e8eef6");
    syncThemeAria();
  }

  function syncThemeAria() {
    var isDark = root.getAttribute("data-theme") === "dark";
    var label = isDark ? "切换到亮色模式" : "切换到暗色模式";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  }

  function revealTheme(btn, forcedTarget) {
    var cur = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    var next = forcedTarget || (cur === "dark" ? "light" : "dark");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var S = window.__aibuyGpuWaveState || (window.__aibuyGpuWaveState = { sess: null });

    var targetBtn = btn || document.querySelector("[data-theme-toggle]");
    if (typeof window.__aibuyResetLiquidBtn === "function") {
      try { window.__aibuyResetLiquidBtn(targetBtn); } catch (_e) {}
      var hostPill = targetBtn && targetBtn.closest ? targetBtn.closest(".top-actions, .mcp-actions-pill") : null;
      if (hostPill && hostPill !== targetBtn) {
        try { window.__aibuyResetLiquidBtn(hostPill); } catch (_e) {}
      }
    }

    var clean = function (s) {
      if (!s || s.cleaned) return;
      s.cleaned = true;
      if (s.guard) { clearTimeout(s.guard); s.guard = 0; }
      if (s.anim) {
        try { s.anim.onfinish = null; s.anim.oncancel = null; s.anim.cancel(); } catch (_e) {}
        s.anim = null;
      }
      if (S.sess === s) S.sess = null;
      if (s.vt && typeof s.vt.skipTransition === "function") {
        try { s.vt.skipTransition(); } catch (_e) {}
      }
      root.classList.remove("aibuy-multi-theme", "theme-revealing");
      window.__aibuyThemeAnimating = false;
      if (s.queued && s.queued % 2 === 1) {
        var qb = s.qBtn || s.btn;
        s.queued = 0;
        revealTheme(qb, s.target === "dark" ? "light" : "dark");
      }
    };

    if (S.sess && !S.sess.cleaned) {
      if (!S.sess.ready) {
        S.sess.queued = (S.sess.queued || 0) + 1;
        S.sess.qBtn = targetBtn || S.sess.btn;
        return;
      }
      var flip = S.sess.target === "dark" ? "light" : "dark";
      clean(S.sess);
      revealTheme(targetBtn, flip);
      return;
    }

    if (reduced || typeof document.startViewTransition !== "function" || typeof root.animate !== "function") {
      applyTheme(next);
      return;
    }

    var rect = targetBtn && targetBtn.getBoundingClientRect ? targetBtn.getBoundingClientRect() : null;
    var vw = root.clientWidth || window.innerWidth || 1280;
    var vh = root.clientHeight || window.innerHeight || 720;
    var ox = (rect && rect.width > 0) ? (rect.left + rect.width / 2) : (vw - 36);
    var oy = (rect && rect.height > 0) ? (rect.top + rect.height / 2) : 28;
    var oxPct = ((ox / vw) * 100).toFixed(3) + "%";
    var oyPct = ((oy / vh) * 100).toFixed(3) + "%";
    var maxR = Math.ceil(Math.hypot(Math.max(ox, vw - ox), Math.max(oy, vh - oy))) + 24;
    var maxRPct = ((maxR / (Math.hypot(vw, vh) / Math.SQRT2)) * 100 + 2).toFixed(2) + "%";

    var ns = { btn: targetBtn, target: next, vt: null, anim: null, ready: false, cleaned: false, queued: 0, qBtn: null, guard: 0 };
    S.sess = ns;
    window.__aibuyThemeAnimating = true;
    ns.guard = setTimeout(function () { clean(ns); }, 1400);

    try {
      var vt = document.startViewTransition(function () {
        root.classList.add("aibuy-multi-theme", "theme-revealing");
        applyTheme(next);
      });
      ns.vt = vt;
      vt.ready.then(function () {
        if (S.sess !== ns || ns.cleaned) return;
        ns.ready = true;
        if (ns.queued && ns.queued % 2 === 1) { clean(ns); return; }
        var an = root.animate(
          {
            clipPath: [
              "circle(0% at " + oxPct + " " + oyPct + ")",
              "circle(" + maxRPct + " at " + oxPct + " " + oyPct + ")"
            ]
          },
          { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)", fill: "both" }
        );
        ns.anim = an;
        an.onfinish = function () { if (ns.anim === an) clean(ns); };
        an.oncancel = function () { if (S.sess === ns && ns.anim === an) clean(ns); };
      }).catch(function () { clean(ns); });
      vt.finished.catch(function () {}).finally(function () { clean(ns); });
    } catch (_e) {
      applyTheme(next);
      clean(ns);
    }
  }

  function initTheme() {
    var saved = getSavedTheme();
    var cur = root.getAttribute("data-theme");
    if (saved) applyTheme(saved);
    else if (cur === "dark" || cur === "light") {
      root.style.colorScheme = cur;
      syncThemeAria();
    } else {
      var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "dark" : "light");
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) { revealTheme(ev.currentTarget); });
    });
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Main-site character-diff blur-slide rolling digits (ported from aibuy-price-detail.js) */
  function rollText(el, nextText, numericVal) {
    if (!el) return;
    var nextStr = String(nextText == null ? "" : nextText);
    var prevStr = el.getAttribute("data-roll-text");
    if (prevStr === null) {
      el.textContent = nextStr;
      el.setAttribute("data-roll-text", nextStr);
      if (numericVal != null) el.setAttribute("data-roll-num", String(numericVal));
      return;
    }
    if (prevStr === nextStr) return;

    var prevNum = parseFloat(el.getAttribute("data-roll-num"));
    var isUp = true;
    if (numericVal != null && Number.isFinite(prevNum)) {
      isUp = numericVal >= prevNum;
    }
    el.setAttribute("data-roll-text", nextStr);
    if (numericVal != null) el.setAttribute("data-roll-num", String(numericVal));

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || window.__aibuyThemeAnimating) {
      el.textContent = nextStr;
      return;
    }

    var pLen = prevStr.length, nLen = nextStr.length;
    var minLen = Math.min(pLen, nLen);
    var dir = isUp ? "is-up" : "is-down";
    var html = "";
    if (pLen === nLen) {
      var pref = 0;
      while (pref < minLen && prevStr.charAt(pref) === nextStr.charAt(pref)) pref++;
      for (var i = 0; i < nLen; i++) {
        if (i < pref || prevStr.charAt(i) === nextStr.charAt(i)) {
          html += '<span class="ab-pd-d-static">' + esc(nextStr.charAt(i)) + '</span>';
        } else {
          html += '<span class="ab-pd-d-roll ' + dir + '">' +
            '<span class="ab-pd-d-old">' + esc(prevStr.charAt(i)) + '</span>' +
            '<span class="ab-pd-d-new">' + esc(nextStr.charAt(i)) + '</span>' +
          '</span>';
        }
      }
    } else {
      var common = 0;
      while (common < minLen && prevStr.charAt(common) === nextStr.charAt(common)) common++;
      for (var j = 0; j < common; j++) {
        html += '<span class="ab-pd-d-static">' + esc(nextStr.charAt(j)) + '</span>';
      }
      html += '<span class="ab-pd-d-roll ' + dir + '">' +
        '<span class="ab-pd-d-old">' + esc(prevStr.slice(common)) + '</span>' +
        '<span class="ab-pd-d-new">' + esc(nextStr.slice(common)) + '</span>' +
      '</span>';
    }
    el.innerHTML = html;
    clearTimeout(el.__rollTid);
    el.__rollTid = setTimeout(function () {
      if (el.getAttribute("data-roll-text") === nextStr) {
        el.textContent = nextStr;
      }
    }, 380);
  }

  function syncRangeFill(rangeEl) {
    if (!rangeEl) return;
    var min = parseFloat(rangeEl.min) || 0;
    var max = parseFloat(rangeEl.max) || 100;
    var val = parseFloat(rangeEl.value);
    if (!Number.isFinite(val)) val = min;
    var pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    rangeEl.style.setProperty("--range-pct", pct.toFixed(1) + "%");
  }

  function toast(msg) {
    var el = document.getElementById("ecoToast");
    if (!el) return;
    el.textContent = String(msg || "");
    el.classList.add("show");
    clearTimeout(el.__tid);
    el.__tid = setTimeout(function () { el.classList.remove("show"); }, 1850);
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = String(text || "");
        ta.setAttribute("readonly", "readonly");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function copy(text, okMsg) {
    var val = String(text || "");
    if (!val) { toast("没有可复制的内容"); return Promise.resolve(false); }
    var p = (navigator.clipboard && window.isSecureContext)
      ? navigator.clipboard.writeText(val).catch(function () { return fallbackCopy(val); })
      : fallbackCopy(val);
    return p.then(function () { toast(okMsg || "已复制到剪贴板"); return true; })
            .catch(function () { toast("复制失败，请手动选中复制"); return false; });
  }

  function download(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 600);
  }

  function rescanGlass() {
    requestAnimationFrame(function () {
      if (window.AIBuyLiquidGlass && typeof window.AIBuyLiquidGlass.scan === "function") {
        try { window.AIBuyLiquidGlass.scan(); } catch (_e) {}
      }
    });
  }

  function setSegActive(segEl, activeBtn) {
    if (!segEl || !activeBtn) return;
    segEl.querySelectorAll(":scope > button").forEach(function (b) {
      var on = b === activeBtn;
      b.classList.toggle("is-active", on);
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (segEl.__aibuyLg && typeof segEl.__aibuyLg.syncToDom === "function") {
      try { segEl.__aibuyLg.syncToDom(false); } catch (_e) {}
    } else {
      rescanGlass();
    }
  }

  window.AIBuyEco = {
    applyTheme: applyTheme,
    revealTheme: revealTheme,
    rollText: rollText,
    syncRangeFill: syncRangeFill,
    toast: toast,
    copy: copy,
    download: download,
    esc: esc,
    rescanGlass: rescanGlass,
    setSegActive: setSegActive
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTheme);
  } else {
    initTheme();
  }
})();
