(() => {
"use strict";
const $ = s => document.querySelector(s), ALL = "الكل", LBL = "زيارة الموقع";
const svg = s => "data:image/svg+xml;utf8," + encodeURIComponent(s);
const GLOBE = svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#2563ff' stroke-width='1.5'><circle cx='12' cy='12' r='9'/><path d='M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'/></svg>");
const USER = svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect width='24' height='24' fill='#0a0a0a'/><g fill='#2563ff'><circle cx='12' cy='9' r='4'/><path d='M4 22c0-5 4-7 8-7s8 2 8 7z'/></g></svg>");
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const btn = (x, c, f) => { const b = el("button", "btn " + (c || ""), x); b.type = "button"; if (f) b.onclick = f; return b; };
const S = { apps: [], prompts: [] }, ui = { tab: "apps", q: "", cat: ALL };
let loadErr = false;
const cats = k => { const s = new Set(); S[k].forEach(i => i.category && s.add(i.category)); return [...s]; };

let tt;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); }
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return new Promise((ok, no) => {
    const ta = el("textarea"); ta.value = text; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;width:1px;min-height:0";
    document.body.append(ta); ta.select(); ta.setSelectionRange(0, text.length);
    try { document.execCommand("copy") ? ok() : no(); } catch (e) { no(e); }
    ta.remove();
  });
}
const host = a => { try { return new URL(a.links[0].url).hostname; } catch (e) { return ""; } };
// Icon: own uploaded image, else the site's real logo from its link, else a neutral globe (never a letter)
function icon(a, name) {
  const i = new Image(), h = host(a); let n = 0;
  i.className = "ico"; i.width = i.height = 72; i.alt = name || ""; i.decoding = "async"; i.loading = "lazy";
  i.onerror = () => { if (!n++ && h && !a.image) i.src = "https://icons.duckduckgo.com/ip3/" + h + ".ico"; else { i.onerror = null; i.src = GLOBE; } };
  i.src = a.image || (h ? "https://www.google.com/s2/favicons?domain=" + h + "&sz=128" : GLOBE);
  return i;
}
function appCard(a) {
  const c = el("article", "card"), t = el("div", "top"), m = el("div", "meta");
  if (a.category) m.append(el("span", "cat", a.category));
  m.append(el("h2", "", a.name)); if (a.description) m.append(el("p", "desc", a.description));
  t.append(icon(a, a.name), m);
  const acts = el("div", "acts");
  a.links.filter(l => /^https?:\/\//i.test(l.url)).forEach((l, i) => {
    const x = el("a", "btn" + (i ? " ghost" : ""), l.label || LBL);
    x.href = l.url; x.target = "_blank"; x.rel = "noopener noreferrer"; acts.append(x);
  });
  c.append(t, acts); return c;
}
function promptCard(p) {
  const c = el("article", "card"), t = el("div", "top"), m = el("div", "meta");
  if (p.image) t.append(icon(p, p.title));
  if (p.category) m.append(el("span", "cat", p.category));
  m.append(el("h2", "", p.title)); t.append(m);
  const pt = el("div", "ptext", p.prompt), acts = el("div", "acts");
  const cp = btn("نسخ البرومبت", "", () => copyText(p.prompt).then(() => {
    toast("تم نسخ البرومبت"); cp.textContent = "تم النسخ"; setTimeout(() => cp.textContent = "نسخ البرومبت", 1800);
  }, () => toast("تعذر النسخ، حدّد النص يدوياً")));
  const mo = btn("عرض كامل", "ghost", () => { mo.textContent = pt.classList.toggle("open") ? "عرض أقل" : "عرض كامل"; });
  acts.append(cp, mo); c.append(t, pt, acts); return c;
}
function renderChips() {
  const box = $("#chips"), list = [ALL, ...cats(ui.tab)];
  if (!list.includes(ui.cat)) ui.cat = ALL;
  box.textContent = ""; box.hidden = list.length < 3;
  list.forEach(n => { const b = el("button", "chip", n); b.type = "button"; b.setAttribute("aria-pressed", n === ui.cat); b.onclick = () => { ui.cat = n; renderChips(); render(); }; box.append(b); });
}
function render() {
  const q = ui.q.toLowerCase().trim(), isA = ui.tab === "apps";
  const list = S[ui.tab].filter(i => (ui.cat === ALL || i.category === ui.cat) && (!q || [i.name, i.title, i.description, i.category, i.prompt].join(" ").toLowerCase().includes(q)));
  const f = document.createDocumentFragment(); list.forEach(i => f.append(isA ? appCard(i) : promptCard(i)));
  const g = $("#grid"); g.textContent = ""; g.append(f);
  const e = $("#empty"); e.hidden = list.length > 0;
  e.textContent = loadErr ? "تعذر تحميل المحتوى. افتح الموقع عبر GitHub Pages أو خادم محلي." : S[ui.tab].length ? "لا توجد نتائج. جرّب كلمة أخرى." : "لا يوجد محتوى بعد.";
}
function renderAll() {
  $("#search").placeholder = ui.tab === "apps" ? "ابحث في التطبيقات والمواقع" : "ابحث في البرومبتات";
  ["apps", "prompts"].forEach(k => $("#tab-" + k).setAttribute("aria-selected", k === ui.tab));
  renderChips(); render();
}

$("#year").textContent = new Date().getFullYear();
$("#avatar").onerror = function () { this.onerror = null; this.src = USER; };
document.querySelectorAll(".tabs button[data-tab]").forEach(b => b.onclick = () => { ui.tab = b.dataset.tab; ui.cat = ALL; ui.q = ""; $("#search").value = ""; renderAll(); });
let timer; $("#search").addEventListener("input", e => { clearTimeout(timer); timer = setTimeout(() => { ui.q = e.target.value; render(); }, 120); });

// The admin button only appears when the local admin server (Termux) is running; on GitHub Pages it stays hidden.
fetch("api/ping", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
  if (j && j.admin) { const b = $("#adminBtn"); b.hidden = false; b.onclick = () => { location.href = "/admin/"; }; }
}).catch(() => {});

(async () => {
  try {
    const [a, p] = await Promise.all([fetch("apps.json", { cache: "no-cache" }).then(r => r.json()), fetch("prompts.json", { cache: "no-cache" }).then(r => r.json())]);
    S.apps = (Array.isArray(a) ? a : []).map(x => Object.assign({ links: [], image: "", category: "" }, x));
    S.prompts = (Array.isArray(p) ? p : []).map(x => Object.assign({ image: "", category: "" }, x));
  } catch (e) { loadErr = true; }
  renderAll();
})();
})();
