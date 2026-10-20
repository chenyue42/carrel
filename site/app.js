"use strict";
(() => {
  const $ = (s) => document.querySelector(s);
  const main = $("#main"), nav = $("#nav"), toc = $("#toc");
  let M = null;            // manifest
  let byId = new Map();    // id -> item
  let searchIndex = null;  // [{id, text}]
  const textCache = new Map();

  // ---------- helpers ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = (p) => p.split("/").map(encodeURIComponent).join("/");
  const fmtSize = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : n > 1024 ? Math.round(n / 1024) + " KB" : n + " B";
  const stripFm = (t) => t.replace(/^---\n[\s\S]*?\n---\n?/, "");
  const areaOf = (p) => M.areas.find((a) => a.path === p);

  async function fetchText(url) {
    if (textCache.has(url)) return textCache.get(url);
    const r = await fetch(url, { cache: "no-cache" });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    const t = await r.text();
    textCache.set(url, t);
    return t;
  }

  // Math: $$...$$ (display) and $...$ (inline) are lifted out before marked runs, so that
  // underscores and backslashes inside formulas survive, then rendered with KaTeX.
  function liftMath(text) {
    const slots = [];
    const put = (tex, display) => { slots.push({ tex, display }); return `\uE000MATH${slots.length - 1}\uE000`; };
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => put(t, true));
    // a span holding a TeX command (\times, \mu, \to) is math even when glued to a word: 2$\times$, 0.4 $\mu$s
    text = text.replace(/(?<!\\)\$(?!\s)((?:\\.|[^$\n])*?\\[A-Za-z]+(?:\\.|[^$\n])*?)(?<!\s)\$/g, (_, t) => put(t, false));
    text = text.replace(/(^|[^\\$\w])\$(?!\s)((?:\\.|[^$\n])+?)(?<!\s)\$(?![\w$])/gm, (_, pre, t) => pre + put(t, false));
    return { text, slots };
  }
  function putMath(html, slots) {
    return html.replace(/\uE000MATH(\d+)\uE000/g, (_, i) => {
      const { tex, display } = slots[+i];
      try {
        return window.katex ? katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: "ignore" })
                            : `<code>${esc(tex)}</code>`;
      } catch (e) { return `<code>${esc(tex)}</code>`; }
    });
  }
  // one line of plain text (a digest or title) with its $...$ spans typeset, everything else escaped
  function mathText(s) {
    const { text, slots } = liftMath(String(s ?? ""));
    return slots.length ? putMath(esc(text), slots) : esc(text);
  }
  function renderMd(text) {
    const { text: lifted, slots } = liftMath(text);
    let html = DOMPurify.sanitize(marked.parse(lifted, { gfm: true }));
    if (slots.length) html = putMath(html, slots);
    const box = document.createElement("div");
    box.className = "md";
    box.innerHTML = html;
    linkIds(box);
    requestAnimationFrame(() => fitTables(box));
    return box;
  }

  // Tables wider than the reading column get .wide and break out (centered) up to the main column.
  function fitTables(root) {
    for (const t of (root || main).querySelectorAll("table")) {
      t.classList.remove("wide");
      if (t.scrollWidth > t.clientWidth + 1) t.classList.add("wide");
    }
  }
  let fitTimer = 0;
  addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitTables(), 120); });

  // ---------- sections panel ("On this page") ----------
  // Built from the h2/h3 headings of the rendered note (h1 too when a note has no h2).
  // Shown only when there are at least two; the current section is highlighted while scrolling.
  let tocHeads = [];
  function clearToc() {
    tocHeads = [];
    toc.replaceChildren();
    document.body.classList.remove("has-toc", "toc-open");
  }
  function buildToc(box) {
    if (!box.isConnected) return;   // the reader navigated away while the note was loading
    clearToc();
    let heads = [...box.querySelectorAll("h2, h3")];
    if (heads.length < 2) heads = [...box.querySelectorAll("h1, h2, h3")];
    if (heads.length < 2) return;
    const title = document.createElement("div");
    title.className = "toc-title";
    title.textContent = "On this page";
    const list = document.createElement("ol");
    const top = Math.min(...heads.map((h) => +h.tagName[1]));
    heads.forEach((h, i) => {
      const a = document.createElement("a");
      a.href = "#";   // click handler scrolls; the hash router is never touched
      const label = h.cloneNode(true);
      label.querySelectorAll(".katex-mathml").forEach((n) => n.remove());
      label.querySelectorAll("a").forEach((n) => n.replaceWith(n.textContent));
      a.innerHTML = label.innerHTML;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        h.scrollIntoView({ behavior: "smooth", block: "start" });
        document.body.classList.remove("toc-open");
      });
      const li = document.createElement("li");
      li.className = "lvl" + (+h.tagName[1] - top);
      li.append(a);
      list.append(li);
      tocHeads.push({ h, a });
    });
    toc.append(title, list);
    document.body.classList.add("has-toc");
    spy();
  }
  function spy() {
    if (!tocHeads.length) return;
    let cur = tocHeads[0];
    for (const t of tocHeads) { if (t.h.getBoundingClientRect().top < 100) cur = t; else break; }
    for (const t of tocHeads) t.a.classList.toggle("active", t === cur);
    const r = cur.a.getBoundingClientRect(), box = toc.getBoundingClientRect();
    if (r.top < box.top || r.bottom > box.bottom) cur.a.scrollIntoView({ block: "nearest" });
  }
  let spyQueued = false;
  addEventListener("scroll", () => {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(() => { spyQueued = false; spy(); });
  }, { passive: true });

  // turn 4-digit item ids in prose into links
  function linkIds(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.parentElement.closest("a, pre") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const re = /\b(0\d{3})\b/g;
    for (const n of nodes) {
      const t = n.nodeValue;
      if (!re.test(t)) continue;
      re.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0, m;
      while ((m = re.exec(t))) {
        if (!byId.has(m[1])) continue;
        frag.append(t.slice(last, m.index));
        const a = document.createElement("a");
        a.href = `#/item/${m[1]}`;
        a.textContent = m[1];
        a.title = byId.get(m[1]).title;
        frag.append(a);
        last = m.index + m[1].length;
      }
      if (last === 0) continue;
      frag.append(t.slice(last));
      n.replaceWith(frag);
    }
  }

  function crumbs(areaPath, extra) {
    const parts = areaPath ? areaPath.split("/") : [];
    let acc = "";
    const links = ['<a href="#/">Library</a>'];
    for (const p of parts) {
      acc = acc ? `${acc}/${p}` : p;
      links.push(`<a href="#/area/${enc(acc)}">${esc(p)}</a>`);
    }
    if (extra) links.push(esc(extra));
    return `<div class="crumbs">${links.join(" / ")}</div>`;
  }

  function itemCard(it, showArea) {
    const tags = it.tags.slice(0, 6).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
    return `<article class="card">
      <div class="meta"><span class="id">${esc(it.id)}</span><span>${esc(it.date)}</span>${showArea ? `<a href="#/area/${enc(it.area)}">${esc(it.area)}</a>` : ""}</div>
      <h3><a href="#/item/${esc(it.id)}">${mathText(it.title)}</a>${it.status === "superseded" ? ` <span class="tag">superseded by ${esc(it.superseded_by)}</span>` : ""}</h3>
      <p>${mathText(it.digest)}</p>
      ${tags ? `<div class="tags">${tags}</div>` : ""}
    </article>`;
  }

  function linksBlock(it) {
    const row = (label, ids) => ids.length ? `<div><b>${label}</b> ${ids.map((id) => byId.get(id) ? `<a href="#/item/${id}" title="${esc(byId.get(id).title)}">${id}</a>` : "").join(" ")}</div>` : "";
    const h = row("Links to", it.links_out || []) + row("Linked from", it.links_in || []);
    return h ? `<div class="card" style="padding:8px 14px;font-size:14px;margin-bottom:6px">${h}</div>` : "";
  }

  function areaCard(a) {
    const recent = a.recent.map((id) => byId.get(id)).filter(Boolean)
      .map((it) => `<a href="#/item/${esc(it.id)}">${esc(it.id)}</a> ${esc(it.title)}`).join("<br>");
    return `<article class="card">
      <div class="meta"><span>${a.count} item${a.count === 1 ? "" : "s"}</span>${a.last ? `<span>last ${esc(a.last)}</span>` : ""}</div>
      <h3><a href="#/area/${enc(a.path)}">${esc(a.path)}</a></h3>
      <p class="muted">${esc(a.about)}</p>
      ${recent ? `<p style="font-size:14px">${recent}</p>` : ""}
    </article>`;
  }

  function setActive(path) {
    nav.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.path === path));
    // unfold the ancestors of the active area for this visit only; the remembered folds stay as they were
    const parts = path ? path.split("/") : [];
    for (let k = 1; k < parts.length; k++) setFold(parts.slice(0, k).join("/"), true, false);
  }

  // ---------- nav ----------
  // The area tree folds. Siblings are ordered by the filing date of their newest item. An area named misc
  // or archive holds material kept off the working shelves, so it sinks to the bottom and starts folded.
  // Every fold the reader sets is remembered in this browser.
  const QUIET = ["misc", "archive"];
  const quiet = (p) => QUIET.includes(p.split("/").pop());
  const ordered = (list) => list.slice().sort((x, y) =>
    (quiet(x.path) - quiet(y.path)) || (y.last || "").localeCompare(x.last || "") || x.path.localeCompare(y.path));
  let folds = {};
  try { folds = JSON.parse(localStorage.getItem("folds") || "{}"); } catch {}
  const openByDefault = (p) => !p.includes("/") && !quiet(p);
  const isOpen = (p) => (p in folds ? folds[p] : openByDefault(p));

  function navTree(parent) {
    let h = "";
    for (const a of ordered(M.areas.filter((x) => x.parent === parent))) {
      const kids = M.areas.some((x) => x.parent === a.path), open = kids && isOpen(a.path);
      h += `<div class="node${open ? " open" : ""}" data-node="${esc(a.path)}">`
        + (kids ? `<button class="fold" aria-expanded="${open}" aria-label="Fold ${esc(a.path)}"></button>` : `<span class="fold"></span>`)
        + `<a href="#/area/${enc(a.path)}" data-path="${esc(a.path)}"><span>${esc(a.path.split("/").pop())}</span><span class="count">${a.count}</span></a></div>`;
      if (kids) h += `<div class="kids"${open ? "" : " hidden"}>${navTree(a.path)}</div>`;
    }
    return h;
  }

  function setFold(path, open, remember) {
    const node = [...nav.querySelectorAll(".node")].find((n) => n.dataset.node === path);
    const kids = node && node.nextElementSibling;
    if (!kids || !kids.classList.contains("kids")) return;
    kids.hidden = !open;
    node.classList.toggle("open", open);
    node.querySelector("button.fold").setAttribute("aria-expanded", String(open));
    if (remember) { folds[path] = open; try { localStorage.setItem("folds", JSON.stringify(folds)); } catch {} }
  }

  function buildNav() {
    // filing dates, because a bulk edit stamps every item's modified date at once
    const recent = M.items.filter((i) => i.status !== "superseded")
      .sort((x, y) => (y.date || "").localeCompare(x.date || "") || y.id.localeCompare(x.id)).slice(0, 6);
    let h = `<h4>Recent</h4>`;
    for (const it of recent) h += `<a class="recent" href="#/item/${esc(it.id)}" title="${esc(it.title)}"><span class="id">${esc(it.id)}</span><span class="t">${mathText(it.title)}</span></a>`;
    h += `<h4>Areas</h4>` + navTree("");
    h += `<h4>System</h4>`;
    for (const d of M.docs) h += `<a href="#/doc/${enc(d.path)}" data-path="doc:${esc(d.path)}"><span>${esc(d.title)}</span></a>`;
    nav.innerHTML = h;
  }

  // ---------- views ----------
  function viewHome() {
    const top = ordered(M.areas.filter((a) => !a.path.includes("/")));
    const recent = M.items.filter((i) => i.status !== "superseded").sort((a, b) => b.id.localeCompare(a.id)).slice(0, 8);
    main.innerHTML = `
      <h1>Library</h1>
      <p class="about">Everything the agent knows, as files. Each item has a one-sentence digest, a one-page summary, and the untouched original.</p>
      <div class="stats">
        <div class="stat"><b>${M.items.length}</b>items</div>
        <div class="stat"><b>${M.areas.length}</b>areas</div>
        <div class="stat"><b>${esc(M.generated.slice(0, 10))}</b>last built</div>
      </div>
      <h2>Areas</h2><div class="cards">${top.map(areaCard).join("")}</div>
      <h2>Recently added</h2><div class="cards">${recent.map((i) => itemCard(i, true)).join("")}</div>`;
    setActive(null);
  }

  function viewArea(path) {
    const a = areaOf(path);
    if (!a) return viewMissing(`No area "${path}".`);
    const subs = ordered(M.areas.filter((x) => x.parent === path));
    const all = M.items.filter((i) => i.area === path).sort((x, y) => x.id.localeCompare(y.id));
    const its = all.filter((i) => i.status !== "superseded"), old = all.filter((i) => i.status === "superseded");
    main.innerHTML = `${crumbs(path.split("/").slice(0, -1).join("/"), null)}
      <h1>${esc(path)}</h1>
      <p class="about">${esc(a.about)}</p>
      ${subs.length ? `<h2>Sub-areas</h2><div class="cards">${subs.map(areaCard).join("")}</div>` : ""}
      ${its.length ? `<h2>Items (${its.length})</h2><div class="cards">${its.map((i) => itemCard(i, false)).join("")}</div>` : ""}
      ${old.length ? `<details class="superseded"><summary>Superseded (${old.length}), kept for the record</summary><ul class="files">${old.map((i) =>
        `<li><span><span class="id">${esc(i.id)}</span> <a href="#/item/${esc(i.id)}">${esc(i.title)}</a></span><span class="muted">→ <a href="#/item/${esc(i.superseded_by)}">${esc(i.superseded_by)}</a></span></li>`).join("")}</ul></details>` : ""}
      ${!subs.length && !all.length ? `<p class="muted">This area is empty.</p>` : ""}`;
    setActive(path);
  }

  async function viewItem(id, tab) {
    const it = byId.get(id);
    if (!it) return viewMissing(`No item ${id}.`);
    tab = tab || "summary";
    const base = `#/item/${id}`;
    const orig = it.files.find((f) => f.name.startsWith("original."));
    const study = it.files.find((f) => f.name === "study.md");
    const tabs = [["summary", "Summary"], ...(study ? [["study", "Study"]] : []), ["original", "Original"], ["files", `Files (${it.files.length})`]]
      .map(([k, label]) => `<a href="${base}${k === "summary" ? "" : "/" + k}" class="${k === tab ? "active" : ""}">${label}</a>`).join("");
    main.innerHTML = `${crumbs(it.area, id)}
      <h1>${mathText(it.title)}</h1>
      <div class="card" style="padding:10px 14px"><div class="meta">
        <span class="id">${esc(it.id)}</span><span>${esc(it.date)}</span>
        ${it.source ? `<span>source: ${/^https?:/.test(it.source) ? `<a href="${esc(it.source)}" target="_blank" rel="noopener">${esc(it.source)}</a>` : esc(it.source)}</span>` : ""}
      </div><div class="tags">${it.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div></div>
      ${it.status === "superseded" ? `<div class="digest" style="border-color:#c0392b">Superseded by <a href="#/item/${esc(it.superseded_by)}">${esc(it.superseded_by)}</a>. Kept for the record.</div>` : ""}
      <div class="digest">${mathText(it.digest)}</div>
      ${linksBlock(it)}
      <nav class="tabs">${tabs}</nav>
      <div id="body"><p class="muted">Loading…</p></div>`;
    setActive(it.area);
    const body = $("#body");
    try {
      if (tab === "files") {
        body.innerHTML = `<ul class="files">${it.files.map((f) =>
          `<li><a href="${enc(it.dir)}/${encodeURIComponent(f.name)}" target="_blank" rel="noopener">${esc(f.name)}</a><span class="muted">${f.skipped ? "too large for the site" : fmtSize(f.size)}</span></li>`).join("")}</ul>`;
        return;
      }
      const f = tab === "original" ? orig : tab === "study" ? study : it.files.find((x) => x.name === "summary.md");
      if (!f) { body.innerHTML = `<p class="muted">No ${tab} file.</p>`; return; }
      const url = `${enc(it.dir)}/${encodeURIComponent(f.name)}`;
      if (/\.(md|markdown)$/i.test(f.name)) {
        let t = await fetchText(url);
        if (tab === "summary" || tab === "study") t = stripFm(t);
        const box = renderMd(t);
        body.replaceChildren(box);
        buildToc(box);
      } else if (/\.(txt|json|csv|py|js|log)$/i.test(f.name)) {
        const pre = document.createElement("pre");
        pre.textContent = await fetchText(url);
        body.replaceChildren(pre);
      } else if (/\.pdf$/i.test(f.name)) {
        body.innerHTML = `<p><a href="${url}" target="_blank" rel="noopener">Open ${esc(f.name)}</a></p><iframe src="${url}" style="width:100%;height:80vh;border:1px solid var(--line);border-radius:8px"></iframe>`;
      } else {
        body.innerHTML = `<p><a href="${url}" target="_blank" rel="noopener">Download ${esc(f.name)}</a></p>`;
      }
    } catch (e) {
      body.innerHTML = `<p class="muted">Could not load: ${esc(e.message)}</p>`;
    }
  }

  async function viewDoc(path) {
    const d = M.docs.find((x) => x.path === path);
    if (!d) return viewMissing(`No document "${path}".`);
    main.innerHTML = `${crumbs("", d.title)}<div id="body"><p class="muted">Loading…</p></div>`;
    setActive("doc:" + path);
    try { const box = renderMd(await fetchText(enc(path))); $("#body").replaceChildren(box); buildToc(box); }
    catch (e) { $("#body").innerHTML = `<p class="muted">Could not load: ${esc(e.message)}</p>`; }
  }

  async function viewSearch(q) {
    $("#q").value = q;
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    main.innerHTML = `${crumbs("", "Search")}<h1>Search: ${esc(q)}</h1><div id="body"><p class="muted">Searching…</p></div>`;
    setActive(null);
    if (!words.length) { $("#body").innerHTML = ""; return; }
    if (!searchIndex) {
      try { searchIndex = new Map((await (await fetch("search.json")).json()).map((r) => [r.id, r.text])); }
      catch { searchIndex = new Map(); }
    }
    const scored = [];
    for (const it of M.items) {
      const head = `${it.id} ${it.title} ${it.tags.join(" ")} ${it.digest} ${it.area}`.toLowerCase();
      const body = searchIndex.get(it.id) || "";
      let score = 0, ok = true;
      for (const w of words) {
        const inHead = head.includes(w), inBody = body.includes(w);
        if (!inHead && !inBody) { ok = false; break; }
        score += inHead ? 3 : 1;
      }
      if (ok) scored.push([score, it]);
    }
    scored.sort((a, b) => b[0] - a[0] || b[1].id.localeCompare(a[1].id));
    $("#body").innerHTML = scored.length
      ? `<p class="muted">${scored.length} item${scored.length === 1 ? "" : "s"}; title, tag and digest matches rank first.</p><div class="cards">${scored.map(([, it]) => itemCard(it, true)).join("")}</div>`
      : `<p class="muted">No items match every word.</p>`;
  }

  function viewMissing(msg) {
    main.innerHTML = `${crumbs("", "Not found")}<h1>Not found</h1><p class="muted">${esc(msg)}</p>`;
  }

  // ---------- routing ----------
  function route() {
    document.body.classList.remove("nav-open");
    clearToc();
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const [kind, ...rest] = h.split("/");
    window.scrollTo(0, 0);
    if (!kind) return viewHome();
    if (kind === "area") return viewArea(rest.join("/"));
    if (kind === "item") return viewItem(rest[0], rest[1]);
    if (kind === "doc") return viewDoc(rest.join("/"));
    if (kind === "search") return viewSearch(rest.join("/"));
    viewMissing(`Unknown page "${h}".`);
  }

  // ---------- theme ----------
  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch {}
    if (saved) document.documentElement.dataset.theme = saved;
    $("#theme").addEventListener("click", () => {
      const cur = document.documentElement.dataset.theme
        || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch {}
    });
  }

  async function init() {
    initTheme();
    // Sidebar: on desktop the button hides/shows it (remembered); on narrow screens it opens an overlay.
    try { if (localStorage.getItem("nav") === "hidden") document.body.classList.add("nav-hidden"); } catch {}
    $("#menu").addEventListener("click", () => {
      if (matchMedia("(max-width: 800px)").matches) { document.body.classList.toggle("nav-open"); return; }
      const hidden = document.body.classList.toggle("nav-hidden");
      try { localStorage.setItem("nav", hidden ? "hidden" : "shown"); } catch {}
      fitTables();
    });
    // Sections panel: on wide screens the button hides/shows it (remembered); on narrower ones it opens a drawer.
    try { if (localStorage.getItem("toc") === "hidden") document.body.classList.add("toc-hidden"); } catch {}
    $("#toc-btn").addEventListener("click", () => {
      if (matchMedia("(max-width: 1200px)").matches) { document.body.classList.toggle("toc-open"); return; }
      const hidden = document.body.classList.toggle("toc-hidden");
      try { localStorage.setItem("toc", hidden ? "hidden" : "shown"); } catch {}
      fitTables();
    });
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("button.fold");
      if (b) setFold(b.parentElement.dataset.node, b.getAttribute("aria-expanded") !== "true", true);
    });
    $("#search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      location.hash = `#/search/${encodeURIComponent($("#q").value.trim())}`;
    });
    try {
      M = await (await fetch("manifest.json", { cache: "no-cache" })).json();
    } catch (e) {
      main.innerHTML = `<p class="muted">Could not load the library manifest: ${esc(e.message)}</p>`;
      return;
    }
    if (M.title) { $("#brand").textContent = M.title; document.title = M.title; }
    byId = new Map(M.items.map((i) => [i.id, i]));
    buildNav();
    addEventListener("hashchange", route);
    route();
  }
  init();
})();
