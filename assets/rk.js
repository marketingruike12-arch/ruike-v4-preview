/* =========================================================================
   RUIKE v4 — shared shell: header + mega menu, search overlay, cart drawer,
   mobile nav, footer, reveal-on-scroll, cursor chip, designer-tag toggle.
   Clean-room vanilla JS. Requires assets/catalog.js loaded first.
   ========================================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const CAT = window.RK_CATALOG || [];
  const COL = window.RK_COLLECTIONS || { totals: {} };
  const DET = window.RK_DETAILS || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const money = (n) => "$" + Number(n).toFixed(2);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = (id) => CAT.find((p) => p.id === id);
  const page = document.body.dataset.page || "";

  /* D3 — Review mode gating (?review=1 or localStorage/sessionStorage rk4_review=1) */
  function detectReview() {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get("review") === "1" || (q.has("review") && q.get("review") !== "0")) {
        sessionStorage.setItem("rk4_review", "1");
        return true;
      }
      if (q.get("review") === "0") {
        sessionStorage.removeItem("rk4_review");
        localStorage.removeItem("rk4_review");
        return false;
      }
      return sessionStorage.getItem("rk4_review") === "1" || localStorage.getItem("rk4_review") === "1";
    } catch { return false; }
  }
  const isReview = detectReview();
  if (isReview) document.documentElement.dataset.review = "1";

  /* D6 — Focus trap utility */
  function trap(container) {
    const prev = document.activeElement;
    const sel = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
    const onKey = (e) => {
      if (e.key !== "Tab") return;
      const items = Array.from(container.querySelectorAll(sel)).filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    container.addEventListener("keydown", onKey);
    return () => {
      container.removeEventListener("keydown", onKey);
      if (prev && typeof prev.focus === "function") prev.focus();
    };
  }

  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 8h16M4 16h16"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  };
  const cur = (p) => (page === p ? ' aria-current="page"' : "");
  const T = COL.totals || {};

  /* ---------------- Header + mega ---------------- */
  function headerHTML() {
    const s = COL.series || { folding: [], multi: [], fixed: [] };
    const li = (href, label, n, all) => `<li><a href="${href}"${all ? ' class="is-all"' : ""}>${label}${n != null ? `<span>${n}</span>` : ""}</a></li>`;
    const isDarkHero = document.body.dataset.hero === "dark";
    return `
<header class="hdr${isDarkHero ? " is-over" : ""}" id="hdr" data-prestige="Header + Mega menu (menu: ruike-main-navigation)">
  <div class="wrap hdr__in">
    <nav class="hdr__nav" aria-label="Primary">
      <button class="hdr__link" data-mega="knives" aria-expanded="false">Knives</button>
      <button class="hdr__link" data-mega="activity" aria-expanded="false">By Activity</button>
      <a class="hdr__link" href="shop.html"${cur("shop")}>Shop</a>
      <a class="hdr__link" href="campaigns.html"${cur("campaigns")}>Campaigns</a>
    </nav>
    <button class="hdr__icon hdr__burger" data-open="menu" aria-label="Menu">${I.menu}</button>
    <a class="hdr__logo" href="index.html" aria-label="RUIKE home">RUIKE</a>
    <div class="hdr__tools">
      <a class="hdr__link" href="partnerships.html"${cur("partners")}>Partners</a>
      <a class="hdr__link" href="about.html"${cur("about")}>About</a>
      <button class="hdr__icon" data-open="search" aria-label="Search">${I.search}</button>
      <a class="hdr__icon" href="support.html" aria-label="Support &amp; account">${I.user}</a>
      <button class="hdr__icon" data-open="cart" aria-label="Bag">${I.bag}<span class="hdr__count" id="cartCount">0</span></button>
    </div>
  </div>

  <div class="mega" id="mega-knives" role="region" aria-label="Knives">
    <div class="wrap mega__in">
      <div class="mega__col"><h4>Folding</h4><ul>
        ${li("shop.html?c=folding", "All folding knives", T.folding, 1)}
        ${s.folding.map(([k, n, c]) => li(`shop.html?c=folding&series=${k}`, n, c)).join("")}
      </ul></div>
      <div class="mega__col"><h4>Multi-functional</h4><ul>
        ${li("shop.html?c=multi", "All multi-functional", T.multi, 1)}
        ${s.multi.map(([k, n, c]) => li(`shop.html?c=multi&series=${k}`, n, c)).join("")}
      </ul></div>
      <div class="mega__col"><h4>Fixed blade</h4><ul>
        ${li("shop.html?c=fixed", "All fixed blades", T.fixed, 1)}
        ${s.fixed.map(([k, n, c]) => li(`shop.html?c=fixed&series=${k}`, n, c)).join("")}
      </ul>
      <h4 style="margin-top:30px">Shop by lock</h4><ul>
        ${(COL.locks || []).slice(0, 4).map(([n, c]) => li(`shop.html?lock=${encodeURIComponent(n)}`, n, c)).join("")}
      </ul></div>
      <div class="mega__col"><h4>Shop by steel</h4><ul>
        ${(COL.steels || []).slice(0, 4).concat([["CPM-S35VN", 1]]).map(([n, c]) => li(`shop.html?steel=${encodeURIComponent(n)}`, n, c)).join("")}
      </ul>
      <h4 style="margin-top:30px">Handle</h4><ul>
        ${li("search.html?q=Titanium", "Titanium", 7)}${li("search.html?q=G10", "G10", 52)}
      </ul></div>
      <a class="mega__feature" href="shop.html?c=folding&series=M">
        <div class="ph ph--macro rk-sweep"><span class="ph__tag"><b>NAV-1</b>菜单推荐位 · 16:10 · M 系列钛柄折刀静物</span></div>
        <p><span>M Series — titanium, premium steel</span><span class="arr">→</span></p>
      </a>
    </div>
  </div>

  <div class="mega" id="mega-activity" role="region" aria-label="By activity">
    <div class="wrap mega__in mega__in--4">
      ${[["edc", "Everyday Carry", T.edc + " knives", "NAV-2", "城市随身 · 口袋/桌面场景", "ph--studio"],
         ["outdoor", "Outdoor", T.outdoor + " knives", "NAV-3", "营地 · 林地 · 自然光", "ph--field"],
         ["hunting", "Hunting", "Coming soon", "NAV-4", "荒野 · 直刀使用场景", "ph--night"],
         ["collecting", "Collecting", "M Series", "NAV-5", "钛柄 · 高端钢材 · 细节特写", "ph--macro"]]
        .map(([k, n, m, id, note, tone]) => `<a class="mega__tile" href="shop.html?use=${k}">
          <div class="ph ${tone} rk-sweep"><span class="ph__tag"><b>${id}</b>${note} · 4:3</span></div>
          <p>${n}<span>${m}</span></p></a>`).join("")}
    </div>
  </div>
</header>
<div class="mega-scrim" id="megaScrim"></div>`;
  }

  /* ---------------- Footer + overlays ---------------- */
  function footerHTML() {
    return `
<footer class="ftr" data-prestige="Footer">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__news">
        <h3>Field notes, occasionally.</h3>
        <p>New releases, limited runs and care guides. No noise — a few emails a year.</p>
        <form class="ftr__form" data-action="newsletter">
          <input type="email" required placeholder="Email address" aria-label="Email address">
          <button type="submit">Subscribe →</button>
        </form>
      </div>
      <div class="ftr__col"><h4>Shop</h4><ul>
        <li><a href="shop.html?c=folding">Folding knives</a></li>
        <li><a href="shop.html?c=multi">Multi-functional</a></li>
        <li><a href="shop.html?c=fixed">Fixed blades</a></li>
        <li><a href="campaigns.html">Campaigns</a></li>
        <li><a href="search.html">Search</a></li></ul></div>
      <div class="ftr__col"><h4>Support</h4><ul>
        <li><a href="support.html">Help centre</a></li>
        <li><a href="support.html#warranty">Warranty</a></li>
        <li><a href="support.html#care">Knife care</a></li>
        <li><a href="support.html#contact">Contact</a></li></ul></div>
      <div class="ftr__col"><h4>Company</h4><ul>
        <li><a href="about.html">About RUIKE</a></li>
        <li><a href="partnerships.html">Partner program</a></li>
        <li><a href="partnerships.html#dealer">Dealers</a></li>
        <li><a href="partnerships.html#oem">OEM &amp; custom</a></li></ul></div>
      <div class="ftr__col"><h4>Policies</h4><ul>
        <li><a href="policies.html#shipping">Shipping</a></li>
        <li><a href="policies.html#returns">Returns</a></li>
        <li><a href="policies.html#privacy">Privacy</a></li>
        <li><a href="policies.html#legal">Knife law &amp; age</a></li></ul></div>
    </div>
    <p class="ftr__mark" aria-hidden="true">RUIKE</p>
    <div class="ftr__base">
      <span>© ${new Date().getFullYear()} RUIKE. Design draft — not for production.</span>
      <nav><a href="policies.html#terms">Terms</a><a href="policies.html#privacy">Privacy</a><a href="/pages/data-sharing-opt-out">Your privacy choices</a><span>USD $</span></nav>
    </div>
  </div>
</footer>

<div class="scrim" id="scrim"></div>

<aside class="drawer" id="cart" aria-label="Bag">
  <div class="drawer__head"><span class="t-h4">Bag <span class="t-small" id="cartN"></span></span><button class="x-btn" data-close aria-label="Close">${I.x}</button></div>
  <div class="drawer__body" id="cartBody"></div>
  <div class="drawer__foot" id="cartFoot"></div>
</aside>

<aside class="drawer drawer--left" id="menu" aria-label="Menu">
  <div class="drawer__head"><span class="hdr__logo">RUIKE</span><button class="x-btn" data-close aria-label="Close">${I.x}</button></div>
  <div class="drawer__body">
    <div class="mnav__group"><button class="mnav__top">Knives<span>+</span></button><div class="mnav__sub"><div>
      <h6>Folding</h6><a href="shop.html?c=folding">All folding<span>${T.folding}</span></a>
      ${(COL.series?.folding || []).map(([k, n, c]) => `<a href="shop.html?c=folding&series=${k}">${n}<span>${c}</span></a>`).join("")}
      <h6>Multi-functional</h6><a href="shop.html?c=multi">All multi-functional<span>${T.multi}</span></a>
      ${(COL.series?.multi || []).map(([k, n, c]) => `<a href="shop.html?c=multi&series=${k}">${n}<span>${c}</span></a>`).join("")}
      <h6>Fixed blade</h6><a href="shop.html?c=fixed">All fixed blades<span>${T.fixed}</span></a>
    </div></div></div>
    <div class="mnav__group"><button class="mnav__top">By Activity<span>+</span></button><div class="mnav__sub"><div>
      <a href="shop.html?use=edc">Everyday Carry<span>${T.edc}</span></a><a href="shop.html?use=outdoor">Outdoor<span>${T.outdoor}</span></a>
      <a href="shop.html?use=hunting">Hunting</a><a href="shop.html?use=collecting">Collecting</a>
    </div></div></div>
    <a class="mnav__link" href="shop.html">Shop</a>
    <a class="mnav__link" href="campaigns.html">Campaigns</a>
    <a class="mnav__link" href="partnerships.html">Partners</a>
    <a class="mnav__link" href="about.html">About</a>
    <a class="mnav__link" href="support.html">Support</a>
  </div>
</aside>

<div class="search" id="search" role="dialog" aria-label="Search">
  <div class="wrap">
    <div class="search__bar">${I.search}<input id="searchInput" type="search" placeholder="Search knives, series or steel" autocomplete="off"><button class="x-btn" data-close aria-label="Close">${I.x}</button></div>
    <div class="search__body">
      <div class="search__sugg"><p class="t-label">Popular</p><ul>
        ${["P801", "M121", "Jager F118", "LD43", "14C28N", "Titanium", "Slip joint"].map((q) => `<li><a href="search.html?q=${encodeURIComponent(q)}" data-q="${q}">${q}</a></li>`).join("")}
      </ul></div>
      <div><div class="search__res" id="searchRes"></div><p style="margin-top:28px"><a class="link-arrow" id="searchAll" href="search.html">See all results <span class="arr">→</span></a></p></div>
    </div>
  </div>
</div>

<div class="cursor" id="cursor"></div>
<div class="toast" id="toast"><i></i><span></span></div>
<button class="tagtoggle" id="tagToggle" title="显示/隐藏图位标注"><i></i><span>图位标注</span></button>

<div class="rk-cmp-tray" id="rkCmpTray" role="region" aria-label="Compare knives" aria-hidden="true">
  <div class="rk-cmp-tray__items" id="rkCmpItems"></div>
  <div class="rk-cmp-tray__acts">
    <button type="button" class="rk-cmp-clear" id="rkCmpClear">Clear</button>
    <button type="button" class="btn btn--solid btn--sm" id="rkCmpOpen">Compare (0)</button>
  </div>
</div>

<div class="rk-cmp-scrim" id="rkCmpScrim" aria-hidden="true"></div>
<div class="rk-cmp-wrap" id="rkCmpWrap" role="dialog" aria-modal="true" aria-labelledby="rkCmpTitle" aria-hidden="true">
  <div class="rk-cmp-dialog">
    <div class="rk-cmp-head">
      <h2 class="t-h3" id="rkCmpTitle">Compare knives</h2>
      <button type="button" class="x-btn" id="rkCmpClose" aria-label="Close comparison">${I.x}</button>
    </div>
    <div class="rk-cmp-tbl-wrap" id="rkCmpTable"></div>
  </div>
</div>

<div class="rk-age" id="rkAgeBar" role="region" aria-label="Age notice" data-prestige="Custom section: rk-age-notice" aria-hidden="true">
  <p><strong>Knives are sold to adults 18+.</strong> Check local carry and ownership laws before ordering.<span class="rk-age__draft">(Draft legal notice)</span></p>
  <div class="rk-age__acts">
    <button type="button" class="rk-age__ok" id="rkAgeOk">I'm 18+</button>
    <a class="rk-age__law" href="policies.html#legal">Read knife law</a>
  </div>
</div>`;
  }

  /* ---------------- Product card (shared by home / shop / search) ---------------- */
  function card(p, o = {}) {
    const d = DET[p.id];
    const blade = d && d.bladeLength != null ? `${Number(d.bladeLength).toFixed(d.bladeLength % 1 ? 1 : 0)} mm` : "";
    const spec = [blade, p.steel, p.lock].filter(Boolean).join(" · ") || p.famName;
    const vars = d && Array.isArray(d.variants) && d.variants.length > 1 ? d.variants : [];
    const firstVar = vars[0];
    const shownVars = vars.slice(0, 4);
    const extraN = vars.length - shownVars.length;
    const swHTML = shownVars.length ? `<div class="pcard__swatches" role="group" aria-label="${esc(p.model)} finishes">
      ${shownVars.map((v, i) => `<button type="button" class="pcard__sw${i === 0 ? " is-on" : ""}" data-sw-id="${p.id}" data-sw-idx="${i}" style="background:${v.swatch}" aria-label="${esc(v.color)} — ${money(v.price)}" aria-pressed="${i === 0}" title="${esc(v.color)} · ${esc(v.sku)}"></button>`).join("")}
      ${extraN > 0 ? `<span class="pcard__sw-more">+${extraN}</span>` : ""}
    </div>` : "";
    const cmpOn = loadCompare().includes(p.id);
    return `<article class="pcard" data-id="${p.id}">
  <a class="pcard__media rk-sweep" href="product.html?id=${p.id}" data-qv="${p.id}" data-cursor="View">
    <div class="ph ph--studio r-4x5 pcard__ph"><span class="ph__tag"><b>${p.model}</b>${firstVar ? `${esc(firstVar.color)} · ` : ""}产品主图 · 4:5 · 浅底正面/45°</span></div>
    <div class="ph ph--macro r-4x5 pcard__ph2"><span class="ph__tag"><b>${p.model}·2</b>悬停图 · 4:5 · 细节/手持</span></div>
    ${p.badge ? `<span class="pcard__badge">${p.badge}</span>` : ""}
    <button class="pcard__cmp${cmpOn ? " is-on" : ""}" data-cmp="${p.id}" type="button" aria-pressed="${cmpOn}" aria-label="Compare ${esc(p.model)}"><i></i><span>Compare</span></button>
    <button class="pcard__add" data-add="${p.id}"${firstVar ? ` data-variant="${esc(firstVar.sku + " · " + firstVar.color)}" data-price="${firstVar.price}"` : ""} type="button">Add to bag — ${money(firstVar ? firstVar.price : p.price)}</button>
  </a>
  <div class="pcard__info">
    <div><h3 class="pcard__name"><a href="product.html?id=${p.id}">${p.model}</a></h3><p class="pcard__spec">${o.spec === false ? p.famName : spec}</p>${swHTML}</div>
    <span class="pcard__price num">${money(firstVar ? firstVar.price : p.price)}</span>
  </div>
</article>`;
  }

  /* ---------------- Cart ---------------- */
  const KEY = "rk4_cart";
  const FREE = 79;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };
  function addToCart(id, qty = 1, variant = "", price) {
    const p = byId(id); if (!p) return;
    const c = load(); const key = id + "|" + variant;
    const line = c.find((l) => l.key === key);
    const unitPrice = price != null ? +price : p.price;
    line ? (line.qty += qty, line.price = unitPrice) : c.push({ key, id, variant, qty, price: unitPrice });
    save(c); renderCart(); open("cart");
  }
  function renderCart() {
    const c = load().filter((l) => byId(l.id));
    const n = c.reduce((s, l) => s + l.qty, 0);
    const sub = c.reduce((s, l) => s + (l.price ?? byId(l.id).price) * l.qty, 0);
    const cnt = $("#cartCount"); if (cnt) { cnt.textContent = n; cnt.classList.toggle("has", n > 0); }
    const nEl = $("#cartN"); if (nEl) nEl.textContent = n ? `(${n})` : "";
    const body = $("#cartBody"), foot = $("#cartFoot"); if (!body) return;
    if (!c.length) {
      body.innerHTML = `<div class="cart-empty"><p class="t-h4" style="margin-bottom:8px">Your bag is empty.</p><p class="t-small">Start with a classic.</p><p style="margin-top:24px"><a class="btn btn--line btn--sm" href="shop.html">Shop knives</a></p></div>`;
      foot.innerHTML = ""; return;
    }
    body.innerHTML = c.map((l) => { const p = byId(l.id); const lp = l.price ?? p.price; return `<div class="cart-line">
      <div class="ph"><span class="ph__tag" style="left:6px;bottom:4px;font-size:9px"><b>${p.model}</b></span></div>
      <div><h5>${p.name}</h5><p>${[p.steel, esc(l.variant || "")].filter(Boolean).join(" · ")}</p>
        <div class="qty"><button data-q="-1" data-k="${esc(l.key)}" aria-label="Decrease">−</button><span>${l.qty}</span><button data-q="1" data-k="${esc(l.key)}" aria-label="Increase">+</button></div></div>
      <div style="text-align:right"><div class="num">${money(lp * l.qty)}</div><button class="t-small" data-rm="${esc(l.key)}" style="margin-top:10px;text-decoration:underline">Remove</button></div></div>`; }).join("");
    const left = Math.max(0, FREE - sub);
    foot.innerHTML = `<p class="t-small" style="margin:0">${left > 0 ? `${money(left)} away from free tracked shipping` : "Free tracked shipping unlocked"}</p>
      <div class="ship-meter"><i style="transform:scaleX(${Math.min(1, sub / FREE)})"></i></div>
      <div class="cart-sum"><span>Subtotal</span><strong class="num">${money(sub)}</strong></div>
      <p class="t-small" style="margin:0">Taxes and shipping calculated at checkout. Buyer must be 18+.</p>
      <button class="btn btn--solid btn--block" type="button" data-action="toast" data-msg="Demo only — checkout is handled by Shopify">Checkout</button>`;
  }

  /* ---------------- C6 Compare tray & modal ---------------- */
  const CMP_KEY = "rk4_compare";
  const loadCompare = () => { try { return JSON.parse(localStorage.getItem(CMP_KEY) || "[]").filter((id) => !!byId(id)).slice(0, 3); } catch { return []; } };
  const saveCompare = (ids) => { try { localStorage.setItem(CMP_KEY, JSON.stringify(ids)); } catch {} };
  let releaseCmpTrap = null;

  function syncCompareButtons(ids) {
    $$("[data-cmp]").forEach((b) => {
      const on = ids.includes(b.dataset.cmp);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
      if (b.dataset.cmpLabel) b.textContent = on ? "In compare" : b.dataset.cmpLabel;
    });
  }
  function renderCompareTray() {
    const ids = loadCompare();
    syncCompareButtons(ids);
    const tray = $("#rkCmpTray"), itemsEl = $("#rkCmpItems"), openBtn = $("#rkCmpOpen");
    if (!tray) return;
    const on = ids.length > 0;
    tray.classList.toggle("is-on", on);
    tray.setAttribute("aria-hidden", String(!on));
    document.body.classList.toggle("rk-cmp-open", on);
    if (!on) { itemsEl.innerHTML = ""; return; }
    itemsEl.innerHTML = ids.map((id) => {
      const p = byId(id);
      return `<span class="rk-cmp-pill"><span>${esc(p.model)}</span><button type="button" data-cmp-rm="${id}" aria-label="Remove ${esc(p.model)}">×</button></span>`;
    }).join("") + `<span class="t-small">${ids.length}/3 selected</span>`;
    openBtn.textContent = `Compare (${ids.length})`;
  }
  function toggleCompare(id) {
    if (!byId(id)) return;
    const ids = loadCompare();
    const idx = ids.indexOf(id);
    if (idx >= 0) { ids.splice(idx, 1); saveCompare(ids); renderCompareTray(); return; }
    if (ids.length >= 3) { toast("Compare holds up to 3 knives — remove one first"); return; }
    ids.push(id); saveCompare(ids); renderCompareTray();
    toast(`Added ${byId(id).model} to compare`);
  }
  function openCompareModal() {
    const ids = loadCompare();
    if (!ids.length) return;
    const prods = ids.map((id) => ({ p: byId(id), d: DET[id] || {} }));
    const fmtLen = (v) => v != null ? `${Number(v).toFixed(v % 1 ? 1 : 0)} mm` : "—";
    const fmtW = (v) => v != null ? `${Number(v).toFixed(v % 1 ? 1 : 0)} g` : "—";
    const fmtArr = (a, fallback) => (a && a.length) ? a.join(", ") : (fallback || "—");
    const rows = [
      ["Price", prods.map(({ p }) => money(p.price))],
      ["Blade steel", prods.map(({ p, d }) => d.bladeSteel || p.steel || "—")],
      ["Hardness", prods.map(({ d }) => d.bladeHardness || "—")],
      ["Blade length", prods.map(({ d }) => fmtLen(d.bladeLength))],
      ["Overall length", prods.map(({ d }) => fmtLen(d.overallLength))],
      ["Weight", prods.map(({ d }) => fmtW(d.netWeight))],
      ["Lock", prods.map(({ p, d }) => fmtArr(d.lockingMechanism, p.fam === "fixed" ? "Fixed blade" : p.lock))],
      ["Opening", prods.map(({ d }) => fmtArr(d.openingMechanism))],
      ["Handle", prods.map(({ d }) => fmtArr(d.handleMaterial))]
    ];
    $("#rkCmpTable").innerHTML = `<table class="rk-cmp-tbl">
      <thead><tr><th>Model</th>${prods.map(({ p }) => `<th><div class="rk-cmp-colhead">
        <div class="ph ph--studio"><span class="ph__tag"><b>${p.model}</b></span></div>
        <a href="product.html?id=${p.id}">${esc(p.name)}</a>
        <span class="t-small">${esc(p.famName)}</span>
      </div></th>`).join("")}</tr></thead>
      <tbody>${rows.map(([lbl, vals]) => {
        const diff = vals.length > 1 && new Set(vals).size > 1;
        return `<tr${diff ? ' class="is-diff"' : ""}><td>${lbl}</td>${vals.map((v) => `<td class="num">${esc(v)}</td>`).join("")}</tr>`;
      }).join("")}</tbody>
    </table>`;
    $("#rkCmpScrim").classList.add("is-open");
    $("#rkCmpWrap").classList.add("is-open");
    $("#rkCmpWrap").setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";
    if (releaseCmpTrap) releaseCmpTrap();
    releaseCmpTrap = trap($("#rkCmpWrap"));
    setTimeout(() => $("#rkCmpClose")?.focus(), 40);
  }
  function closeCompareModal() {
    const wrap = $("#rkCmpWrap");
    if (!wrap || !wrap.classList.contains("is-open")) return;
    $("#rkCmpScrim").classList.remove("is-open");
    wrap.classList.remove("is-open");
    wrap.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
    if (releaseCmpTrap) { releaseCmpTrap(); releaseCmpTrap = null; }
  }

  /* ---------------- C8 Soft 18+ Notice ---------------- */
  function initAgeNotice() {
    const bar = $("#rkAgeBar"); if (!bar) return;
    let ack = false;
    try { ack = localStorage.getItem("rk4_age") === "1"; } catch {}
    if (ack) return;
    setTimeout(() => {
      bar.classList.add("is-on");
      bar.setAttribute("aria-hidden", "false");
    }, reduce ? 0 : 900);
    $("#rkAgeOk")?.addEventListener("click", () => {
      try { localStorage.setItem("rk4_age", "1"); } catch {}
      bar.classList.remove("is-on");
      bar.setAttribute("aria-hidden", "true");
    });
  }

  /* ---------------- Overlays ---------------- */
  let openId = null, releaseOverlayTrap = null;
  function open(id) {
    closeAll(); const el = $("#" + id); if (!el) return;
    el.classList.add("is-open"); openId = id;
    $("#scrim").classList.add("is-open");
    document.documentElement.style.overflow = "hidden";
    releaseOverlayTrap = trap(el);
    if (id === "search") setTimeout(() => $("#searchInput")?.focus(), 250);
    else setTimeout(() => el.querySelector("[data-close]")?.focus(), 60);
  }
  function closeAll() {
    $$(".drawer.is-open,.search.is-open").forEach((e) => e.classList.remove("is-open"));
    $("#scrim")?.classList.remove("is-open"); openId = null;
    document.documentElement.style.overflow = "";
    if (releaseOverlayTrap) { releaseOverlayTrap(); releaseOverlayTrap = null; }
  }

  /* ---------------- Search overlay ---------------- */
  function searchCatalog(q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    return CAT.filter((p) => [p.model, p.name, p.famName, p.steel, p.lock, p.series + " series", p.badge, ...(p.use || [])].join(" ").toLowerCase().includes(q));
  }
  function renderSearch(q) {
    const res = $("#searchRes"), all = $("#searchAll"); if (!res) return;
    const list = q ? searchCatalog(q) : CAT.filter((p) => ["ruike-m121", "ruike-p801", "ruike-jager-f118", "ruike-ld43"].includes(p.id));
    all.href = "search.html" + (q ? "?q=" + encodeURIComponent(q) : "");
    all.firstChild.textContent = q ? `See all ${list.length} results ` : "Open full search ";
    res.innerHTML = list.length ? list.slice(0, 4).map((p) => `<a class="sres" href="product.html?id=${p.id}">
      <div class="ph"><span class="ph__tag"><b>${p.model}</b>4:5</span></div><h5>${p.name}</h5><p>${p.famName} · ${money(p.price)}</p></a>`).join("")
      : `<p class="t-body" style="grid-column:1/-1">No knives match “${esc(q)}”. Try a model (P801), a steel (14C28N) or a type (fixed blade).</p>`;
  }

  /* ---------------- Header behaviour ---------------- */
  function initHeader() {
    const hdr = $("#hdr"); const heroMode = document.body.dataset.hero === "dark";
    const hero = $("[data-hero-el]") || $(".hero");
    let lastY = 0;
    const onScroll = () => {
      const y = scrollY; const limit = hero ? hero.offsetHeight - 80 : 40;
      const megaOpen = !!$(".mega.is-open");
      hdr.classList.toggle("is-over", heroMode && y < limit && !megaOpen);
      document.documentElement.classList.toggle("at-hero", heroMode && y < limit);
      hdr.classList.toggle("is-hidden", y > 600 && y > lastY + 4 && !megaOpen && !openId);
      if (y < lastY - 4 || y < 600) hdr.classList.remove("is-hidden");
      lastY = y;
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();

    let t; const scrim = $("#megaScrim");
    const closeMega = () => {
      $$(".mega.is-open").forEach((m) => m.classList.remove("is-open"));
      $$("[data-mega]").forEach((b) => { b.classList.remove("is-open"); b.setAttribute("aria-expanded", "false"); });
      scrim.classList.remove("is-open"); onScroll();
    };
    const openMega = (k) => {
      clearTimeout(t); closeMega();
      $("#mega-" + k)?.classList.add("is-open");
      const b = $(`[data-mega="${k}"]`); b?.classList.add("is-open"); b?.setAttribute("aria-expanded", "true");
      scrim.classList.add("is-open"); hdr.classList.remove("is-over");
    };
    $$("[data-mega]").forEach((b) => {
      b.addEventListener("mouseenter", () => { clearTimeout(t); t = setTimeout(() => openMega(b.dataset.mega), 90); });
      b.addEventListener("click", () => (b.classList.contains("is-open") ? closeMega() : openMega(b.dataset.mega)));
    });
    hdr.addEventListener("mouseleave", () => { clearTimeout(t); t = setTimeout(closeMega, 180); });
    hdr.addEventListener("mouseenter", () => clearTimeout(t));
    $$(".hdr__nav > a, .hdr__tools > *").forEach((a) => a.addEventListener("mouseenter", () => { clearTimeout(t); t = setTimeout(closeMega, 120); }));
    scrim.addEventListener("click", closeMega);
    addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMega(); closeAll(); closeCompareModal(); } });
  }

  /* ---------------- Reveal ---------------- */
  function initReveal(root = document) {
    const els = $$("[data-r]", root).filter((e) => !e.classList.contains("in"));
    if (reduce || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) {
        const el = en.target;
        io.unobserve(el);
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in")));
      }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------------- Cursor chip ---------------- */
  function initCursor() {
    if (reduce || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    const c = $("#cursor"); let x = -100, y = -100, tx = -100, ty = -100, on = false, raf;
    const loop = () => { x += (tx - x) * 0.22; y += (ty - y) * 0.22; c.style.transform = `translate3d(${x + 14}px,${y + 14}px,0)`; raf = requestAnimationFrame(loop); };
    loop();
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      const t = e.target.closest?.("[data-cursor]");
      if (t && !e.target.closest("button")) {
        c.textContent = t.dataset.cursor; c.classList.add("is-on");
        c.classList.toggle("is-light", !!t.closest(".bg-dark,.hero,[data-dark]")); on = true;
      } else if (on) { c.classList.remove("is-on"); on = false; }
    }, { passive: true });
  }

  /* ---------------- Toast ---------------- */
  let tt;
  function toast(msg) {
    const t = $("#toast"); if (!t) return; t.querySelector("span").textContent = msg;
    t.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("is-on"), 2200);
  }

  /* ---------------- Global events ---------------- */
  function initEvents() {
    function applyCardSwatch(btn) {
      const id = btn.dataset.swId, idx = +btn.dataset.swIdx;
      const d = DET[id]; const v = d && d.variants && d.variants[idx]; if (!v) return;
      const el = btn.closest(".pcard"); if (!el) return;
      $$(".pcard__sw", el).forEach((b) => { const on = b === btn; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
      const pr = $(".pcard__price", el); if (pr) pr.textContent = money(v.price);
      const ab = $(".pcard__add", el);
      if (ab) {
        ab.dataset.variant = `${v.sku} · ${v.color}`;
        ab.dataset.price = String(v.price);
        ab.textContent = `Add to bag — ${money(v.price)}`;
      }
      const tag = $(".pcard__ph .ph__tag", el);
      const p = byId(id);
      if (tag && p) tag.innerHTML = `<b>${p.model}</b>${esc(v.color)} · 产品主图 · 4:5 · 浅底正面/45°`;
    }
    document.addEventListener("mouseover", (e) => { const sw = e.target.closest(".pcard__sw"); if (sw) applyCardSwatch(sw); });
    document.addEventListener("focusin", (e) => { const sw = e.target.closest(".pcard__sw"); if (sw) applyCardSwatch(sw); });
    document.addEventListener("click", (e) => {
      const cmp = e.target.closest("[data-cmp]");
      if (cmp) { e.preventDefault(); e.stopPropagation(); toggleCompare(cmp.dataset.cmp); return; }
      const crm = e.target.closest("[data-cmp-rm]");
      if (crm) { e.preventDefault(); toggleCompare(crm.dataset.cmpRm); return; }
      if (e.target.closest("#rkCmpClear")) { saveCompare([]); renderCompareTray(); closeCompareModal(); return; }
      if (e.target.closest("#rkCmpOpen")) { openCompareModal(); return; }
      if (e.target.closest("#rkCmpClose") || e.target.id === "rkCmpScrim" || e.target.id === "rkCmpWrap") { closeCompareModal(); return; }
      const act = e.target.closest('[data-action="toast"]');
      if (act) { e.preventDefault(); toast(act.dataset.msg || "Done"); return; }
      const sw = e.target.closest(".pcard__sw");
      if (sw) { e.preventDefault(); e.stopPropagation(); applyCardSwatch(sw); return; }
      const add = e.target.closest("[data-add]");
      if (add) { e.preventDefault(); e.stopPropagation(); addToCart(add.dataset.add, 1, add.dataset.variant || "", add.dataset.price ? +add.dataset.price : undefined); return; }
      const op = e.target.closest("[data-open]"); if (op) { e.preventDefault(); open(op.dataset.open); return; }
      if (e.target.closest("[data-close]") || e.target.id === "scrim") { closeAll(); return; }
      const q = e.target.closest(".qty [data-q]");
      if (q) { const c = load(); const l = c.find((x) => x.key === q.dataset.k); if (l) { l.qty += +q.dataset.q; if (l.qty < 1) c.splice(c.indexOf(l), 1); save(c); renderCart(); } return; }
      const rm = e.target.closest("[data-rm]"); if (rm) { save(load().filter((l) => l.key !== rm.dataset.rm)); renderCart(); return; }
      const acc = e.target.closest(".acc__btn"); if (acc) { const it = acc.closest(".acc__item"); it.classList.toggle("is-open"); acc.setAttribute("aria-expanded", it.classList.contains("is-open")); return; }
      const mn = e.target.closest(".mnav__top"); if (mn) { mn.parentElement.classList.toggle("is-open"); return; }
      const sq = e.target.closest("#search [data-q]"); if (sq) { e.preventDefault(); $("#searchInput").value = sq.dataset.q; renderSearch(sq.dataset.q); return; }
    });
    document.addEventListener("submit", (e) => {
      const nf = e.target.closest('form[data-action="newsletter"]');
      if (nf) { e.preventDefault(); nf.reset(); toast("Subscribed — thank you"); }
    });
    const si = $("#searchInput");
    si?.addEventListener("input", () => renderSearch(si.value));
    si?.addEventListener("keydown", (e) => { if (e.key === "Enter") location.href = "search.html?q=" + encodeURIComponent(si.value); });
    const tg = $("#tagToggle");
    try { if (localStorage.getItem("rk4_tags") === "off") document.documentElement.classList.add("no-tags"); } catch {}
    tg?.addEventListener("click", () => {
      const off = document.documentElement.classList.toggle("no-tags");
      try { localStorage.setItem("rk4_tags", off ? "off" : "on"); } catch {}
    });
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    const h = $("#rk-header"); if (h) h.outerHTML = headerHTML();
    const f = $("#rk-footer"); if (f) f.outerHTML = footerHTML();
    initHeader(); initEvents(); renderCart(); renderCompareTray(); renderSearch(""); initReveal(); initCursor(); initAgeNotice();
    document.dispatchEvent(new CustomEvent("rk:ready"));
  }

  window.RK = { $, $$, money, esc, trap, byId, card, addToCart, toggleCompare, renderCompareTray, open, closeAll, toast, initReveal, searchCatalog, catalog: CAT, collections: COL, details: DET, review: isReview, reduce };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
