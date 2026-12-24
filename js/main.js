/* القاضي — main.js */
(() => {
  // ---- Settings: edit here ----
  const CONFIG = {
    whatsapp: "201004550656",            // international format, no + or leading 0
    social: { facebook: "", instagram: "" } // leave empty to hide; add the full URL later
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wa = t => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;

  // social links (hidden until a URL is set)
  let anySocial = false;
  $$("[data-social]").forEach(a => { const u = CONFIG.social[a.dataset.social]; if (u) { a.href = u; a.hidden = false; anySocial = true; } });
  const wrap = $("[data-social-wrap]"); if (wrap) wrap.hidden = !anySocial;

  // header: shadow on scroll + mobile menu
  const header = $(".site-header"), burger = $(".burger");
  addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 8), { passive: true });
  burger.addEventListener("click", () => { const o = header.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
  $$(".nav a").forEach(a => a.addEventListener("click", () => header.classList.remove("open")));

  // reveal on scroll
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
    $$(".reveal").forEach(n => io.observe(n));
  } else $$(".reveal").forEach(n => n.classList.add("in"));

  // projects: filter tabs + load more
  const grid = $("#grid");
  if (grid) {
    const tiles = $$(".tile", grid), pills = $$(".pill[data-filter]"), more = $("#more");
    const PAGE = 6; let filter = new URLSearchParams(location.search).get("type") || "all", shown = PAGE;
    if (!pills.some(p => p.dataset.filter === filter)) filter = "all";
    pills.forEach(p => { const k = p.dataset.filter; $("small", p).textContent = k === "all" ? tiles.length : tiles.filter(t => t.dataset.type === k).length; });
    const render = () => {
      const list = tiles.filter(t => filter === "all" || t.dataset.type === filter);
      tiles.forEach(t => (t.hidden = true));
      list.slice(0, shown).forEach(t => (t.hidden = false));
      more.hidden = list.length <= shown;
      pills.forEach(p => { const on = p.dataset.filter === filter; p.classList.toggle("on", on); p.setAttribute("aria-selected", on); });
    };
    pills.forEach(p => p.addEventListener("click", () => { filter = p.dataset.filter; shown = PAGE; render(); }));
    more.addEventListener("click", () => { shown += PAGE; render(); });
    render();
  }

  // lightbox
  const lb = $("#lb"); if (!lb) return;
  let items = [], idx = 0, opener = null;
  const media = $(".lb-media", lb);
  const show = () => {
    const t = items[idx];
    media.replaceChildren(t.querySelector("img, .ph").cloneNode(true));
    $(".lb-title", lb).textContent = t.dataset.title;
    $(".lb-meta", lb).textContent = `${$(".chip", t).textContent} · ${t.dataset.loc}`;
    $(".lb-wa", lb).href = wa(`مرحبًا، أريد الاستفسار عن مشروع مشابه (${$(".chip", t).textContent})`);
  };
  const open = t => { opener = t; items = $$(".tile", t.parentElement).filter(x => !x.hidden); idx = items.indexOf(t); show(); lb.hidden = false; document.body.style.overflow = "hidden"; $(".lb-x", lb).focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; if (opener) opener.focus(); };
  const step = d => { idx = (idx + d + items.length) % items.length; show(); };
  $$(".tile").forEach(t => t.addEventListener("click", () => open(t)));
  $(".lb-x", lb).addEventListener("click", close);
  $(".lb-prev", lb).addEventListener("click", () => step(-1));
  $(".lb-next", lb).addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => { if (lb.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") step(1); if (e.key === "ArrowRight") step(-1); });
})();
