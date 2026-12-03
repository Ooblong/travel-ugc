/* Web Design page (/web-design). Everything shown comes from config.js:
   websites, websiteCategories, websitesEmail, email. */
(function () {
  var S = window.SITE;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ARROW = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 10.5 10.5 3.5M4.5 3.5h6v6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Same sliding-arrow link as the home page
  function arrowLink(label, href, external) {
    var a = document.createElement("a");
    a.className = "link"; a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = '<span class="link__label"></span><span class="link__icon" aria-hidden="true"><span class="link__track">' + ARROW + ARROW + '</span></span>';
    a.firstChild.textContent = label;
    return a;
  }
  function asset(src) { return /^(https?:)?\/\//.test(src) || src.charAt(0) === "/" ? src : "/" + src; }

  /* ---- Projects ---- */
  var projects = (S.websites || []).filter(function (p) { return p && p.name; });
  var grid = document.getElementById("wd-grid"), filters = document.getElementById("wd-filters"),
      empty = document.getElementById("wd-empty"), status = document.getElementById("wd-status");

  var cards = projects.map(function (p, i) {
    var li = document.createElement("li");
    li.className = "wd-card"; li.dataset.category = p.category || "";
    li.style.setProperty("--i", i);

    var media = document.createElement(p.url ? "a" : "div");
    media.className = "wd-card__media";
    if (p.url) { media.href = p.url; media.target = "_blank"; media.rel = "noopener"; media.tabIndex = -1; media.setAttribute("aria-hidden", "true"); }
    if (p.image) {
      var img = new Image();
      img.src = asset(p.image); img.alt = ""; img.loading = i < 2 ? "eager" : "lazy"; img.decoding = "async";
      media.appendChild(img);
    }
    li.appendChild(media);

    var meta = document.createElement("div"); meta.className = "wd-card__meta";
    var name = document.createElement("h3"); name.className = "wd-card__name"; name.textContent = p.name;
    var info = document.createElement("p"); info.className = "wd-card__info";
    info.textContent = [p.category, p.kind === "concept" ? "Concept project" : p.kind === "client" ? "Client work" : ""]
      .filter(Boolean).join(" · ");
    meta.appendChild(name); meta.appendChild(info);
    if (p.url) {
      var view = arrowLink("View website", p.url, true);
      view.classList.add("wd-card__view");
      view.setAttribute("aria-label", "View the " + p.name + " website (opens in a new tab)");
      meta.appendChild(view);
    }
    li.appendChild(meta);
    grid.appendChild(li);
    return li;
  });

  if (!projects.length) empty.hidden = false;

  /* ---- Filters: "All" + each category that has projects (in websiteCategories order, extras last) ---- */
  var used = [];
  projects.forEach(function (p) { if (p.category && used.indexOf(p.category) < 0) used.push(p.category); });
  var order = (S.websiteCategories || []).filter(function (c) { return used.indexOf(c) >= 0; });
  used.forEach(function (c) { if (order.indexOf(c) < 0) order.push(c); });

  var current = "All", swapTimer = 0;
  function apply(cat, animate) {
    current = cat;
    [].forEach.call(filters.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === cat)); });
    var show = cards.filter(function (c) { return cat === "All" || c.dataset.category === cat; });
    status.textContent = show.length + (show.length === 1 ? " project" : " projects") + (cat === "All" ? "" : " in " + cat);
    function swap() {
      var n = 0;
      cards.forEach(function (c) {
        var on = show.indexOf(c) >= 0;
        c.hidden = !on;
        if (on) c.style.setProperty("--i", n++);
      });
      if (!animate) return;
      void grid.offsetWidth;                         // let the new layout settle, then fade the cards in
      grid.classList.remove("is-out");
    }
    clearTimeout(swapTimer);
    if (!animate || reduce) { grid.classList.remove("is-out"); swap(); return; }
    grid.classList.add("is-out");                    // fade the current set out, then swap and fade back in
    swapTimer = setTimeout(swap, 240);
  }

  if (projects.length) {
    ["All"].concat(order).forEach(function (cat) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "wd-filter"; b.dataset.cat = cat; b.textContent = cat;
      b.addEventListener("click", function () { if (cat !== current) apply(cat, true); });
      filters.appendChild(b);
    });
    filters.hidden = order.length < 2;               // one category only: nothing to filter
    apply("All", false);
  }

  /* ---- Enquiry CTA ---- */
  var mailto = "mailto:" + S.email + "?subject=" + encodeURIComponent("Website enquiry");
  var ctaLi = document.createElement("li");
  ctaLi.appendChild(arrowLink(S.websitesEmail || "Email me about a website", mailto, false));
  document.getElementById("wd-cta-links").appendChild(ctaLi);

  /* ---- Mobile menu (same as the home page) ---- */
  var nav = document.getElementById("nav"), toggle = document.getElementById("nav-toggle");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  document.getElementById("nav-links").addEventListener("click", function () { setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---- Cursor dot (same as the home page) ---- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var dot = document.createElement("div");
    dot.className = "cursor-dot"; dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    var tx = -100, ty = -100, dx = -100, dy = -100, raf = 0;
    function follow() {
      var k = reduce ? 1 : 0.5;
      dx += (tx - dx) * k; dy += (ty - dy) * k;
      dot.style.translate = dx + "px " + dy + "px";
      raf = (Math.abs(tx - dx) > 0.1 || Math.abs(ty - dy) > 0.1) ? requestAnimationFrame(follow) : 0;
    }
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!dot.classList.contains("on")) { dx = tx; dy = ty; dot.classList.add("on"); document.documentElement.classList.add("has-dot"); }
      if (!raf) raf = requestAnimationFrame(follow);
    }, { passive: true });
    function moveTo(e) { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(follow); }
    function release() { dot.classList.remove("down"); }
    document.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") { moveTo(e); dot.classList.add("down"); } });
    ["pointerup", "pointercancel", "dragend"].forEach(function (n) { document.addEventListener(n, release); });
    window.addEventListener("blur", function () { release(); dot.classList.remove("on"); });
    document.documentElement.addEventListener("mouseleave", function () { release(); dot.classList.remove("on"); });
    document.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest("a, img")) e.preventDefault(); });
  }
})();
