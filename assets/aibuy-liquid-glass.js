/* AIBuy Canonical Liquid Glass Engine (v20261227r38)
 * Extracted verbatim from aibuy.top main topbar source (aibuy-social-163f59258e.js).
 * Single source of truth for #aibuy-lg-portal (z-index: 99999), Snell's-law SVG
 * feDisplacementMap lens refraction, outward magnification (overhang/spreadPx/zoom),
 * viewport-only computeBarRoom, and out-of-bounds drag cancel (新10).
 */
(function () {
  if (window.__AIBUY_CANONICAL_LG_LOADED__) return;
  window.__AIBUY_CANONICAL_LG_LOADED__ = true;
  if (!window.__aibuyEnsureLgPortalStub) {
    window.__aibuyEnsureLgPortalStub = true;
  }
  var searchModal = null;
  var dgSvgState = { svg: null, key: "", ok: false };
  var ensurePaofuMounted = function () {};
  var scheduleSubTabPreloads = function () {};
  function aibuyCanonicalHasOpt(el, opts) {
    return el && opts && typeof opts === "object";
  }
var lgInstances = [];
function recomputeLgDragging() {
var any = false;
for (var i = 0; i < lgInstances.length; i += 1) {
var inst = lgInstances[i];
if (!inst || inst.destroyed || !inst.bar || !inst.bar.isConnected) continue;
if (inst.gesture || inst.gliding) {
any = true;
break;
}
}
window.__aibuyLgDragging = any;
}
var lgLastTrackState = {};
function lgClamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function lgSpringFrom(response, dampingFraction) {
var w = (2 * Math.PI) / response;
return { k: w * w, c: 2 * dampingFraction * w };
}
var lgReducedMotion = (typeof window !== "undefined" && window.matchMedia)
? window.matchMedia("(prefers-reduced-motion: reduce)")
: { matches: false };
var LG_SPRINGS = {
drag:         lgSpringFrom(0.068, 0.90), // instant glued-to-cursor tracking (zero sluggish trail!)
snap:         lgSpringFrom(0.32, 0.78),  // silky inertial glide with gentle organic settle
lift:         lgSpringFrom(0.15, 0.82),  // crisp liquid dome swell on press
settle:       lgSpringFrom(0.24, 0.72),  // cushioned landing back into track
press:        lgSpringFrom(0.15, 0.78),
pressRelease: lgSpringFrom(0.28, 0.64),
jelly:        lgSpringFrom(0.22, 0.42),  // organic velocity stretch & elastic rebound
barDrag:      lgSpringFrom(0.12, 0.90),
barReturn:    lgSpringFrom(0.38, 0.58),
barYDrag:     lgSpringFrom(0.13, 0.90),
barYReturn:   lgSpringFrom(0.35, 0.58),
dropYDrag:    lgSpringFrom(0.11, 0.88),
dropYReturn:  lgSpringFrom(0.32, 0.60),
sibling:      lgSpringFrom(0.42, 0.56)
};
var lgCoupledMap = new WeakMap();
var lgCoupledList = [];
var lgSiblingRaf = 0;
var lgSiblingLastT = 0;
function setCoupledSiblingTarget(el, tx, ty) {
if (!el || !el.isConnected || lgReducedMotion.matches) return;
if (searchModal && searchModal.open && el.classList && el.classList.contains("aibuy-topbar-search-pill")) return;
var s = lgCoupledMap.get(el);
if (!s) {
s = { el: el, x: 0, vx: 0, y: 0, vy: 0, tx: 0, ty: 0, applied: "" };
lgCoupledMap.set(el, s);
lgCoupledList.push(s);
}
s.tx = tx;
s.ty = ty;
if (!lgSiblingRaf) {
lgSiblingLastT = 0;
lgSiblingRaf = requestAnimationFrame(stepCoupledSiblings);
}
}
function stepCoupledSiblings(now) {
lgSiblingRaf = 0;
var dt = lgSiblingLastT ? Math.min(0.020, Math.max(0.004, (now - lgSiblingLastT) / 1000)) : 0.016;
lgSiblingLastT = now;
var alive = false;
var nextList = [];
for (var i = 0; i < lgCoupledList.length; i++) {
var s = lgCoupledList[i];
if (!s.el || !s.el.isConnected) continue;
if (searchModal && searchModal.open && s.el.classList && s.el.classList.contains("aibuy-topbar-search-pill")) {
s.x = s.vx = s.y = s.vy = s.tx = s.ty = 0;
if (s.applied) { s.el.style.translate = ""; s.applied = ""; }
continue;
}
var nx = lgStepSpring(s.x, s.vx, s.tx, LG_SPRINGS.sibling, dt);
var ny = lgStepSpring(s.y, s.vy, s.ty, LG_SPRINGS.sibling, dt);
s.x = nx[0]; s.vx = nx[1];
s.y = ny[0]; s.vy = ny[1];
var settled =
Math.abs(s.tx - s.x) < 0.025 && Math.abs(s.vx) < 0.3 &&
Math.abs(s.ty - s.y) < 0.025 && Math.abs(s.vy) < 0.3 &&
Math.abs(s.tx) < 0.01 && Math.abs(s.ty) < 0.01;
if (settled) {
s.x = s.vx = s.y = s.vy = 0;
if (s.applied) {
s.el.style.translate = "";
s.applied = "";
}
continue;
}
var tr = s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px";
if (tr !== s.applied) {
s.el.style.translate = tr;
s.applied = tr;
}
alive = true;
nextList.push(s);
}
lgCoupledList = nextList;
if (alive) lgSiblingRaf = requestAnimationFrame(stepCoupledSiblings);
}
function collectCoupledNeighbors(bar) {
var out = [];
if (!bar || !bar.parentElement) return out;
var topbar = bar.classList && bar.classList.contains("main-nav") ? bar.closest(".directory-topbar") : null;
if (topbar) {
var searchPill = topbar.querySelector(".aibuy-topbar-search-pill");
var searchReset = topbar.querySelector(".aibuy-search-trigger-reset.is-show");
var brand = topbar.querySelector(":scope > .brand");
var actions = topbar.querySelector(":scope > .top-actions");
if (searchPill) out.push({ el: searchPill, side: 1, pushK: 0.42, pullK: 0.22, yK: 0.30 });
if (searchReset) out.push({ el: searchReset, side: 1, pushK: 0.38, pullK: 0.18, yK: 0.26 });
if (brand) out.push({ el: brand, side: -1, pushK: 0.34, pullK: 0.16, yK: 0.24 });
if (actions) out.push({ el: actions, side: 1, pushK: 0.18, pullK: 0.10, yK: 0.14 });
return out;
}
var br = bar.getBoundingClientRect();
var kids = bar.parentElement.children;
for (var i = 0; i < kids.length; i++) {
var sib = kids[i];
if (sib === bar || !sib.offsetWidth || sib.getAttribute("aria-hidden") === "true") continue;
if (sib.getAttribute("data-aibuy-lg") === "1") continue;
var sr = sib.getBoundingClientRect();
if (Math.abs((sr.top + sr.height / 2) - (br.top + br.height / 2)) > 24) continue;
var gapR = sr.left - br.right;
var gapL = br.left - sr.right;
if (gapR >= -2 && gapR <= 48) {
out.push({ el: sib, side: 1, pushK: 0.34, pullK: 0.16, yK: 0.24 });
} else if (gapL >= -2 && gapL <= 48) {
out.push({ el: sib, side: -1, pushK: 0.34, pullK: 0.16, yK: 0.24 });
}
}
return out;
}
function propagateCoupledNeighbors(neighbors, bx, by) {
if (!neighbors || !neighbors.length) return;
for (var i = 0; i < neighbors.length; i++) {
var n = neighbors[i];
var pushing = (bx * n.side) > 0;
var kx = pushing ? n.pushK : n.pullK;
setCoupledSiblingTarget(n.el, lgClamp(bx * kx, -2.2, 2.2), lgClamp(by * n.yK, -1.2, 1.2));
}
}
function lgStepSpring(val, vel, target, sp, dt) {
var x = val - target;
var half = sp.c / 2;
var disc = half * half - sp.k;
if (Math.abs(disc) < 1e-6) {
var decay0 = Math.exp(-half * dt);
var b0 = vel + half * x;
return [target + decay0 * (x + b0 * dt), decay0 * (vel - half * b0 * dt)];
} else if (disc > 0) {
var root = Math.sqrt(disc);
var r1 = -half + root, r2 = -half - root;
var a = (vel - r2 * x) / (r1 - r2), b = x - a;
var e1 = Math.exp(r1 * dt), e2 = Math.exp(r2 * dt);
return [target + a * e1 + b * e2, a * r1 * e1 + b * r2 * e2];
} else {
var w = Math.sqrt(-disc);
var decay = Math.exp(-half * dt);
var cos = Math.cos(w * dt), sin = Math.sin(w * dt);
return [
target + decay * (x * cos + ((vel + half * x) / w) * sin),
decay * (vel * cos - ((half * vel + sp.k * x) / w) * sin)
];
}
}
var lgSnellCache = {};
var lgFilterUid = 0;
function lgGetSnellAssets(aspect) {
var clamped = lgClamp(aspect || 2.6, 1.15, 6.5);
var q = Math.round(clamped * 4) / 4;
var key = q.toFixed(2);
if (lgSnellCache[key]) return lgSnellCache[key];
var h = 48;
var w = Math.max(h + 8, Math.round(h * q));
var cvDisp = document.createElement("canvas");
cvDisp.width = w; cvDisp.height = h;
var ctxD = cvDisp.getContext("2d");
if (!ctxD) {
var empty = { key: key, dispHref: "" };
lgSnellCache[key] = empty;
return empty;
}
var imgD = ctxD.createImageData(w, h), dd = imgD.data;
var N_GLASS = 1.54;
function rawSnellDefl(u) {
if (u >= 1) return 0;
var t = (1 - lgClamp(u, 0, 1)) * 0.86;
var t4 = t * t * t * t;
var slope = (t * t * t) / Math.pow(Math.max(0.02, 1 - t4), 0.75);
var theta1 = Math.atan(slope * 1.24);
var sinT2 = lgClamp(Math.sin(theta1) / N_GLASS, -0.99, 0.99);
var theta2 = Math.asin(sinT2);
return Math.tan(Math.max(0, theta1 - theta2));
}
var maxDefl = rawSnellDefl(0) || 1;
var r = h / 2;
var cx = w / 2;
var halfRun = Math.max(0, cx - r);
var bevel = r * 0.72; // True spherical dome wall: center untouched (100% normal text), outer rim curves & narrows smoothly!
for (var y = 0; y < h; y++) {
var py = (y + 0.5) - r;
for (var x = 0; x < w; x++) {
var px = (x + 0.5) - cx;
var bx = Math.max(Math.abs(px) - halfRun, 0) * (px < 0 ? -1 : 1);
var distAxis = Math.sqrt(bx * bx + py * py);
var inset = Math.max(0, r - distAxis);
var nx = distAxis > 1e-4 ? (bx / distAxis) : 0;
var ny = distAxis > 1e-4 ? (py / distAxis) : 0;
var u = lgClamp(inset / bevel, 0, 1);
var bend = rawSnellDefl(u) / maxDefl;
var dxNorm = -nx * bend * 0.80;
var dyNorm = -ny * bend * 0.80;
var k = (y * w + x) * 4;
dd[k]     = lgClamp(Math.round(128 + dxNorm * 127), 0, 255);
dd[k + 1] = lgClamp(Math.round(128 + dyNorm * 127), 0, 255);
dd[k + 2] = 128;
dd[k + 3] = 255;
}
}
ctxD.putImageData(imgD, 0, 0);
var res = { key: key, dispHref: cvDisp.toDataURL("image/png") };
lgSnellCache[key] = res;
return res;
}
function lgSvgEl(tag, attrs, parent) {
var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
for (var k in attrs) el.setAttribute(k, attrs[k]);
if (parent) parent.appendChild(el);
return el;
}
var dgBuildDeferTimer = 0;
function lgGetSvgDefs() {
var svg = document.getElementById("aibuy-lg-svg-defs");
if (svg && svg.isConnected) {
var d = svg.querySelector("defs");
if (d) return d;
}
svg = lgSvgEl("svg", {
id: "aibuy-lg-svg-defs",
"aria-hidden": "true",
focusable: "false"
}, document.body);
svg.style.cssText = "position:fixed;width:0;height:0;overflow:hidden;pointer-events:none;left:-9999px;top:-9999px;";
var defs = lgSvgEl("defs", {}, svg);
dgSvgState.svg = svg;
dgSvgState.ok = true;
return defs;
}
function dgBuildSvgFilters() {
var old = document.getElementById("aibuy-lg-lens-svg");
if (old && old.parentNode) old.parentNode.removeChild(old);
document.documentElement.classList.remove("aibuy-lg-svg-lens");
lgGetSvgDefs();
}
function lgCreateTrackFilter() {
var defs = lgGetSvgDefs();
lgFilterUid += 1;
var fid = "aibuy-lg-f-" + lgFilterUid;
var flt = lgSvgEl("filter", {
id: fid,
filterUnits: "objectBoundingBox",
primitiveUnits: "userSpaceOnUse",
x: "0",
y: "0",
width: "1",
height: "1",
"color-interpolation-filters": "sRGB"
}, defs);
var dispImg = lgSvgEl("feImage", {
x: "0", y: "0", width: "140", height: "54",
preserveAspectRatio: "none",
result: "dispMap"
}, flt);
var dMain = lgSvgEl("feDisplacementMap", {
in: "SourceGraphic", in2: "dispMap",
scale: "0", xChannelSelector: "R", yChannelSelector: "G"
}, flt);
return {
id: fid,
el: flt,
dispImg: dispImg,
dMain: dMain,
assetKey: "",
lastW: 0,
lastH: 0,
lastScale: ""
};
}
var lgPortalEl = null;
function getLgPortal() {
if (lgPortalEl && lgPortalEl.isConnected) return lgPortalEl;
lgPortalEl = document.getElementById("aibuy-lg-portal");
if (!lgPortalEl) {
lgPortalEl = document.createElement("div");
lgPortalEl.id = "aibuy-lg-portal";
lgPortalEl.setAttribute("aria-hidden", "true");
document.body.appendChild(lgPortalEl);
}
return lgPortalEl;
}
function resolveOiNotchBg(el) {
  var cur = el ? el.parentElement : null;
  var depth = 0;
  while (cur && cur !== document.documentElement && depth < 12) {
    var bg = getComputedStyle(cur).backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
      var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
      if (m) {
        var a = m[4] == null ? 1 : parseFloat(m[4]);
        if (a >= 0.86) return "rgb(" + m[1] + ", " + m[2] + ", " + m[3] + ")";
      }
    }
    cur = cur.parentElement;
    depth += 1;
  }
  var isDark = document.documentElement.getAttribute("data-theme") === "dark";
  return isDark ? "#0b101b" : "#e9eef6";
}
function createLiquidGlassTrack(bar, cfg) {
if (!bar) return null;
if (bar.__aibuyLg) {
var ex = bar.__aibuyLg;
if (ex.selectEl && !ex.selectEl.isConnected) bar.insertBefore(ex.selectEl, bar.firstChild);
if (ex.lensEl && !ex.lensEl.isConnected) getLgPortal().appendChild(ex.lensEl);
return ex;
}
cfg = cfg || {};
var captureDown = !!cfg.captureOwnPointer;
var st = {
bar: bar,
cfg: cfg,
trackKey: cfg.trackKey || "",
selectEl: null,
lensEl: null,
stageEl: null,
mirrorEl: null,
svgFilter: null,
items: [],
m: null,
x: 0,
vx: 0,
w: 0,
lift: 0,
vlift: 0,
targetLift: 0,
press: 0,
vpress: 0,
targetPress: 0,
targetIdx: 0,
targetX: 0,
targetW: 0,
squash: 0,
vsquash: 0,
barShift: 0,
vBarShift: 0,
targetBarShift: 0,
appliedBarShift: 0,
barShiftY: 0,
vBarShiftY: 0,
targetBarShiftY: 0,
appliedBarShiftY: 0,
dropY: 0,
vDropY: 0,
targetDropY: 0,
coupledNeighbors: [],
gliding: false,
glideStartT: 0,
raf: 0,
lastT: 0,
init: false,
gesture: null,
dropTimer: 0,
navCommitTimer: 0,
pendingCommitIdx: -1,
pendingCommitUntil: 0,
suppressClickUntil: 0,
lastPointerUpTs: 0,
settledAt: 0,
settledIdx: -1,
userInteracted: false,
passClick: false,
passUntil: 0,
ro: null
};
if (st.trackKey) {
for (var oi = lgInstances.length - 1; oi >= 0; oi -= 1) {
var oldInst = lgInstances[oi];
if (oldInst && oldInst.trackKey === st.trackKey && oldInst.bar !== bar && !oldInst.bar.isConnected) {
if (typeof oldInst.destroyLens === "function") oldInst.destroyLens();
lgInstances.splice(oi, 1);
}
}
}
bar.setAttribute("data-aibuy-lg", "1");
var selEl = document.createElement("span");
selEl.className = "aibuy-lg-select";
selEl.setAttribute("aria-hidden", "true");
bar.insertBefore(selEl, bar.firstChild);
st.selectEl = selEl;
var lensEl = document.createElement("span");
lensEl.className = "aibuy-lg-lens";
lensEl.setAttribute("aria-hidden", "true");
lensEl.style.display = "none";
lensEl.innerHTML = '<div class="aibuy-lg-stage"><div class="aibuy-lg-mirror"></div></div><div class="aibuy-lg-rim"></div>';
getLgPortal().appendChild(lensEl);
st.lensEl = lensEl;
st.stageEl = lensEl.querySelector(".aibuy-lg-stage");
st.mirrorEl = lensEl.querySelector(".aibuy-lg-mirror");
st.svgFilter = lgCreateTrackFilter();
if (st.stageEl && st.svgFilter) {
st.stageEl.style.filter = "url(#" + st.svgFilter.id + ")";
}
function resetBarShift() {
st.barShift = 0;
st.vBarShift = 0;
st.targetBarShift = 0;
st.barShiftY = 0;
st.vBarShiftY = 0;
st.targetBarShiftY = 0;
st.dropY = 0;
st.vDropY = 0;
st.targetDropY = 0;
if (st.coupledNeighbors && st.coupledNeighbors.length) {
propagateCoupledNeighbors(st.coupledNeighbors, 0, 0);
}
if (st.appliedBarShift !== 0 || st.appliedBarShiftY !== 0 || bar.style.translate) {
bar.style.translate = "";
st.appliedBarShift = 0;
st.appliedBarShiftY = 0;
}
}
function destroyLens() {
st.destroyed = true;
st.gesture = null;
st.gliding = false;
if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
if (st.navCommitTimer) { clearTimeout(st.navCommitTimer); st.navCommitTimer = 0; }
if (st.dropTimer) { clearTimeout(st.dropTimer); st.dropTimer = 0; }
if (st.ro) { try { st.ro.disconnect(); } catch (_e) {} st.ro = null; }
bar.removeEventListener("pointerdown", onPointerDown, captureDown);
window.removeEventListener("pointermove", onPointerMove);
window.removeEventListener("pointerup", onPointerUp);
window.removeEventListener("pointercancel", onPointerCancel);
window.removeEventListener("blur", onWindowBlur);
bar.removeEventListener("scroll", onBarScroll);
bar.removeEventListener("click", onBarClick, true);
bar.removeAttribute("data-lg-dragging");
clearMasks();
resetBarShift();
if (st.svgFilter && st.svgFilter.el && st.svgFilter.el.parentNode) {
st.svgFilter.el.parentNode.removeChild(st.svgFilter.el);
}
st.svgFilter = null;
if (st.lensEl && st.lensEl.parentNode) {
st.lensEl.parentNode.removeChild(st.lensEl);
}
if (bar.__aibuyLg === st) bar.__aibuyLg = null;
recomputeLgDragging();
}
function hideLens() {
st.lensEl.style.opacity = "0";
st.lensEl.style.display = "none";
}
function getItems() {
var all = [].slice.call(bar.querySelectorAll(":scope > button, :scope > a"));
return all.filter(function (el) {
return !el.classList.contains("aibuy-lg-select") && !el.classList.contains("aibuy-lg-lens") && el.offsetWidth > 0;
});
}
function getActiveIndex(items) {
if (document.documentElement.classList.contains("aibuy-paofu-active")) {
for (var pi = 0; pi < items.length; pi++) {
if (items[pi].getAttribute("data-aibuy-paofu-tab") === "1") return pi;
}
}
for (var i = 0; i < items.length; i++) {
var el = items[i];
if (
el.classList.contains("active") ||
el.classList.contains("is-active") ||
el.classList.contains("is-on") ||
el.getAttribute("aria-selected") === "true" ||
el.getAttribute("aria-pressed") === "true" ||
el.getAttribute("aria-checked") === "true" ||
el.getAttribute("aria-current") === "page"
) return i;
}
/* 【AIBuy 底层设计规范备注】法律与关于等辅助页面无一级板块激活项时返回 -1，严禁默认回退到索引 0 误标「资源对接」（UI-28） */
if (bar && (bar.classList.contains("mobile-navigation-primary") || bar.classList.contains("main-nav"))) {
return -1;
}
return 0;
}
function measure() {
var items = getItems();
if (items.length < 2) return false;
var br = bar.getBoundingClientRect();
if (!br.width || !br.height) return false;
var rawSx = (bar.offsetWidth > 0) ? (br.width / bar.offsetWidth) : 1;
var rawSy = (bar.offsetHeight > 0) ? (br.height / bar.offsetHeight) : 1;
var sx = (rawSx > 0.05 && rawSx < 10 && Math.abs(rawSx - 1) > 0.03) ? rawSx : 1;
var sy = (rawSy > 0.05 && rawSy < 10 && Math.abs(rawSy - 1) > 0.03) ? rawSy : 1;
var sL = bar.scrollLeft || 0;
var visBarW = br.width / sx;
var barW = Math.max(visBarW, bar.scrollWidth || 0);
var barH = br.height / sy;
var cLeft = bar.clientLeft || 0;
var cTop = bar.clientTop || 0;
var isScrollable = (bar.scrollWidth > bar.clientWidth + 2) || (bar.classList && bar.classList.contains("adm-segments"));
if (isScrollable) {
  if (bar.getAttribute("data-lg-scrollable") !== "1") bar.setAttribute("data-lg-scrollable", "1");
} else if (bar.getAttribute("data-lg-scrollable") === "1") {
  bar.removeAttribute("data-lg-scrollable");
}
var savedTfs = [];
for (var k = 0; k < items.length; k++) {
savedTfs.push([
items[k].style.getPropertyValue("transform"),
items[k].style.getPropertyPriority("transform"),
items[k].style.getPropertyValue("scale"),
items[k].style.getPropertyPriority("scale")
]);
items[k].style.setProperty("transform", "none", "important");
items[k].style.setProperty("scale", "none", "important");
}
var lefts = [], tops = [], ws = [], hs = [], cxs = [];
var wrapped = false;
try {
for (var i = 0; i < items.length; i++) {
var r = items[i].getBoundingClientRect();
var l = ((r.left - br.left) / sx) + sL;
var t = (r.top - br.top) / sy;
var w = r.width / sx;
var h = r.height / sy;
if (i > 0 && Math.abs(t - tops[0]) > 10) {
wrapped = true;
break;
}
lefts.push(l);
tops.push(t);
ws.push(w);
hs.push(h);
cxs.push(l + w / 2);
}
} finally {
for (var j = 0; j < items.length; j++) {
var sv = savedTfs[j];
if (sv[0]) items[j].style.setProperty("transform", sv[0], sv[1]);
else items[j].style.removeProperty("transform");
if (sv[2]) items[j].style.setProperty("scale", sv[2], sv[3]);
else items[j].style.removeProperty("scale");
}
}
if (wrapped) {
bar.removeAttribute("data-aibuy-lg");
st.selectEl.style.opacity = "0";
resetBarShift();
hideLens();
clearMasks();
return false;
}
if (bar.getAttribute("data-aibuy-lg") !== "1") bar.setAttribute("data-aibuy-lg", "1");
st.items = items;
var cy = tops.length ? (tops[0] + hs[0] / 2) : (barH / 2);
st.m = { barW: barW, barH: barH, cLeft: cLeft, cTop: cTop, cy: cy, lefts: lefts, tops: tops, ws: ws, hs: hs, cxs: cxs };
if (!st.snellWarmed && ws.length) {
st.snellWarmed = true;
var warmOverhang = barH < 40 ? Math.min(cfg.overhang || 10, Math.max(8, Math.round((barH * 0.26) / 2) * 2)) : (cfg.overhang || 10);
var warmPadL = lefts.length ? Math.max(0, lefts[0]) : 3;
var warmPadR = lefts.length ? Math.max(0, barW - (lefts[lefts.length - 1] + ws[ws.length - 1])) : warmPadL;
var warmSpread = Math.round(warmOverhang + (warmPadL + warmPadR));
var warmH = Math.max(28, Math.round(barH + warmOverhang));
var warmAspects = [];
for (var wi = 0; wi < ws.length; wi += 1) {
var ww = Math.max(warmH + 4, Math.round(ws[wi] + warmSpread));
warmAspects.push(ww / Math.max(1, warmH));
}
var doWarm = function () {
for (var ai = 0; ai < warmAspects.length; ai += 1) lgGetSnellAssets(warmAspects[ai]);
};
if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(doWarm, { timeout: 600 });
else setTimeout(doWarm, 40);
}
return true;
}
var cachedAccentTheme = "";
var cachedAccentVal = "#2563eb";
function getAccentColorFast() {
var th = document.documentElement.getAttribute("data-theme") || "light";
if (th !== cachedAccentTheme) {
cachedAccentTheme = th;
cachedAccentVal = getComputedStyle(document.documentElement).getPropertyValue("--lg-accent").trim() || (th === "dark" ? "#7cd9b5" : "#2563eb");
}
return cachedAccentVal;
}
function updateMirrorHighlight(activeIdx) {
if (!st.mirrorEl) return;
var clones = st.cloneItems;
if (!clones || !clones.length) {
var copy = st.mirrorEl.querySelector('[data-lg-copy="1"]');
if (!copy) return;
clones = copy.querySelectorAll(":scope > button, :scope > a");
}
var accentColor = getAccentColorFast();
if (st.lastHighlightIdx === activeIdx && st.lastHighlightAccent === accentColor) return;
st.lastHighlightIdx = activeIdx;
st.lastHighlightAccent = accentColor;
for (var ci = 0; ci < clones.length; ci++) {
var on = (ci === activeIdx);
clones[ci].classList.toggle("active", on);
clones[ci].classList.toggle("is-active", on);
clones[ci].style.setProperty("color", accentColor, "important");
clones[ci].style.setProperty("font-weight", "600", "important");
}
}
function syncClone(highlightIdx) {
if (!st.m || !st.mirrorEl) return;
var curTheme = document.documentElement.getAttribute("data-theme") || "light";
var labelSig = "";
for (var si = 0; si < st.items.length; si += 1) {
labelSig += "|" + (st.items[si].textContent || "").trim();
}
var nextCloneSig = curTheme + "|" + st.m.barW.toFixed(1) + "|" + st.m.barH.toFixed(1) + "|" + st.items.length + labelSig;
if (st.cloneSig === nextCloneSig && st.mirrorEl.firstChild && st.cloneItems && st.cloneItems.length === st.items.length) {
updateMirrorHighlight(typeof highlightIdx === "number" ? highlightIdx : st.targetIdx);
return;
}
st.cloneSig = nextCloneSig;
st.lastHighlightIdx = -1;
var wasLifted = bar.getAttribute("data-lg-lifted") === "1";
if (wasLifted) bar.removeAttribute("data-lg-lifted");
var copy = document.createElement("div");
copy.className = bar.className || "";
copy.setAttribute("data-lg-copy", "1");
copy.setAttribute("aria-hidden", "true");
copy.style.setProperty("position", "relative", "important");
copy.style.setProperty("left", "0", "important");
copy.style.setProperty("top", "0", "important");
copy.style.setProperty("right", "auto", "important");
copy.style.setProperty("bottom", "auto", "important");
copy.style.setProperty("display", "block", "important");
copy.style.setProperty("padding", "0", "important");
copy.style.setProperty("margin", "0", "important");
copy.style.setProperty("width", st.m.barW.toFixed(2) + "px", "important");
copy.style.setProperty("height", st.m.barH.toFixed(2) + "px", "important");
var cloneList = [];
for (var ci = 0; ci < st.items.length; ci++) {
var lb = st.items[ci];
var cc = lb.cloneNode(true);
var lcs = getComputedStyle(lb);
cc.removeAttribute("id");
cc.setAttribute("tabindex", "-1");
cc.style.webkitMask = "";
cc.style.mask = "";
cc.style.transform = "";
cc.style.transformOrigin = "50% 50%";
cc.__lgScale = "1.000";
cloneList.push(cc);
cc.style.setProperty("position", "absolute", "important");
cc.style.setProperty("left", st.m.lefts[ci].toFixed(2) + "px", "important");
cc.style.setProperty("top", st.m.tops[ci].toFixed(2) + "px", "important");
cc.style.setProperty("width", st.m.ws[ci].toFixed(2) + "px", "important");
cc.style.setProperty("height", st.m.hs[ci].toFixed(2) + "px", "important");
cc.style.setProperty("min-height", "0", "important");
cc.style.setProperty("min-width", "0", "important");
cc.style.setProperty("margin", "0", "important");
cc.style.setProperty("box-sizing", "border-box", "important");
cc.style.setProperty("display", lcs.display, "important");
cc.style.setProperty("align-items", lcs.alignItems, "important");
cc.style.setProperty("justify-content", lcs.justifyContent, "important");
if (lcs.justifyItems) cc.style.setProperty("justify-items", lcs.justifyItems, "important");
cc.style.setProperty("padding", lcs.padding, "important");
cc.style.setProperty("gap", lcs.gap, "important");
cc.style.setProperty("font-family", lcs.fontFamily, "important");
cc.style.setProperty("font-size", lcs.fontSize, "important");
cc.style.setProperty("line-height", lcs.lineHeight, "important");
cc.style.setProperty("letter-spacing", lcs.letterSpacing, "important");
cc.style.setProperty("text-align", lcs.textAlign, "important");
cc.style.setProperty("white-space", "nowrap", "important");
cc.style.setProperty("overflow", "visible", "important");
cc.style.setProperty("text-overflow", "clip", "important");
cc.style.setProperty("border", "0", "important");
cc.style.setProperty("outline", "0", "important");
cc.style.setProperty("text-decoration", "none", "important");
cc.style.setProperty("appearance", "none", "important");
cc.style.setProperty("transition", "none", "important");
var lSvgs = lb.querySelectorAll("svg");
var cSvgs = cc.querySelectorAll("svg");
for (var s = 0; s < Math.min(lSvgs.length, cSvgs.length); s++) {
var svcs = getComputedStyle(lSvgs[s]);
cSvgs[s].style.setProperty("display", svcs.display, "important");
cSvgs[s].style.setProperty("width", svcs.width, "important");
cSvgs[s].style.setProperty("height", svcs.height, "important");
cSvgs[s].style.setProperty("min-width", svcs.minWidth, "important");
cSvgs[s].style.setProperty("min-height", svcs.minHeight, "important");
cSvgs[s].style.setProperty("flex-shrink", svcs.flexShrink, "important");
cSvgs[s].style.setProperty("margin", svcs.margin, "important");
}
var lSpans = lb.querySelectorAll("span");
var cSpans = cc.querySelectorAll("span");
for (var sp = 0; sp < Math.min(lSpans.length, cSpans.length); sp++) {
var spcs = getComputedStyle(lSpans[sp]);
if (spcs.position === "absolute" && parseFloat(spcs.width) <= 2 && parseFloat(spcs.height) <= 2) {
cSpans[sp].style.setProperty("display", "none", "important");
continue;
}
cSpans[sp].style.setProperty("display", spcs.display, "important");
cSpans[sp].style.setProperty("align-items", spcs.alignItems, "important");
cSpans[sp].style.setProperty("justify-content", spcs.justifyContent, "important");
cSpans[sp].style.setProperty("width", spcs.width, "important");
cSpans[sp].style.setProperty("height", spcs.height, "important");
cSpans[sp].style.setProperty("min-width", spcs.minWidth, "important");
cSpans[sp].style.setProperty("padding", spcs.padding, "important");
cSpans[sp].style.setProperty("margin", spcs.margin, "important");
cSpans[sp].style.setProperty("border-radius", spcs.borderRadius, "important");
cSpans[sp].style.setProperty("font-size", spcs.fontSize, "important");
cSpans[sp].style.setProperty("font-weight", spcs.fontWeight, "important");
cSpans[sp].style.setProperty("line-height", spcs.lineHeight, "important");
cSpans[sp].style.setProperty("box-sizing", spcs.boxSizing, "important");
cSpans[sp].style.setProperty("flex-shrink", spcs.flexShrink, "important");
if (spcs.backgroundColor && spcs.backgroundColor !== "rgba(0, 0, 0, 0)" && spcs.backgroundColor !== "transparent") {
cSpans[sp].style.setProperty("background-color", spcs.backgroundColor, "important");
cSpans[sp].style.setProperty("color", spcs.color, "important");
}
}
copy.appendChild(cc);
}
if (wasLifted) bar.setAttribute("data-lg-lifted", "1");
if (st.lensEl && typeof resolveOiNotchBg === "function") {
var bgBehind = resolveOiNotchBg(bar);
if (st.lensEl.__lgBack !== bgBehind) {
st.lensEl.__lgBack = bgBehind;
st.lensEl.style.setProperty("--lg-back", bgBehind);
}
}
st.mirrorEl.innerHTML = "";
st.mirrorEl.style.width = st.m.barW.toFixed(2) + "px";
st.mirrorEl.style.height = st.m.barH.toFixed(2) + "px";
st.cloneItems = cloneList;
st.mirrorEl.appendChild(copy);
updateMirrorHighlight(typeof highlightIdx === "number" ? highlightIdx : st.targetIdx);
}
function interpWidth(cx) {
var m = st.m;
if (!m || !m.cxs.length) return 64;
if (cx <= m.cxs[0]) return m.ws[0];
var last = m.cxs.length - 1;
if (cx >= m.cxs[last]) return m.ws[last];
for (var i = 0; i < last; i++) {
if (cx >= m.cxs[i] && cx <= m.cxs[i + 1]) {
var span = m.cxs[i + 1] - m.cxs[i];
var t = span > 0 ? (cx - m.cxs[i]) / span : 0;
return m.ws[i] + (m.ws[i + 1] - m.ws[i]) * t;
}
}
return m.ws[0];
}
function nearestIndex(cx) {
var m = st.m;
if (!m || !m.cxs.length) return 0;
var best = 0, bestD = 1e9;
for (var i = 0; i < m.cxs.length; i++) {
var d = Math.abs(cx - m.cxs[i]);
if (d < bestD) { bestD = d; best = i; }
}
return best;
}
function indexAtClientX(clientX, barLeft) {
var m = st.m;
if (!m || !m.cxs.length) return 0;
var relX = clientX - barLeft;
for (var i = 0; i < m.cxs.length; i++) {
var half = (m.ws[i] || 0) / 2;
if (relX >= (m.cxs[i] - half) && relX <= (m.cxs[i] + half)) {
return i;
}
}
var clamped = lgClamp(relX, m.cxs[0], m.cxs[m.cxs.length - 1]);
return nearestIndex(clamped);
}
function rememberPos() {
if (!st.trackKey || !st.m) return;
lgLastTrackState[st.trackKey] = {
idx: st.targetIdx,
x: st.x,
vx: st.vx,
w: st.w,
barW: st.m.barW,
lift: st.lift,
squash: st.squash,
barShift: st.barShift,
vBarShift: st.vBarShift,
ts: performance.now()
};
}
function clearMasks() {
if (bar.__lgBarMask || bar.style.mask || bar.style.webkitMask) {
bar.__lgBarMask = "";
bar.style.webkitMask = "";
bar.style.mask = "";
bar.style.webkitMaskComposite = "";
bar.style.maskComposite = "";
bar.style.webkitMaskOrigin = "";
bar.style.maskOrigin = "";
}
for (var i = 0; i < st.items.length; i++) {
var b = st.items[i];
if (b.__lgMask || b.style.mask || b.style.webkitMask) {
b.__lgMask = "";
b.style.webkitMask = "";
b.style.mask = "";
b.style.webkitMaskComposite = "";
b.style.maskComposite = "";
}
}
}
function clearItemScales() {
for (var i = 0; i < st.items.length; i++) {
var b = st.items[i];
if (b.__lgScale && b.__lgScale !== "1") {
b.__lgScale = "1";
b.style.transform = "";
b.style.transformOrigin = "";
}
}
if (st.mirrorEl) {
var copy = st.mirrorEl.querySelector('[data-lg-copy="1"]');
if (copy) {
var clones = copy.querySelectorAll(":scope > button, :scope > a");
for (var ci = 0; ci < clones.length; ci++) {
if (clones[ci].__lgScale && clones[ci].__lgScale !== "1") {
clones[ci].__lgScale = "1";
clones[ci].style.transform = "";
clones[ci].style.transformOrigin = "";
}
}
}
}
}
function paint() {
var m = st.m;
if (!m) return;
if (!bar.isConnected) {
destroyLens();
return;
}
var nextBarShift = Math.abs(st.barShift) < 0.02 ? 0 : Math.round(st.barShift * 100) / 100;
var nextBarShiftY = Math.abs(st.barShiftY) < 0.02 ? 0 : Math.round(st.barShiftY * 100) / 100;
var brLeft, brTop, brW, brH, brBottom;
if (st.gesture && typeof st.gesture.barLeft === "number" && typeof st.gesture.barTop === "number") {
brLeft = st.gesture.barLeft + nextBarShift;
brTop = st.gesture.barTop + nextBarShiftY;
brW = m.barW;
brH = m.barH;
brBottom = brTop + brH;
} else if (st.cachedBr) {
brLeft = st.cachedBr.left + nextBarShift;
brTop = st.cachedBr.top + nextBarShiftY;
brW = m.barW;
brH = m.barH;
brBottom = brTop + brH;
} else {
var br = bar.getBoundingClientRect();
brLeft = br.left + (nextBarShift - st.appliedBarShift);
brTop = br.top + (nextBarShiftY - st.appliedBarShiftY);
brW = br.width;
brH = br.height;
brBottom = br.bottom + (nextBarShiftY - st.appliedBarShiftY);
}
if (nextBarShift !== st.appliedBarShift || nextBarShiftY !== st.appliedBarShiftY) {
bar.style.translate = (nextBarShift || nextBarShiftY)
? (nextBarShift.toFixed(2) + "px " + nextBarShiftY.toFixed(2) + "px")
: "";
st.appliedBarShift = nextBarShift;
st.appliedBarShiftY = nextBarShiftY;
if (st.coupledNeighbors && st.coupledNeighbors.length) {
propagateCoupledNeighbors(st.coupledNeighbors, nextBarShift, nextBarShiftY);
}
}
var lift = lgClamp(st.lift, 0, 1.12);
var lx = st.x;
var restH = m.hs[0] || Math.max(22, m.barH - 6);
var ly = (typeof m.cy === "number") ? m.cy : (m.barH / 2);
var restW = st.w || m.ws[0] || 64;
var selOpacity = st.targetIdx < 0 ? 0 : lgClamp(1 - lift * 2.2, 0, 1);
var nextTf = "translate3d(" + (lx - restW / 2 - (m.cLeft || 0)).toFixed(2) + "px, " + (ly - restH / 2 - (m.cTop || 0)).toFixed(2) + "px, 0)";
var nextW = restW.toFixed(2) + "px";
var nextH = restH.toFixed(2) + "px";
var nextOp = selOpacity.toFixed(3);
if (st.selectEl.style.transform !== nextTf) st.selectEl.style.transform = nextTf;
if (st.selectEl.style.width !== nextW) st.selectEl.style.width = nextW;
if (st.selectEl.style.height !== nextH) st.selectEl.style.height = nextH;
if (st.selectEl.style.opacity !== nextOp) st.selectEl.style.opacity = nextOp;
var isLifted = lift > 0.012 && brW > 0 && brH > 0 && brBottom > -40 && brTop < window.innerHeight + 40;
var demoteUnderlying = isLifted && (st.targetLift > 0.5 || Math.abs(lx - st.targetX) > 12);
var hadLifted = bar.getAttribute("data-lg-lifted") === "1";
if (demoteUnderlying && !hadLifted) bar.setAttribute("data-lg-lifted", "1");
else if (!demoteUnderlying && hadLifted) bar.removeAttribute("data-lg-lifted");
if (!isLifted) {
hideLens();
clearMasks();
clearItemScales();
return;
}
if (!st.lensEl.isConnected) getLgPortal().appendChild(st.lensEl);
var rawOverhang = cfg.overhang || 10;
var overhang = m.barH < 40
? Math.min(rawOverhang, Math.max(8, Math.round((m.barH * 0.26) / 2) * 2))
: rawOverhang;
var padL = m.lefts.length ? Math.max(0, m.lefts[0]) : 3;
var lastIdx = m.lefts.length - 1;
var padR = lastIdx >= 0 ? Math.max(0, m.barW - (m.lefts[lastIdx] + m.ws[lastIdx])) : padL;
var padX = (padL + padR) * 0.5;
var spreadPx = Math.round(overhang + padX * 2);
var sq = lgClamp(st.squash, -0.18, 0.24);
var baseH = Math.max(28, Math.round(m.barH + overhang));
var lockW = st.targetW || restW;
var baseW = Math.max(baseH + 4, Math.round(lockW + spreadPx));
var desiredVisW = (restW + spreadPx * lift) * (1 + sq * 0.95);
var desiredVisH = (restH + (baseH - restH) * lift) * (1 - sq * 0.30);
var sx = lgClamp(desiredVisW / baseW, 0.25, 2.5);
var sy = lgClamp(desiredVisH / baseH, 0.25, 2.0);
var visW = baseW * sx;
var visH = baseH * sy;
var contentOriginVpX = brLeft - (bar.scrollLeft || 0);
var rawCenterVpX = contentOriginVpX + lx;
var rawCenterVpY = brTop + (m.barH / 2) + st.dropY;
var clampedCenterVpX = (visW + 2 < window.innerWidth)
? lgClamp(rawCenterVpX, visW / 2 + 1, window.innerWidth - visW / 2 - 1)
: rawCenterVpX;
var clampedCenterVpY = (visH + 1 < window.innerHeight)
? lgClamp(rawCenterVpY, visH / 2 + 0.5, window.innerHeight - visH / 2 - 0.5)
: rawCenterVpY;
var vpLeft = clampedCenterVpX - baseW / 2;
var vpTop = clampedCenterVpY - baseH / 2;
var lensCx = clampedCenterVpX - contentOriginVpX;
var lensCy = clampedCenterVpY - brTop;
if (st.lensEl.style.display !== "block") st.lensEl.style.display = "block";
if (st.lensEl.__bw !== baseW) {
st.lensEl.__bw = baseW;
st.lensEl.style.width = baseW + "px";
}
if (st.lensEl.__bh !== baseH) {
st.lensEl.__bh = baseH;
st.lensEl.style.height = baseH + "px";
}
var lensTf = "translate3d(" + vpLeft.toFixed(1) + "px, " + vpTop.toFixed(1) + "px, 0) scale(" + sx.toFixed(4) + ", " + sy.toFixed(4) + ")";
if (st.lensEl.__tf !== lensTf) {
st.lensEl.__tf = lensTf;
st.lensEl.style.transform = lensTf;
}
var lensOp = lgClamp(lift * 2.6, 0, 1).toFixed(2);
if (st.lensEl.__op !== lensOp) {
st.lensEl.__op = lensOp;
st.lensEl.style.opacity = lensOp;
}
var invSx = 1 / sx;
var invSy = 1 / sy;
var mirTx = (baseW / 2) - lensCx * invSx;
var mirTy = (baseH / 2) - lensCy * invSy;
var mirTf = "translate3d(" + mirTx.toFixed(2) + "px, " + mirTy.toFixed(2) + "px, 0) scale(" + invSx.toFixed(4) + ", " + invSy.toFixed(4) + ")";
if (st.mirrorEl.style.transform !== mirTf) st.mirrorEl.style.transform = mirTf;
if (st.svgFilter && st.stageEl) {
var flt = st.svgFilter;
var assets = lgGetSnellAssets(baseW / Math.max(1, baseH));
if (assets.dispHref && flt.assetKey !== assets.key) {
flt.assetKey = assets.key;
flt.dispImg.setAttribute("href", assets.dispHref);
}
if (Math.abs(baseW - flt.lastW) >= 1 || Math.abs(baseH - flt.lastH) >= 1) {
flt.lastW = baseW;
flt.lastH = baseH;
flt.dispImg.setAttribute("width", String(baseW));
flt.dispImg.setAttribute("height", String(baseH));
}
var sizeK = lgClamp(baseH / 52, 0.78, 1.02);
var nextSc = lgReducedMotion.matches ? "0" : String(Math.round(16 * sizeK * 0.5) * 2);
if (flt.lastScale !== nextSc) {
flt.lastScale = nextSc;
flt.dMain.setAttribute("scale", nextSc);
}
}
clearMasks();
}
function tick(now) {
st.raf = 0;
if (!bar.isConnected) {
destroyLens();
return;
}
if (!st.m) return;
var dt = st.lastT ? Math.min(0.020, Math.max(0.004, (now - st.lastT) / 1000)) : 0.016;
st.lastT = now;
var isDrag = !!(st.gesture && st.gesture.moved);
var posSpring = isDrag ? LG_SPRINGS.drag : LG_SPRINGS.snap;
if (st.gliding && !st.gesture) {
var distLeft = Math.abs(st.targetX - st.x);
var glideElapsed = now - st.glideStartT;
if ((distLeft < 10 && Math.abs(st.vx) < 120 && glideElapsed > 135) || glideElapsed > 340) {
st.gliding = false;
st.targetLift = 0;
}
}
var liftSpring = st.targetLift > 0.5 ? LG_SPRINGS.lift : LG_SPRINGS.settle;
var pressSpring = st.targetPress > 0.5 ? LG_SPRINGS.press : LG_SPRINGS.pressRelease;
var nx = lgStepSpring(st.x, st.vx, st.targetX, posSpring, dt);
st.x = nx[0]; st.vx = nx[1];
var nl = lgStepSpring(st.lift, st.vlift, st.targetLift, liftSpring, dt);
st.lift = nl[0]; st.vlift = nl[1];
var np = lgStepSpring(st.press, st.vpress, st.targetPress, pressSpring, dt);
st.press = np[0]; st.vpress = np[1];
var targetSq = 0.22 * Math.tanh(Math.abs(st.vx) / 480);
var nsq = lgStepSpring(st.squash, st.vsquash, targetSq, LG_SPRINGS.jelly, dt);
st.squash = nsq[0]; st.vsquash = nsq[1];
var barSpring = isDrag ? LG_SPRINGS.barDrag : LG_SPRINGS.barReturn;
var nbs = lgStepSpring(st.barShift, st.vBarShift, st.targetBarShift, barSpring, dt);
st.barShift = nbs[0]; st.vBarShift = nbs[1];
var barYSpring = isDrag ? LG_SPRINGS.barYDrag : LG_SPRINGS.barYReturn;
var nbsy = lgStepSpring(st.barShiftY, st.vBarShiftY, st.targetBarShiftY, barYSpring, dt);
st.barShiftY = nbsy[0]; st.vBarShiftY = nbsy[1];
var dropYSpring = isDrag ? LG_SPRINGS.dropYDrag : LG_SPRINGS.dropYReturn;
var ndy = lgStepSpring(st.dropY, st.vDropY, st.targetDropY, dropYSpring, dt);
st.dropY = ndy[0]; st.vDropY = ndy[1];
var desiredW = isDrag ? interpWidth(st.x) : st.targetW;
st.w += (desiredW - st.w) * Math.min(1, dt * 20);
rememberPos();
paint();
var done =
!st.gesture &&
!st.gliding &&
Math.abs(st.targetX - st.x) < 0.25 &&
Math.abs(st.vx) < 4 &&
Math.abs(st.targetLift - st.lift) < 0.004 &&
Math.abs(st.vlift) < 0.03 &&
Math.abs(st.targetPress - st.press) < 0.004 &&
Math.abs(st.vpress) < 0.03 &&
Math.abs(st.squash) < 0.004 &&
Math.abs(st.vsquash) < 0.03 &&
Math.abs(st.targetBarShift - st.barShift) < 0.03 &&
Math.abs(st.vBarShift) < 0.45 &&
Math.abs(st.targetBarShiftY - st.barShiftY) < 0.03 &&
Math.abs(st.vBarShiftY) < 0.45 &&
Math.abs(st.targetDropY - st.dropY) < 0.03 &&
Math.abs(st.vDropY) < 0.45 &&
Math.abs(desiredW - st.w) < 0.4;
if (done) {
st.x = st.targetX;
st.w = st.targetW;
st.vx = 0;
st.lift = st.targetLift;
st.vlift = 0;
st.press = st.targetPress;
st.vpress = 0;
st.squash = 0;
st.vsquash = 0;
st.barShift = 0;
st.vBarShift = 0;
st.targetBarShift = 0;
st.barShiftY = 0;
st.vBarShiftY = 0;
st.targetBarShiftY = 0;
st.dropY = 0;
st.vDropY = 0;
st.targetDropY = 0;
if (st.coupledNeighbors && st.coupledNeighbors.length) {
propagateCoupledNeighbors(st.coupledNeighbors, 0, 0);
}
st.cachedBr = null;
recomputeLgDragging();
clearItemScales();
rememberPos();
paint();
return;
}
st.raf = requestAnimationFrame(tick);
}
function kick() {
if (!st.raf) {
st.lastT = 0;
st.raf = requestAnimationFrame(tick);
}
}
function setPreview(idx) {
for (var i = 0; i < st.items.length; i++) {
if (i === idx) st.items[i].setAttribute("data-lg-preview", "1");
else st.items[i].removeAttribute("data-lg-preview");
}
}
function startGlideTo(idx) {
if (!st.m || idx < 0 || idx >= st.m.cxs.length) return;
var dist = Math.abs(st.m.cxs[idx] - st.x);
st.targetIdx = idx;
st.targetX = st.m.cxs[idx];
st.targetW = st.m.ws[idx];
if (bar.scrollWidth > bar.clientWidth + 2 && st.m.lefts && st.m.ws) {
  var itL = st.m.lefts[idx];
  var itR = itL + st.m.ws[idx];
  var cW = bar.clientWidth;
  if (itL < bar.scrollLeft + 4) bar.scrollLeft = Math.max(0, itL - 10);
  else if (itR > bar.scrollLeft + cW - 4) bar.scrollLeft = Math.max(0, itR - cW + 10);
}
if (dist > 4) {
var gbr = bar.getBoundingClientRect();
st.cachedBr = { left: gbr.left - st.appliedBarShift, top: gbr.top - st.appliedBarShiftY };
syncClone(idx);
st.gliding = true;
st.glideStartT = performance.now();
st.targetLift = 1;
recomputeLgDragging();
} else {
updateMirrorHighlight(idx);
}
rememberPos();
kick();
}
function syncToDom(instant) {
if (!instant && st.navCommitTimer) return;
if (!instant && st.init && (st.gliding || st.gesture) && st.items.length) {
var curIdx = getActiveIndex(st.items);
if (curIdx === st.targetIdx) {
updateMirrorHighlight(curIdx);
return;
}
}
if (!measure()) return;
var idx = getActiveIndex(st.items);
if (idx < 0) {
st.targetIdx = -1;
st.selectEl.style.opacity = "0";
hideLens();
clearMasks();
updateMirrorHighlight(-1);
return;
}
st.selectEl.style.opacity = "";
if (!instant && st.pendingCommitIdx >= 0) {
if (idx === st.pendingCommitIdx) {
st.pendingCommitIdx = -1;
st.pendingCommitUntil = 0;
} else if (performance.now() < st.pendingCommitUntil) {
return;
} else {
st.pendingCommitIdx = -1;
st.pendingCommitUntil = 0;
}
}
var prevTargetIdx = st.targetIdx;
st.targetIdx = idx;
st.targetX = st.m.cxs[idx];
st.targetW = st.m.ws[idx];
if (!st.init) {
st.init = true;
var prev = (st.trackKey && st.trackKey !== "smodal-scopes") ? lgLastTrackState[st.trackKey] : null;
if (prev && (performance.now() - prev.ts) < 1100) {
var ratio = (prev.barW > 0 && st.m.barW > 0) ? (st.m.barW / prev.barW) : 1;
var loX = st.m.cxs[0];
var hiX = st.m.cxs[st.m.cxs.length - 1];
var handoffX = lgClamp(prev.x * ratio, loX, hiX);
if (Math.abs(handoffX - st.targetX) > 6) {
st.x = handoffX;
st.w = (prev.w ? prev.w * ratio : st.targetW);
st.vx = lgClamp((prev.vx || 0) * ratio * 0.45, -720, 720);
st.lift = Math.max(0.86, prev.lift || 0);
st.vlift = 0;
st.squash = lgClamp((prev.squash || 0) * 0.6, -0.08, 0.08);
st.barShift = prev.barShift || 0;
st.vBarShift = prev.vBarShift || 0;
st.targetBarShift = 0;
syncClone(idx);
st.gliding = true;
st.glideStartT = performance.now();
st.targetLift = 1;
paint();
kick();
return;
}
}
if (prev && (performance.now() - prev.ts) < 1100 && Math.abs(prev.barShift || 0) > 0.1) {
st.x = st.targetX;
st.w = st.targetW;
st.vx = 0;
st.lift = 0;
st.targetLift = 0;
st.barShift = prev.barShift;
st.vBarShift = prev.vBarShift || 0;
st.targetBarShift = 0;
paint();
kick();
return;
}
st.x = st.targetX;
st.w = st.targetW;
st.vx = 0;
st.lift = 0;
st.targetLift = 0;
resetBarShift();
rememberPos();
paint();
} else if (instant) {
clearTimeout(st.dropTimer);
st.x = st.targetX;
st.w = st.targetW;
st.vx = 0;
st.lift = 0;
st.vlift = 0;
st.targetLift = 0;
st.press = 0;
st.vpress = 0;
st.targetPress = 0;
st.squash = 0;
st.vsquash = 0;
resetBarShift();
clearItemScales();
st.gliding = false;
recomputeLgDragging();
rememberPos();
paint();
} else if (!st.gesture) {
if (!st.gliding && !st.raf && idx === prevTargetIdx && Math.abs(st.targetX - st.x) < 0.5 && Math.abs(st.targetW - st.w) < 0.5 && st.lift === 0 && Math.abs(st.barShift) < 0.02 && Math.abs(st.targetBarShift) < 0.02) {
return;
}
var isSettlingSame = (idx === prevTargetIdx) && (st.raf || (st.settledIdx === idx && (performance.now() - st.settledAt) < 550));
if (isSettlingSame) {
updateMirrorHighlight(idx);
kick();
} else if (Math.abs(st.targetX - st.x) > 4) {
startGlideTo(idx);
} else {
updateMirrorHighlight(idx);
kick();
}
}
}
function computeBarRoom(restBarLeft, barW) {
var roomL = Math.max(0, restBarLeft - 3);
var roomR = Math.max(0, (window.innerWidth - 3) - (restBarLeft + barW));
return { l: roomL, r: roomR };
}
function onPointerDown(ev) {
if (!ev.isPrimary || (ev.pointerType !== "touch" && ev.button !== 0) || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || st.gesture) return;
var btn = ev.target && ev.target.closest && ev.target.closest("button, a");
if (!btn || !bar.contains(btn)) return;
if (cfg.captureOwnPointer) {
ev.stopPropagation();
if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
}
if (cfg.insideLabel) { ev.preventDefault(); ev.stopPropagation(); }
if (!measure()) return;
var idx = st.items.indexOf(btn);
if (idx < 0) return;
st.userInteracted = true;
st.suppressClickUntil = 0;
clearTimeout(st.dropTimer);
clearTimeout(st.navCommitTimer);
st.navCommitTimer = 0;
st.passUntil = 0;
st.pendingCommitIdx = -1;
st.pendingCommitUntil = 0;
st.gliding = false;
syncClone(idx);
var br = bar.getBoundingClientRect();
var restBarLeft = br.left - st.appliedBarShift;
var restBarTop = br.top - st.appliedBarShiftY;
var contentOriginVpX = restBarLeft - (bar.scrollLeft || 0);
var curActive = getActiveIndex(st.items);
var visWForRoom = br.width || st.m.barW;
var room = computeBarRoom(restBarLeft, visWForRoom);
st.coupledNeighbors = collectCoupledNeighbors(bar);
st.cachedBr = { left: restBarLeft, top: restBarTop };
if (typeof window.__aibuyClearSpecular === "function") window.__aibuyClearSpecular();
st.gesture = {
id: ev.pointerId,
startX: ev.clientX,
startY: ev.clientY,
barLeft: contentOriginVpX,
barTop: restBarTop,
roomL: room.l,
roomR: room.r,
prevGoal: st.m.cxs[idx],
dragAccum: 0,
downIdx: idx,
wasSameTab: idx === curActive,
moved: false,
startedAt: performance.now(),
grabOffset: (ev.clientX - contentOriginVpX) - st.m.cxs[idx]
};
recomputeLgDragging();
if (curActive < 0 && st.targetIdx < 0 && st.lift < 0.01) {
  st.x = st.m.cxs[idx];
  st.w = st.m.ws[idx];
  st.vx = 0;
}
st.targetIdx = idx;
st.targetX = st.m.cxs[idx];
st.targetW = st.m.ws[idx];
st.targetBarShift = 0;
st.targetBarShiftY = 0;
st.targetDropY = 0;
st.targetLift = 1;
st.targetPress = 1;
rememberPos();
setPreview(idx);
kick();
}
function onPointerMove(ev) {
if (!st.gesture || ev.pointerId !== st.gesture.id || !st.m) return;
var dx = ev.clientX - st.gesture.startX;
var dy = ev.clientY - st.gesture.startY;
if (!st.gesture.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
st.gesture.moved = true;
st.gesture.prevGoal = st.m.cxs[st.gesture.downIdx];
st.gesture.dragAccum = 0;
bar.setAttribute("data-lg-dragging", "1");
try { bar.setPointerCapture(ev.pointerId); } catch (_e) {}
}
if (!st.gesture.moved) return;
st.gesture.lastMoveAt = performance.now();
st.gesture.lastClientX = ev.clientX;
var rawX = (ev.clientX - st.gesture.barLeft) - st.gesture.grabOffset;
var lo = st.m.cxs[0], hi = st.m.cxs[st.m.cxs.length - 1];
var goal = lgClamp(rawX, lo, hi);
var over = rawX - goal;
if (over) {
var sp = cfg.spreadPx || Math.max(12, (cfg.overhang || 8) * 1.6);
var w0 = st.m.ws[0], wN = st.m.ws[st.m.ws.length - 1];
var maxL = Math.max(0, Math.min(7, w0 * 0.10, (st.gesture.barLeft + lo - (w0 + sp) / 2) - 4));
var maxR = Math.max(0, Math.min(7, wN * 0.10, (window.innerWidth - 4) - (st.gesture.barLeft + hi + (wN + sp) / 2)));
if (over < 0) goal -= Math.min(maxL, Math.abs(over) * 0.10);
else goal += Math.min(maxR, Math.abs(over) * 0.10);
}
st.targetX = goal;
if (!lgReducedMotion.matches) {
var barH = st.m.barH || 36;
if (Math.abs(over) > 4) {
var effOver = over - (over > 0 ? 4 : -4);
var maxShift = lgClamp(barH * 0.068, 1.8, 2.8);
var edgeDenom = Math.max(105, barH * 2.9);
var rawBarShift = maxShift * Math.tanh(effOver / edgeDenom);
if (rawBarShift < 0) st.targetBarShift = -Math.min(Math.abs(rawBarShift), st.gesture.roomL);
else if (rawBarShift > 0) st.targetBarShift = Math.min(rawBarShift, st.gesture.roomR);
else st.targetBarShift = 0;
} else {
st.targetBarShift = 0;
}
if (Math.abs(dy) > 12) {
var effDy = dy - (dy > 0 ? 12 : -12);
var maxShiftY = lgClamp(barH * 0.030, 0.8, 1.3);
var maxDropY = lgClamp(barH * 0.038, 1.0, 1.6);
st.targetBarShiftY = maxShiftY * Math.tanh(effDy / 120);
st.targetDropY = maxDropY * Math.tanh(effDy / 100);
} else {
st.targetBarShiftY = 0;
st.targetDropY = 0;
}
} else {
st.targetBarShift = 0;
st.targetBarShiftY = 0;
st.targetDropY = 0;
}
var near = indexAtClientX(ev.clientX, st.gesture.barLeft);
if (near !== st.targetIdx) {
st.targetIdx = near;
st.targetW = st.m.ws[near];
setPreview(near);
updateMirrorHighlight(near);
}
kick();
}
function finishGesture(ev, commit) {
if (!st.gesture) return;
if (ev && ev.pointerId != null && ev.pointerId !== st.gesture.id) return;
var g = st.gesture;
st.gesture = null;
st.targetPress = 0;
st.targetBarShift = 0;
st.targetBarShiftY = 0;
st.targetDropY = 0;
st.lastPointerUpTs = performance.now();
bar.removeAttribute("data-lg-dragging");
try {
if (ev && ev.pointerId != null && bar.hasPointerCapture && bar.hasPointerCapture(ev.pointerId)) {
bar.releasePointerCapture(ev.pointerId);
}
} catch (_e) {}
setPreview(-1);
if (!st.m) {
st.gliding = false;
recomputeLgDragging();
return;
}
var curActive = getActiveIndex(st.items);
var releaseClientX = (ev && typeof ev.clientX === "number") ? ev.clientX : (typeof g.lastClientX === "number" ? g.lastClientX : null);
var liveBarLeft = ((bar.getBoundingClientRect().left - st.appliedBarShift) - (bar.scrollLeft || 0)) || g.barLeft;
var chosen = commit
? (g.moved ? (releaseClientX != null ? indexAtClientX(releaseClientX, liveBarLeft) : nearestIndex(st.targetX)) : g.downIdx)
: curActive;
if (typeof chosen !== "number" || chosen < 0 || chosen >= st.m.cxs.length || !Number.isFinite(st.m.cxs[chosen])) {
st.targetIdx = -1;
st.gliding = false;
st.targetLift = 0;
st.targetPress = 0;
updateMirrorHighlight(-1);
recomputeLgDragging();
kick();
return;
}
st.targetIdx = chosen;
st.targetX = st.m.cxs[chosen];
st.targetW = st.m.ws[chosen];
st.settledIdx = chosen;
st.settledAt = performance.now();
updateMirrorHighlight(chosen);
rememberPos();
var isHeavyNav =
bar.classList.contains("main-nav") ||
bar.classList.contains("mobile-navigation-primary") ||
bar.classList.contains("ab-pd-seg") ||
st.trackKey === "messages-channel-tabs" ||
st.trackKey === "match-dir-seg" ||
st.trackKey === "user-profile-tabs";
var targetBtn = st.items[chosen];
if (commit && !g.moved && !g.wasSameTab) {
st.gliding = true;
st.glideStartT = performance.now();
st.targetLift = 1;
kick();
if (isHeavyNav && targetBtn && chosen !== curActive) {
st.suppressClickUntil = performance.now() + 380;
st.pendingCommitIdx = chosen;
st.pendingCommitUntil = performance.now() + 650;
clearTimeout(st.navCommitTimer);
var tapCommitDelay = bar.classList.contains("mobile-navigation-primary") ? 115 : 150;
st.navCommitTimer = setTimeout(function () {
st.navCommitTimer = 0;
if (!targetBtn || !targetBtn.isConnected) return;
st.suppressClickUntil = 0;
st.passUntil = performance.now() + 300;
st.passClick = true;
try { targetBtn.click(); } finally { st.passClick = false; }
}, tapCommitDelay);
}
} else {
var settle = function () {
st.gliding = false;
st.targetLift = 0;
recomputeLgDragging();
kick();
};
var holdMs = (commit && !g.moved) ? Math.max(0, 55 - (performance.now() - g.startedAt)) : 0;
if (holdMs > 12) st.dropTimer = setTimeout(settle, holdMs);
else settle();
kick();
}
if (commit && g.moved) {
window.__aibuyLgDragEndTs = performance.now();
st.suppressClickUntil = performance.now() + 380;
if (targetBtn && chosen !== curActive) {
clearTimeout(st.navCommitTimer);
if (isHeavyNav) {
st.pendingCommitIdx = chosen;
st.pendingCommitUntil = performance.now() + 650;
var dragCommitDelay = bar.classList.contains("mobile-navigation-primary") ? 105 : 125;
st.navCommitTimer = setTimeout(function () {
st.navCommitTimer = 0;
if (!targetBtn || !targetBtn.isConnected) return;
st.suppressClickUntil = 0;
st.passUntil = performance.now() + 300;
st.passClick = true;
try { targetBtn.click(); } finally { st.passClick = false; }
}, dragCommitDelay);
} else {
st.suppressClickUntil = 0;
st.passUntil = performance.now() + 300;
st.passClick = true;
try { targetBtn.click(); } finally { st.passClick = false; }
}
}
}
}
function onPointerUp(ev) {
  var shouldCommit = true;
  if (ev && bar && bar.isConnected && st.gesture && st.gesture.moved) {
    var _br = bar.getBoundingClientRect();
    var _tolY = Math.max(42, Math.round((_br.height || 36) * 1.15));
    if (ev.clientY < _br.top - _tolY || ev.clientY > _br.bottom + _tolY) {
      shouldCommit = false;
      st.suppressClickUntil = performance.now() + 300;
    }
  }
  finishGesture(ev, shouldCommit);
}
function onPointerCancel(ev) { finishGesture(ev, false); }
function onWindowBlur() { finishGesture(null, false); }
function onBarClick(ev) {
if (st.passClick || (st.passUntil && performance.now() < st.passUntil)) return;
if (st.suppressClickUntil && performance.now() < st.suppressClickUntil) {
ev.preventDefault();
ev.stopPropagation();
if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
return;
}
if (st.lastPointerUpTs && (performance.now() - st.lastPointerUpTs) < 160) return;
var btn = ev.target && ev.target.closest && ev.target.closest("button, a");
if (!btn || !bar.contains(btn)) return;
if (measure()) {
var idx = st.items.indexOf(btn);
if (idx >= 0) {
rememberPos();
startGlideTo(idx);
}
}
}
bar.addEventListener("pointerdown", onPointerDown, captureDown);
window.addEventListener("pointermove", onPointerMove, { passive: true });
window.addEventListener("pointerup", onPointerUp, { passive: true });
window.addEventListener("pointercancel", onPointerCancel, { passive: true });
window.addEventListener("blur", onWindowBlur);
function onBarScroll() {
  st.cachedBr = null;
  if (!st.gesture && !st.gliding) hideLens();
}
bar.addEventListener("scroll", onBarScroll, { passive: true });
bar.addEventListener("click", onBarClick, true);
if (typeof window.ResizeObserver === "function") {
st.ro = new window.ResizeObserver(function () {
if (!bar.isConnected) {
destroyLens();
return;
}
st.cachedBr = null;
var prevBarW = st.m ? st.m.barW : 0;
var prevBarH = st.m ? st.m.barH : 0;
if (!measure()) return;
if (Math.abs(st.m.barW - prevBarW) < 0.25 && Math.abs(st.m.barH - prevBarH) < 0.25) return;
var curIdx = getActiveIndex(st.items);
if (typeof curIdx !== "number" || curIdx < 0 || curIdx >= st.m.cxs.length || !Number.isFinite(st.m.cxs[curIdx])) {
return;
}
st.targetIdx = curIdx;
st.targetX = st.m.cxs[curIdx];
st.targetW = st.m.ws[curIdx];
if (!st.gesture && !st.gliding) {
st.x = st.targetX;
st.w = st.targetW;
st.vx = 0;
} else if (prevBarW > 0) {
var rScale = st.m.barW / prevBarW;
st.x = lgClamp(st.x * rScale, st.m.cxs[0], st.m.cxs[st.m.cxs.length - 1]);
st.w = interpWidth(st.x);
}
if (st.lift > 0.012) syncClone(curIdx);
rememberPos();
paint();
});
try { st.ro.observe(bar); } catch (_e) {}
}
st.syncToDom = syncToDom;
st.destroyLens = destroyLens;
bar.__aibuyLg = st;
lgInstances.push(st);
syncToDom(true);
return st;
}
function ensureAllLiquidGlassTracks() {
var tb = document.querySelector(".directory-home-shell .directory-topbar");
if (tb) {
var tbRect = tb.getBoundingClientRect();
if (tbRect.height > 20) {
var nextTbBottom = Math.round(tbRect.bottom) + "px";
if (document.documentElement.style.getPropertyValue("--aibuy-tb-bottom") !== nextTbBottom) {
document.documentElement.style.setProperty("--aibuy-tb-bottom", nextTbBottom);
}
}
}
ensurePaofuMounted();
var isDesktop = window.matchMedia("(min-width: 701px)").matches;
dgBuildSvgFilters();
var topNav = document.querySelector(".directory-home-shell .directory-topbar .main-nav");
if (isDesktop) {
if (topNav) {
var navInst = createLiquidGlassTrack(topNav, { trackKey: "topbar-main-nav", overhang: 12, spreadPx: 22, zoom: 1.09 });
if (navInst && !navInst.gesture && !navInst.navCommitTimer) navInst.syncToDom(false);
}
} else if (topNav) {
if (topNav.getAttribute("data-aibuy-lg") === "1") {
topNav.removeAttribute("data-aibuy-lg");
}
topNav.style.translate = "";
if (topNav.__aibuyLg && typeof topNav.__aibuyLg.destroyLens === "function") {
topNav.__aibuyLg.destroyLens();
}
topNav.__aibuyLg = null;
var staleSel = topNav.querySelector(":scope > .aibuy-lg-select");
if (staleSel && staleSel.parentNode) staleSel.parentNode.removeChild(staleSel);
lgInstances = lgInstances.filter(function (inst) {
if (inst && inst.bar === topNav) {
if (typeof inst.destroyLens === "function") inst.destroyLens();
else if (inst.lensEl && inst.lensEl.parentNode) inst.lensEl.parentNode.removeChild(inst.lensEl);
return false;
}
return true;
});
recomputeLgDragging();
}
var specs = [
{ sel: !isDesktop ? ".mobile-navigation .mobile-navigation-primary" : null, key: "mobile-bottom-nav", overhang: 12, spreadPx: 24, zoom: 1.09, captureOwnPointer: true },
{ sel: isDesktop ? ".match-board:not(.is-rail-collapsed) .match-rail-scroll > .match-rail-section:first-child" : null, key: "match-dir-seg", overhang: 11, spreadPx: 16, zoom: 1.08 },
{ sel: isDesktop ? ".match-board:not(.is-rail-collapsed) .match-rail-scroll > .match-rail-section.match-sort-seg" : null, key: "match-sort-seg", overhang: 11, spreadPx: 16, zoom: 1.08 },
{ sel: ".aibuy-mob-seg", key: "mob-dir-seg", overhang: 10, spreadPx: 14, zoom: 1.07 },
{ sel: ".aibuy-mob-sort-seg", key: "mob-sort-seg", overhang: 10, spreadPx: 14, zoom: 1.07 },
{ sel: ".directory-tools-shell .directory-sorter", key: "tools-sorter", overhang: 11, spreadPx: 16, zoom: 1.08 },
{ sel: ".messages-channel-tabs, .messages-tabs", key: "messages-channel-tabs", overhang: 11, spreadPx: 16, zoom: 1.08 },
{ sel: ".aibuy-cmt-seg", key: "dm-read-seg", overhang: 10, spreadPx: 14, zoom: 1.07, checkLabel: true },
{ sel: ".aibuy-hub-minitabs", key: "hub-minitabs", overhang: 11, spreadPx: 14, zoom: 1.08 },
{ sel: ".aibuy-ws-filters", key: "ws-filters", overhang: 10, spreadPx: 14, zoom: 1.07 },
{ sel: ".user-profile-tabs", key: "user-profile-tabs", overhang: 11, spreadPx: 16, zoom: 1.08 },
{ sel: ".aibuy-smodal-scopes", key: "smodal-scopes", overhang: 9, spreadPx: 12, zoom: 1.07 },
{ sel: ".abc-seg", key: "", overhang: 10, spreadPx: 14, zoom: 1.07 },
{ sel: ".aibuy-tg-pk-tabs", key: "tg-pk-tabs", overhang: 10, spreadPx: 12, zoom: 1.07 },
{ sel: ".mc-check-filters, .ce-filter-bar, .filter-pills, .directory-tabs, .admin-tabs", key: "tool-check-filters", overhang: 10, spreadPx: 14, zoom: 1.07 },
{ sel: ".aibuy-dmodal-seg", key: "dmodal-seg", overhang: 12, spreadPx: 22, zoom: 1.09 },
{ sel: ".ab-pd-seg", key: "pd-seg", overhang: 12, spreadPx: 22, zoom: 1.09 },
{ sel: '[data-liquid-glass="segmented"]', key: "", overhang: 11, spreadPx: 16, zoom: 1.08 }
];
for (var s = 0; s < specs.length; s++) {
var sp = specs[s];
if (!sp.sel) continue;
var rawEls = document.querySelectorAll(sp.sel);
var els = [];
for (var ri = 0; ri < rawEls.length; ri++) {
var re = rawEls[ri];
if (re.getAttribute("data-lg-copy") === "1" || (re.closest && re.closest("#aibuy-lg-portal"))) continue;
els.push(re);
}
for (var i = 0; i < els.length; i++) {
var el = els[i];
if (!el.offsetWidth) continue;
if (sp.key === "smodal-scopes") {
var smBd = el.closest(".aibuy-smodal-backdrop");
if (!smBd || !smBd.classList.contains("is-open") || !smBd.classList.contains("is-drawer-open")) continue;
}
var tk = sp.key ? (els.length > 1 ? sp.key + "-" + i : sp.key) : (el.getAttribute("data-lg-key") || "");
var inst = createLiquidGlassTrack(el, {
trackKey: tk,
overhang: sp.overhang,
spreadPx: sp.spreadPx,
zoom: sp.zoom,
insideLabel: sp.checkLabel ? !!el.closest("label") : false,
captureOwnPointer: !!sp.captureOwnPointer
});
if (inst && !inst.gesture && !inst.gliding && !inst.raf && !inst.navCommitTimer) {
inst.syncToDom(sp.key === "smodal-scopes");
}
}
}
lgInstances = lgInstances.filter(function (inst) {
if (inst && inst.bar && inst.bar.isConnected) return true;
if (inst && typeof inst.destroyLens === "function") inst.destroyLens();
else if (inst && inst.lensEl && inst.lensEl.parentNode) inst.lensEl.parentNode.removeChild(inst.lensEl);
return false;
});
if (typeof scheduleSubTabPreloads === "function") scheduleSubTabPreloads();
}
  function ensureCanonicalStandaloneTracks() {
    dgBuildSvgFilters();
    var standaloneSpecs = [
      { sel: ".main-nav", key: "topbar-main-nav", overhang: 12, spreadPx: 22, zoom: 1.09 },
      { sel: "#ab-sh-nav-pill", key: "ab-sh-nav-pill", overhang: 12, spreadPx: 22, zoom: 1.09 },
      { sel: "#ab-sh-peer-seg", key: "ab-sh-peer-seg", overhang: 12, spreadPx: 22, zoom: 1.09 },
      { sel: '[data-liquid-glass="segmented"]', key: "", overhang: 12, spreadPx: 22, zoom: 1.09 }
    ];
    for (var s = 0; s < standaloneSpecs.length; s += 1) {
      var sp = standaloneSpecs[s];
      var els = document.querySelectorAll(sp.sel);
      for (var i = 0; i < els.length; i += 1) {
        var el = els[i];
        if (!el || !el.offsetWidth) continue;
        if (el.getAttribute("data-lg-copy") === "1" || (el.closest && el.closest("#aibuy-lg-portal"))) continue;
        var tk = el.getAttribute("data-lg-key") || sp.key || ("seg-" + s + "-" + i);
        var inst = createLiquidGlassTrack(el, {
          trackKey: tk,
          overhang: sp.overhang,
          spreadPx: sp.spreadPx,
          zoom: sp.zoom
        });
        if (inst && !inst.gesture && !inst.gliding && !inst.raf && !inst.navCommitTimer) {
          inst.syncToDom(false);
        }
      }
    }
    lgInstances = lgInstances.filter(function (inst) {
      if (inst && inst.bar && inst.bar.isConnected) return true;
      if (inst && typeof inst.destroyLens === "function") inst.destroyLens();
      else if (inst && inst.lensEl && inst.lensEl.parentNode) inst.lensEl.parentNode.removeChild(inst.lensEl);
      return false;
    });
  }
  window.AIBuyLiquidGlass = {
    version: "20270101r113",
    attach: function (el, opts) {
      if (!el) return null;
      dgBuildSvgFilters();
      var o = Object.assign({ overhang: 12, spreadPx: 22, zoom: 1.09 }, opts || {});
      var inst = createLiquidGlassTrack(el, o);
      if (inst && !inst.gesture && !inst.gliding && !inst.raf && !inst.navCommitTimer) {
        inst.syncToDom(false);
      }
      return inst;
    },
    scan: ensureCanonicalStandaloneTracks,
    buildFilters: dgBuildSvgFilters
  };
  var lgScanTimer = 0;
  function scheduleCanonicalScan() {
    clearTimeout(lgScanTimer);
    lgScanTimer = setTimeout(ensureCanonicalStandaloneTracks, 40);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      ensureCanonicalStandaloneTracks();
      try {
        new MutationObserver(function(){if(window.__aibuyThemeAnimating)return;if(window.__aibuyAdmScrollBusyUntil&&performance.now()<window.__aibuyAdmScrollBusyUntil)return;scheduleCanonicalScan()}).observe(document.body, { childList: true, subtree: true });
      } catch (_e) {}
    });
  } else {
    ensureCanonicalStandaloneTracks();
    try {
      new MutationObserver(function(){if(window.__aibuyThemeAnimating)return;if(window.__aibuyAdmScrollBusyUntil&&performance.now()<window.__aibuyAdmScrollBusyUntil)return;scheduleCanonicalScan()}).observe(document.body, { childList: true, subtree: true });
    } catch (_e) {}
  }
  window.addEventListener("resize", function () {
    for (var i = 0; i < lgInstances.length; i += 1) {
      var inst = lgInstances[i];
      if (!inst || !inst.bar || !inst.bar.isConnected) continue;
      inst.cachedBr = null;
      if (!inst.gesture && !inst.gliding && typeof inst.syncToDom === "function") inst.syncToDom(true);
    }
    scheduleCanonicalScan();
  }, { passive: true });

  /* R113: Canonical 2D Elastic Liquid-Glass Capsules & Buttons */
  (function initLiquidGlassButtons() {
if (window.__AIBUY_LG_BUTTONS__) return;
window.__AIBUY_LG_BUTTONS__ = true;
var FLOATING_SEL =
".ab-pd-back-capsule, .ab-pd-engage-capsule, " +
".directory-topbar > .brand, " +
".directory-topbar > .aibuy-topbar-search-wrap .aibuy-topbar-search-pill, " +
".directory-topbar .aibuy-search-trigger-reset, " +
".account-email-dropdown, " +
".directory-topbar > .top-actions, " +
".mobile-navigation .mobile-navigation-toggle, " +
".aibuy-mobile-fab, " +
".aibuy-rail-compose, " +
".shop-submit-trigger, " +
".abc-sheet .abc-quick-row > button, " +
".match-board .match-rail .match-publish, " +
".risk-board .risk-rail .risk-publish, " +
".directory-tools-shell .directory-submit-link, " +
".abc-sheet:not(.is-inline) .abc-head > h2, " +
".abc-sheet:not(.is-inline) .abc-head > h3, " +
".abc-sheet:not(.is-inline) .abc-head > .abc-close, " +
".abc-sheet:not(.is-inline) .abc-head .abc-draft, " +
".abc-sheet:not(.is-inline) .abc-head .abc-tool-mine-link, " +
".abc-sheet:not(.is-inline) .abc-foot > .abc-tools, " +
".abc-sheet:not(.is-inline) .abc-foot > .abc-foot-end, " +
".account-page .account-nav button, " +
".account-page .aibuy-hub-btn, " +
".account-page .aibuy-hub-guid-btn, " +
".account-page .aibuy-hub-mini-btn, " +
".account-page .aibuy-hub-card-more, " +
".account-page .aibuy-ws-badge, " +
".account-page .aibuy-ws-kpi, " +
".account-page .profile-save-button, " +
".account-page .button, " +
".account-page .am-btn, " +
".account-page .account-phone-panel button, " +
".account-page .account-detail-panel button:not(.aibuy-ws-filter-btn):not(.account-security-refresh):not(.aibuy-hub-minitabs button), " +
".post-more-menu, " +
".aibuy-profile-more-menu, " +
".dm-menu";
var BTN_SEL =
FLOATING_SEL + ", " +
".match-board .match-rail .match-publish, " +
".risk-board .risk-rail .risk-publish, " +
".match-board .match-blocked-toggle, " +
".match-comment-dock .match-comment-reply, " +
".match-comment-dock .match-comment-login, " +
".price-offer-row .price-offer-action > a.aibuy-offer-go-btn, " +
".aibuy-smodal-block-btn, " +
".aibuy-smodal-close, " +
".direct-messages .dm-refresh, " +
".direct-messages .dm-back, " +
".direct-messages .aibuy-tg-search-toggle, " +
".direct-messages .dm-composer-row > button[type='submit'], " +
".aibuy-hub-btn, " +
".aibuy-prof-share, " +
".user-profile-follow, " +
".user-profile-back, " +
".aibuy-about-copy-btn, " +
".abc-sheet .abc-pills > button, " +
"main.company-about .company-button";
var BTN_SPRINGS = {
dragPos:      lgSpringFrom(0.11, 0.90),
returnPos:    lgSpringFrom(0.36, 0.62),
pressScale:   lgSpringFrom(0.16, 0.80),
releaseScale: lgSpringFrom(0.30, 0.58)
};
var btnMap = new WeakMap();
var activeBtns = [];
var btnRaf = 0;
var btnLastT = 0;
var activePress = null;
var lastDragSuppressUntil = 0;
function getBtnState(el) {
var s = btnMap.get(el);
if (!s) {
s = {
el: el,
x: 0, vx: 0, tx: 0,
y: 0, vy: 0, ty: 0,
sx: 1, vsx: 0, tsx: 1,
sy: 1, vsy: 0, tsy: 1,
dragging: false,
pressed: false,
coupled: null,
appliedTr: "",
appliedSc: ""
};
btnMap.set(el, s);
}
return s;
}
function ensureQueued(s) {
if (activeBtns.indexOf(s) === -1) activeBtns.push(s);
if (!btnRaf) {
btnLastT = 0;
btnRaf = requestAnimationFrame(stepBtns);
}
}
function resetBtnImmediate(el) {
if (el && !btnMap.has(el) && el.closest) {
var hostCapsule = el.closest(".directory-topbar > .top-actions, .directory-topbar > .brand, .ab-pd-engage-capsule, .ab-pd-back-capsule");
if (hostCapsule && btnMap.has(hostCapsule)) el = hostCapsule;
}
var s = btnMap.get(el);
if (s) {
s.x = s.vx = s.tx = 0;
s.y = s.vy = s.ty = 0;
s.sx = s.tsx = 1; s.vsx = 0;
s.sy = s.tsy = 1; s.vsy = 0;
s.dragging = false;
s.pressed = false;
if (s.coupled && s.coupled.length) {
propagateCoupledNeighbors(s.coupled, 0, 0);
s.coupled = null;
}
s.appliedTr = "";
s.appliedSc = "";
}
if (el) {
el.style.translate = "";
el.style.scale = "";
el.removeAttribute("data-lg-btn-active");
el.removeAttribute("data-lg-btn-pressed");
el.removeAttribute("data-lg-btn-dragging");
}
}
window.__aibuyResetLiquidBtn = resetBtnImmediate;
function collectTopbarNeighbors(el) {
var out = [];
var topbar = el && el.closest ? el.closest(".directory-topbar") : null;
if (!topbar) return out;
var brand = topbar.querySelector(":scope > .brand");
var nav = topbar.querySelector(":scope > .main-nav");
var search = topbar.querySelector(":scope > .aibuy-topbar-search-wrap .aibuy-topbar-search-pill");
var actions = topbar.querySelector(":scope > .top-actions");
var reset = topbar.querySelector(".aibuy-search-trigger-reset.is-show");
var isBrand = el === brand;
var isActions = el === actions;
if (isBrand) {
if (nav) out.push({ el: nav, side: 1, pushK: 0.22, pullK: 0.12, yK: 0.18 });
if (search) out.push({ el: search, side: 1, pushK: 0.14, pullK: 0.08, yK: 0.12 });
if (actions) out.push({ el: actions, side: 1, pushK: 0.10, pullK: 0.06, yK: 0.10 });
return out;
}
if (isActions) {
if (search) out.push({ el: search, side: -1, pushK: 0.24, pullK: 0.14, yK: 0.18 });
if (nav) out.push({ el: nav, side: -1, pushK: 0.18, pullK: 0.10, yK: 0.14 });
if (brand) out.push({ el: brand, side: -1, pushK: 0.10, pullK: 0.06, yK: 0.10 });
return out;
}
if (nav) out.push({ el: nav, side: -1, pushK: 0.30, pullK: 0.16, yK: 0.24 });
if (actions) out.push({ el: actions, side: 1, pushK: 0.22, pullK: 0.12, yK: 0.18 });
if (brand) out.push({ el: brand, side: -1, pushK: 0.14, pullK: 0.08, yK: 0.14 });
if (reset && reset !== el) out.push({ el: reset, side: 1, pushK: 0.38, pullK: 0.20, yK: 0.28 });
return out;
}
function collectFloatingNeighbors(el) {
var out = [];
if (!el || !el.closest) return out;
if (el.matches && el.matches(".directory-topbar > .brand, .directory-topbar > .top-actions, .directory-topbar > .aibuy-topbar-search-wrap .aibuy-topbar-search-pill")) {
return collectTopbarNeighbors(el);
}
var er = el.getBoundingClientRect();
var ecx = er.left + er.width / 2;
var pdFloat = el.closest(".ab-pd-top-float");
if (pdFloat) {
var pdSibs = pdFloat.querySelectorAll(":scope .ab-pd-back-capsule, :scope .ab-pd-crumbs, :scope .ab-pd-engage-capsule");
for (var pi = 0; pi < pdSibs.length; pi++) {
var ps = pdSibs[pi];
if (!ps || ps === el || ps.contains(el) || el.contains(ps)) continue;
var psr = ps.getBoundingClientRect();
if (!psr.width || !psr.height) continue;
var pSide = (psr.left + psr.width / 2) >= ecx ? 1 : -1;
out.push({ el: ps, side: pSide, pushK: 0.18, pullK: 0.10, yK: 0.14 });
}
return out;
}
var bar = el.closest(".abc-head, .abc-foot, .aibuy-sheet-header");
if (!bar) return out;
var siblings = bar.querySelectorAll(
":scope > h2, :scope > h3, :scope > .abc-close, :scope .abc-draft, :scope .abc-tool-mine-link, " +
":scope > .abc-tools, :scope > .abc-foot-end, " +
":scope > .aibuy-sheet-close, :scope > .aibuy-sheet-header-slot > .aibuy-sheet-back"
);
for (var i = 0; i < siblings.length; i++) {
var sib = siblings[i];
if (!sib || sib === el || sib.contains(el) || el.contains(sib)) continue;
if (sib.dataset && sib.dataset.aibuyRolling === "1") continue;
var sr = sib.getBoundingClientRect();
if (!sr.width || !sr.height) continue;
var side = (sr.left + sr.width / 2) >= ecx ? 1 : -1;
out.push({ el: sib, side: side, pushK: 0.16, pullK: 0.09, yK: 0.12 });
}
return out;
}
function stepBtns(now) {
btnRaf = 0;
var dt = btnLastT ? Math.min(0.020, Math.max(0.004, (now - btnLastT) / 1000)) : 0.016;
btnLastT = now;
var alive = false;
var next = [];
for (var i = 0; i < activeBtns.length; i++) {
var s = activeBtns[i];
var el = s.el;
if (!el || !el.isConnected) continue;
if (
(typeof searchModal !== "undefined" && searchModal && searchModal.open && el.classList && el.classList.contains("aibuy-topbar-search-pill")) ||
(el.dataset && el.dataset.aibuyRolling === "1")
) {
resetBtnImmediate(el);
continue;
}
var posSp = s.dragging ? BTN_SPRINGS.dragPos : BTN_SPRINGS.returnPos;
var scSp = s.pressed ? BTN_SPRINGS.pressScale : BTN_SPRINGS.releaseScale;
var nx = lgStepSpring(s.x, s.vx, s.tx, posSp, dt);
s.x = nx[0]; s.vx = nx[1];
var ny = lgStepSpring(s.y, s.vy, s.ty, posSp, dt);
s.y = ny[0]; s.vy = ny[1];
var nsx = lgStepSpring(s.sx, s.vsx, s.tsx, scSp, dt);
s.sx = nsx[0]; s.vsx = nsx[1];
var nsy = lgStepSpring(s.sy, s.vsy, s.tsy, scSp, dt);
s.sy = nsy[0]; s.vsy = nsy[1];
if (s.coupled && s.coupled.length) {
propagateCoupledNeighbors(s.coupled, s.x, s.y);
}
var settled =
!s.pressed && !s.dragging &&
Math.abs(s.x) < 0.03 && Math.abs(s.vx) < 0.35 &&
Math.abs(s.y) < 0.03 && Math.abs(s.vy) < 0.35 &&
Math.abs(1 - s.sx) < 0.0015 && Math.abs(s.vsx) < 0.015 &&
Math.abs(1 - s.sy) < 0.0015 && Math.abs(s.vsy) < 0.015;
if (settled) {
if (s.coupled && s.coupled.length) {
propagateCoupledNeighbors(s.coupled, 0, 0);
s.coupled = null;
}
s.x = s.vx = s.tx = 0;
s.y = s.vy = s.ty = 0;
s.sx = s.tsx = 1; s.vsx = 0;
s.sy = s.tsy = 1; s.vsy = 0;
if (s.appliedTr) { el.style.translate = ""; s.appliedTr = ""; }
if (s.appliedSc) { el.style.scale = ""; s.appliedSc = ""; }
el.removeAttribute("data-lg-btn-active");
el.removeAttribute("data-lg-btn-pressed");
el.removeAttribute("data-lg-btn-dragging");
continue;
}
var tr = (Math.abs(s.x) < 0.02 && Math.abs(s.y) < 0.02)
? ""
: (s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px");
var sc = (Math.abs(1 - s.sx) < 0.0008 && Math.abs(1 - s.sy) < 0.0008)
? ""
: (s.sx.toFixed(4) + " " + s.sy.toFixed(4));
if (tr !== s.appliedTr) {
el.style.translate = tr;
s.appliedTr = tr;
}
if (sc !== s.appliedSc) {
el.style.scale = sc;
s.appliedSc = sc;
}
alive = true;
next.push(s);
}
activeBtns = next;
if (alive) btnRaf = requestAnimationFrame(stepBtns);
}
document.addEventListener("pointerdown", function (ev) {
if (!ev.isPrimary || ev.button !== 0 || lgReducedMotion.matches) return;
if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
lastDragSuppressUntil = 0;
window.__aibuyLgSuppressClickUntil = 0;
var t = ev.target;
if (!t || !t.closest) return;
if (t.closest('[data-aibuy-lg="1"]')) return;
var el = t.closest(BTN_SEL);
if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
if (el.dataset && el.dataset.aibuyRolling === "1") return;
var isSearchPill = el.classList && el.classList.contains("aibuy-topbar-search-pill");
var isTopbarBrand = el.matches && el.matches(".directory-topbar > .brand");
var isDetailCapsule = !!(el.matches && el.matches(".ab-pd-back-capsule, .ab-pd-engage-capsule"));
var isFloating = isSearchPill || isDetailCapsule || (el.matches && el.matches(FLOATING_SEL));
var inSheet = isFloating && !!el.closest(".abc-sheet, .aibuy-sheet, .share-dialog, .aibuy-cmodal");
var rect = el.getBoundingClientRect();
if (!rect.width || !rect.height) return;
var s = getBtnState(el);
s.pressed = true;
s.dragging = false;
s.tx = 0;
s.ty = 0;
s.tsx = isFloating ? 0.978 : 0.980;
s.tsy = isFloating ? 0.978 : 0.980;
s.coupled = isFloating ? collectFloatingNeighbors(el) : null;
if (inSheet && (el.tagName === "H2" || el.tagName === "H3")) { el.style.userSelect = "none"; el.style.webkitUserSelect = "none"; }
el.setAttribute("data-lg-btn-active", "1");
el.setAttribute("data-lg-btn-pressed", "1");
var pressRec = {
el: el,
s: s,
id: ev.pointerId,
startX: ev.clientX,
startY: ev.clientY,
isSearchPill: isSearchPill,
isTopbarBrand: isTopbarBrand,
isDetailCapsule: isDetailCapsule,
isFloating: isFloating,
inSheet: inSheet,
slop: isFloating ? 5 : 8,
maxX: isDetailCapsule ? 9.5 : (isFloating ? (inSheet ? 4.0 : 5.0) : 2.2),
maxY: isDetailCapsule ? 7.8 : (isFloating ? (inSheet ? 3.2 : 3.8) : 1.8),
denomX: isDetailCapsule ? 80 : (isFloating ? (inSheet ? 95 : 98) : 120),
denomY: isDetailCapsule ? 74 : (isFloating ? (inSheet ? 88 : 92) : 110),
dragged: false,
held: false,
holdTimer: 0
};
if (isFloating && !isTopbarBrand) {
pressRec.holdTimer = setTimeout(function () {
if (activePress !== pressRec || !el.isConnected) return;
pressRec.held = true;
if (!pressRec.dragged) {
var liftSc = isDetailCapsule ? 1.042 : (inSheet ? 1.022 : 1.026);
s.tsx = liftSc;
s.tsy = liftSc;
el.setAttribute("data-lg-btn-dragging", "1");
ensureQueued(s);
}
}, 145);
}
activePress = pressRec;
ensureQueued(s);
}, { passive: true });
window.addEventListener("pointermove", function (ev) {
if (!activePress || ev.pointerId !== activePress.id) return;
var p = activePress;
var s = p.s;
var el = p.el;
if (!el.isConnected) {
if (p.holdTimer) clearTimeout(p.holdTimer);
activePress = null;
return;
}
var dx = ev.clientX - p.startX;
var dy = ev.clientY - p.startY;
var dist = Math.hypot(dx, dy);
if (!p.dragged && dist > p.slop) {
if (p.holdTimer) { clearTimeout(p.holdTimer); p.holdTimer = 0; }
p.dragged = true;
s.dragging = true;
el.setAttribute("data-lg-btn-dragging", "1");
try { if (el.setPointerCapture) el.setPointerCapture(ev.pointerId); } catch (_e) {}
}
if (p.dragged && dist > 0.001) {
var effDist = Math.max(0, dist - p.slop);
var effDx = (dx / dist) * effDist;
var effDy = (dy / dist) * effDist;
var nx = Math.tanh(effDx / p.denomX);
var ny = Math.tanh(effDy / p.denomY);
s.tx = p.maxX * nx;
s.ty = p.maxY * ny;
var stretchK = p.isDetailCapsule ? 0.038 : (p.isFloating ? (p.inSheet ? 0.024 : 0.028) : 0.012);
var baseSc = p.isDetailCapsule ? 1.042 : (p.isFloating ? (p.inSheet ? 1.022 : 1.026) : 0.988);
var diff = (Math.abs(nx) - Math.abs(ny)) * stretchK;
s.tsx = baseSc + diff;
s.tsy = baseSc - diff;
ensureQueued(s);
}
}, { passive: true });
function endPress(ev) {
if (!activePress) return;
if (ev && ev.pointerId != null && ev.pointerId !== activePress.id) return;
var p = activePress;
if (p.holdTimer) { clearTimeout(p.holdTimer); p.holdTimer = 0; }
activePress = null;
var el = p.el;
var s = p.s;
s.pressed = false;
s.dragging = false;
s.tx = 0;
s.ty = 0;
s.tsx = 1;
s.tsy = 1;
if (el && el.isConnected) {
el.removeAttribute("data-lg-btn-pressed");
el.removeAttribute("data-lg-btn-dragging");
try {
if (ev && ev.pointerId != null && el.hasPointerCapture && el.hasPointerCapture(ev.pointerId)) {
el.releasePointerCapture(ev.pointerId);
}
} catch (_e) {}
if (p.dragged) {
var until = performance.now() + 320;
el.__lgSuppressClickUntil = until;
lastDragSuppressUntil = until;
window.__aibuyLgSuppressClickUntil = until;
}
}
ensureQueued(s);
}
window.addEventListener("pointerup", endPress, { passive: true });
window.addEventListener("pointercancel", endPress, { passive: true });
window.addEventListener("blur", function () { endPress(null); });
document.addEventListener("dragstart", function (ev) {
if (activePress && activePress.el && ev.target && (ev.target === activePress.el || activePress.el.contains(ev.target))) {
ev.preventDefault();
}
}, true);
window.addEventListener("click", function (ev) {
var now = performance.now();
if (now < lastDragSuppressUntil) {
lastDragSuppressUntil = 0;
ev.preventDefault();
ev.stopPropagation();
if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
return;
}
var t = ev.target;
var el = t && t.closest ? t.closest(BTN_SEL) : null;
if (el && el.__lgSuppressClickUntil && now < el.__lgSuppressClickUntil) {
el.__lgSuppressClickUntil = 0;
ev.preventDefault();
ev.stopPropagation();
if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
}
}, true);
})();
})();
