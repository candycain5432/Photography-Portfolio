/* ==========================================================================
   main.js: builds the page from js/frames.js (every photo, generated) and
   js/data.js (the words and captions), and runs the interactive bits:
   the viewfinder, the split-flap board, the scroll-through takeoff, the
   boarding passes, the filterable camera roll, and the photo viewer.
   ========================================================================== */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const S = window.SITE || {};
  const CAP = window.CAPTIONS || {};
  const RAW = window.FRAMES || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const t = s => esc(s).replace(/&#39;/g, "’");            // straight → curly apostrophes
  const pad = (n, w = 2) => String(n).padStart(w, "0");
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayLabel = d => d ? `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}` : "Undated";
  const hm = d => d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "--:--";
  const hms = d => d ? `${hm(d)}:${pad(d.getSeconds())}` : "--:--:--";
  const OTHER = new Set(["Mystery", "Unsorted", "Airfield ops"]);
  const NOT_AIRLINE = new Set([...OTHER, "General aviation"]);

  /* ---------- the photos ---------- */
  const FR = RAW.map(f => {
    const c = CAP[f.id] || {};
    const date = f.time ? new Date(f.time) : null;
    return {
      ...f, date,
      airline: (c.airline || "").trim() || "Unsorted",
      caption: (c.caption || "").trim() || `Frame ${f.file.replace(/\D/g, "") || f.file}`,
      phase: c.phase || "",
      pick: !!c.pick,
      s: `img/${f.shoot}/${f.file}-s.webp`,
      l: `img/${f.shoot}/${f.file}-l.webp`,
    };
  }).sort((a, b) => (a.date || 0) - (b.date || 0) || a.id.localeCompare(b.id));
  const byId = Object.fromEntries(FR.map(f => [f.id, f]));

  // Bursts: one plane going past, shot a few seconds apart. Frames join the burst
  // before them when they're the same day and airline and within BURST_GAP of it.
  const BURST_GAP = (S.burstGap ?? 8) * 1000;
  const burstOf = {};
  {
    let cur = [];
    FR.forEach((f, i) => {
      const p = FR[i - 1];
      const joins = p && f.date && p.date && p.shoot === f.shoot && p.airline === f.airline && f.date - p.date <= BURST_GAP;
      if (!joins) cur = [];
      cur.push(f);
      burstOf[f.id] = cur;
    });
  }

  const shoots = [];
  for (const f of FR) {
    let s = shoots.find(x => x.id === f.shoot);
    if (!s) shoots.push(s = { id: f.shoot, frames: [], meta: (S.shoots || {})[f.shoot] || {} });
    s.frames.push(f);
  }
  shoots.forEach(s => {
    const dated = s.frames.filter(f => f.date);
    s.start = dated[0]?.date || null;
    s.end = dated[dated.length - 1]?.date || null;
    s.label = dayLabel(s.start);
  });

  const airlines = [];
  for (const f of FR) {
    let a = airlines.find(x => x.name === f.airline);
    if (!a) airlines.push(a = { name: f.airline, frames: [] });
    a.frames.push(f);
  }
  airlines.sort((a, b) => OTHER.has(a.name) - OTHER.has(b.name) || b.frames.length - a.frames.length || a.name.localeCompare(b.name));
  const realAirlines = airlines.filter(a => !NOT_AIRLINE.has(a.name));
  const fill = s => String(s).replace("{frames}", FR.length).replace("{airlines}", realAirlines.length);

  /* ---------- links ---------- */
  const kofi = (S.socials || []).find(s => /ko-?fi/i.test(s.label))?.href;
  $$("[data-email]").forEach(a => {
    a.href = "mailto:" + S.email;
    if (a.hasAttribute("data-email-text")) a.textContent = S.email;
  });
  if (kofi) $$("[data-kofi]").forEach(a => { a.href = kofi; });
  if (S.home) $$("[data-home]").forEach(a => { a.href = S.home; });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- titles: split into letters that drop in and stretch on hover ---------- */
  function splitTitle(el) {
    let i = 0;
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(" ").map(w =>
      `<span class="word" aria-hidden="true">${[...w].map(c => `<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join("")}</span>`
    ).join(" ");
  }
  const dropIn = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); dropIn.unobserve(e.target); }
  }), { rootMargin: "0px 0px -12% 0px" });
  function stretchTitle(el) {
    splitTitle(el);
    if (!reduce) { el.classList.add("drop"); dropIn.observe(el); }
  }

  /* ======================================================================
     HERO
     ====================================================================== */
  const H = S.hero || {};
  $("#hello").textContent = H.hello || "";
  $("#statement").innerHTML = t(H.statement);
  $("#intro").innerHTML = t(H.intro);
  {
    const el = $("#lookup");
    const lines = H.title || ["Look", "up."];
    let i = 0;
    el.setAttribute("aria-label", lines.join(" "));
    el.innerHTML = lines.map((line, n) =>
      `<span class="line" aria-hidden="true">${[...line].map(c => `<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join("")}${
        n === lines.length - 1 ? `<span class="up-arr"><svg viewBox="0 0 20 32"><path d="M10 30C9 21 10.5 12 10 3"/><path d="M3 10c2.6-2.8 4.8-5.3 7-8 2.1 2.7 4.3 5.2 7 7.6"/></svg></span>` : ""}</span>`
    ).join("");
  }

  // stickers (drag them around)
  {
    const ul = $("#stickers");
    ul.innerHTML = (S.stickers || []).map(s => `<li class="sticker">${t(fill(s))}</li>`).join("");
    $$(".sticker", ul).forEach(st => {
      let sx, sy, ox = 0, oy = 0;
      st.addEventListener("pointerdown", e => {
        st.setPointerCapture(e.pointerId);
        sx = e.clientX - ox; sy = e.clientY - oy;
        st.classList.add("dragging");
      });
      st.addEventListener("pointermove", e => {
        if (!st.classList.contains("dragging")) return;
        ox = e.clientX - sx; oy = e.clientY - sy;
        st.style.setProperty("--dx", ox + "px");
        st.style.setProperty("--dy", oy + "px");
      });
      const up = () => st.classList.remove("dragging");
      st.addEventListener("pointerup", up);
      st.addEventListener("pointercancel", up);
    });
  }

  /* ---------- the viewfinder ----------
     Each shot: the shutter blacks out the screen, the new photo comes in blurred,
     the focus box hunts toward the plane and locks (orange), the photo sharpens,
     then it holds for a few seconds. Pressing the shutter skips ahead. */
  const vf = $("#vf"), vfImg = $("#vfImg"), vfAf = $("#vfAf");
  const heroFrames = (H.frames || [])
    .map(h => byId[h.id] && { ...byId[h.id], focus: h.focus || [0.5, 0.5] })
    .filter(Boolean);
  if (!heroFrames.length) FR.filter(f => f.pick && f.w > f.h).slice(0, 6).forEach(f => heroFrames.push({ ...f, focus: [0.5, 0.5] }));

  let shot = -1, token = 0, vfTimer = 0, vfVisible = true;
  const exposure = f => [f.shutter, f.aperture && "F" + f.aperture, f.iso && "ISO " + f.iso, f.focal && f.focal + "mm"].filter(Boolean).join("  ");
  const setAf = (x, y) => { vfAf.style.setProperty("--fx", x * 100 + "%"); vfAf.style.setProperty("--fy", y * 100 + "%"); };
  const preload = src => { const i = new Image(); i.src = src; return i.decode ? i.decode().catch(() => {}) : Promise.resolve(); };

  async function fire(next, first = false) {
    if (!heroFrames.length) return;
    clearTimeout(vfTimer);
    const my = ++token;
    const f = heroFrames[next];
    const [fx, fy] = f.focus;
    await preload(f.l);
    if (my !== token) return;

    if (!first) {
      vf.classList.remove("fire"); void vf.offsetWidth;
      vf.classList.add("fire");
      $("#shutter").classList.add("pressed");
      await wait(reduce ? 0 : 90);
      if (my !== token) return;
    }
    vf.classList.remove("locked");
    if (!reduce) vf.classList.add("hunting");
    vfImg.src = f.l;
    vfImg.alt = f.caption;
    shot = next;
    $("#vfTime").textContent = f.date ? `${hms(f.date)}.${pad(Math.floor(f.date.getMilliseconds() / 10))}` : "--:--:--";
    $("#vfExp").textContent = exposure(f) || f.airline.toUpperCase();
    $("#vfCount").textContent = `[${pad(next + 1)}/${pad(heroFrames.length)}]`;
    $("#vfCap").innerHTML = `${t(f.caption)} · ${esc(dayLabel(f.date))}`;
    $("#shutter").classList.remove("pressed");

    if (reduce) { setAf(fx, fy); vf.classList.add("locked"); return; }
    // hunt: overshoot to one side, then settle on the plane
    setAf(Math.min(.88, Math.max(.12, fx + (Math.random() - .5) * .34)), Math.min(.82, Math.max(.18, fy + (Math.random() - .5) * .3)));
    await wait(first ? 650 : 420);
    if (my !== token) return;
    setAf(fx, fy);
    await wait(520);
    if (my !== token) return;
    vf.classList.remove("hunting");
    vf.classList.add("locked");
    schedule();
  }
  function schedule() {
    clearTimeout(vfTimer);
    if (reduce || !vfVisible || document.hidden || heroFrames.length < 2) return;
    vfTimer = setTimeout(() => fire((shot + 1) % heroFrames.length), 3800);
  }
  $("#shutter").addEventListener("click", () => fire((shot + 1) % heroFrames.length));
  $("#vfOpen").addEventListener("click", () => {
    const f = heroFrames[shot];
    if (f) openViewer(FR, FR.indexOf(byId[f.id]));
  });
  new IntersectionObserver(([e]) => {
    vfVisible = e.isIntersecting;
    vfVisible ? schedule() : clearTimeout(vfTimer);
  }, { threshold: .35 }).observe(vf);
  document.addEventListener("visibilitychange", () => document.hidden ? clearTimeout(vfTimer) : schedule());
  fire(0, true);

  /* ---------- marquee: every airline spotted ---------- */
  {
    const names = airlines.filter(a => !OTHER.has(a.name)).map(a => a.name === "General aviation" ? "Pilatus PC-12" : a.name);
    const plane = `<svg viewBox="0 0 24 24"><use href="#plane"/></svg>`;
    const run = names.map(n => `<span>${t(n)}</span>${plane}`).join("");
    $("#marquee").innerHTML = run + run;
  }

  /* ======================================================================
     SPOTTED: the split-flap board
     ====================================================================== */
  const REMARK = {
    takeoff: ["Departed", "dep"], climb: ["Departed", "dep"], landing: ["Landed", "arr"],
    taxi: ["Taxiing", "taxi"], close: ["Up close", "close"],
  };
  function remarkFor(a) {
    if (a.name === "Mystery" || a.name === "Unsorted") return ["Unknown", "unk"];
    if (a.name === "Airfield ops") return ["On field", "taxi"];
    const tally = {};
    a.frames.forEach(f => { const r = REMARK[f.phase]; if (r) tally[r[0]] = (tally[r[0]] || 0) + 1; });
    const top = Object.entries(tally).sort((x, y) => y[1] - x[1])[0];
    return top ? Object.values(REMARK).find(r => r[0] === top[0]) : ["Spotted", "dep"];
  }
  const COLS = { seen: 9, air: 19, n: 3, rem: 8 };
  const flapHTML = (text, width) => {
    const s = text.toUpperCase().padEnd(width).slice(0, width);
    return `<span class="flaps">${[...s].map(c => `<span class="flap${c === " " ? " sp" : ""}" data-c="${esc(c)}">${c === " " ? "" : esc(c)}</span>`).join("")}</span>`;
  };
  {
    $("#fidsRows").innerHTML = airlines.map(a => {
      const first = a.frames.find(f => f.date)?.date;
      const seen = first ? `${WD[first.getDay()]} ${hm(first)}` : "";
      const [rem, cls] = remarkFor(a);
      const n = a.frames.length;
      return `<li><button class="fids-row" type="button" data-airline="${esc(a.name)}"
        aria-label="${esc(a.name)}: ${n} frame${n === 1 ? "" : "s"}, ${rem.toLowerCase()}. Show these photos.">
        <span class="c-seen" aria-hidden="true">${flapHTML(seen, COLS.seen)}</span>
        <span class="c-air" aria-hidden="true">${flapHTML(a.name, COLS.air)}</span>
        <span class="c-n" aria-hidden="true">${flapHTML(String(n).padStart(3), COLS.n)}</span>
        <span class="c-rem rem-${cls}" aria-hidden="true">${flapHTML(rem, COLS.rem)}</span>
      </button></li>`;
    }).join("");
    $("#fidsRows").addEventListener("click", e => {
      const b = e.target.closest("[data-airline]");
      if (!b) return;
      setFilter({ airline: b.dataset.airline, shoot: "all", picks: false });
      $("#frames").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });

    // flip every character through random ones before it settles, row by row
    const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const flip = () => {
      const flaps = $$(".fids-row").flatMap((row, r) => $$(".flap", row).map((el, i) => ({ el, left: 3 + r * 2 + (i % 19) * .6 + Math.random() * 6 })));
      flaps.forEach(f => { if (f.el.dataset.c !== " ") f.el.classList.add("spin"); });
      let frame = 0;
      const tick = () => {
        frame++;
        let busy = false;
        for (const f of flaps) {
          if (f.done) continue;
          if (frame >= f.left || f.el.dataset.c === " ") {
            f.el.textContent = f.el.dataset.c === " " ? "" : f.el.dataset.c;
            f.el.classList.remove("spin"); f.done = true;
          } else { f.el.textContent = CH[Math.random() * CH.length | 0]; busy = true; }
        }
        if (busy) setTimeout(tick, 55);
      };
      tick();
    };
    if (!reduce) {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); flip(); } }, { threshold: .25 });
      io.observe($(".fids"));
    }
    // line the header labels up with the flap columns underneath
    const syncHead = () => {
      const row = $(".fids-row");
      if (!row) return;
      const cols = [...row.children].filter(c => getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().width + "px");
      $(".fids-head").style.gridTemplateColumns = cols.join(" ");
    };
    syncHead();
    new ResizeObserver(syncHead).observe($(".fids"));
    document.fonts?.ready.then(syncHead);
    const clock = () => { $("#fidsClock").textContent = `${S.airport || "RDU"}  ${hm(new Date())}`; };
    clock(); setInterval(clock, 20000);
  }

  /* ======================================================================
     TAKEOFF: scroll through one departure
     ====================================================================== */
  const seq = (() => {
    const Q = S.sequence || {};
    const frames = (Q.frames || []).map(x => byId[x.id] && { ...byId[x.id], label: x.label }).filter(Boolean);
    const sec = $("#takeoff");
    if (frames.length < 2) { sec.hidden = true; return null; }
    const t0 = frames[0].date?.getTime() ?? 0;
    const times = frames.map(f => ((f.date?.getTime() ?? t0) - t0) / 1000);
    const total = times[times.length - 1] || 1;
    $("#seqNote").textContent = Q.note || "";
    $("#takeoff-h").innerHTML = t(Q.title || "{seconds} seconds").replace("{seconds}", `<span class="num">${total.toFixed(2)}</span>`);
    $("#seqCopy").innerHTML = t(Q.text);
    $("#seqFrames").innerHTML = frames.map((f, i) =>
      `<img src="${f.l}" alt="${esc(f.caption)}" width="${f.w}" height="${f.h}" decoding="async" ${i ? 'loading="lazy"' : ""}>`).join("");
    $("#seqLine").insertAdjacentHTML("afterbegin", times.map(s => `<span class="seq-key" style="left:${(s / total) * 100}%"></span>`).join(""));
    const imgs = $$("#seqFrames img"), keys = $$(".seq-key");
    let cur = -1;
    const show = i => {
      if (i === cur) return;
      const flash = cur !== -1;
      cur = i;
      imgs.forEach((im, k) => im.classList.toggle("on", k === i));
      keys.forEach((k, n) => k.classList.toggle("on", n <= i));
      $("#seqT").textContent = `T+${times[i].toFixed(2)}s`;
      $("#seqLabel").textContent = frames[i].label || "";
      $("#seqN").textContent = `FRAME ${i + 1}/${frames.length}`;
      $("#seqHead").style.setProperty("--at", (times[i] / total) * 100 + "%");
      if (flash && !reduce) { const st = $("#seqFrames"); st.classList.remove("flash"); void st.offsetWidth; st.classList.add("flash"); }
    };
    show(0);
    $("#seqFrames").addEventListener("click", () => openViewer(frames, cur));
    // The section pins for a short stretch (CSS sizes it from --frames) and
    // scrolling through that stretch plays the frames. If it's too short to pin,
    // the frames play while the photo scrolls past instead.
    sec.style.setProperty("--frames", frames.length);
    const stage = $(".seq-stage");
    return () => {
      const pin = sec.offsetHeight - innerHeight;
      let p;
      if (pin > 40) p = -sec.getBoundingClientRect().top / pin;
      else {
        const r = stage.getBoundingClientRect();
        const start = innerHeight - r.height * .7, end = ($("#nav")?.offsetHeight || 0) - r.height * .2;
        p = (start - r.top) / Math.max(1, start - end);
      }
      p = Math.min(1, Math.max(0, p));
      show(Math.min(frames.length - 1, Math.floor(p * frames.length)));
    };
  })();

  /* ======================================================================
     DAYS: a boarding pass for each day out
     ====================================================================== */
  function barcode(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
    const stops = [];
    let x = 0;
    while (x < 100) {
      const bar = 0.6 + rnd() * 2.4, gap = 0.6 + rnd() * 2;
      stops.push(`var(--ink) ${x.toFixed(2)}% ${(x + bar).toFixed(2)}%`, `transparent ${(x + bar).toFixed(2)}% ${(x + bar + gap).toFixed(2)}%`);
      x += bar + gap;
    }
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  }
  {
    const mins = s => s.start && s.end ? Math.round((s.end - s.start) / 60000) : 0;
    $("#daysNote").textContent = `${shoots.length === 2 ? "two" : shoots.length} afternoon${shoots.length === 1 ? "" : "s"}, ${FR.length} frames`;
    $("#passes").innerHTML = shoots.map((s, k) => {
      const m = s.meta;
      const year = s.start ? s.start.getFullYear() : "";
      const nAir = new Set(s.frames.map(f => f.airline).filter(a => !NOT_AIRLINE.has(a))).size;
      const land = s.frames.filter(f => f.w > f.h);
      const picks = land.filter(f => f.pick);
      const pool = picks.length >= 4 ? picks : [...picks, ...land.filter(f => !f.pick)];
      const chosen = [0, 1, 2, 3].map(i => pool[Math.floor(i * pool.length / 4)]).filter(Boolean);
      const field = (k2, v) => v ? `<div><dt>${k2}</dt><dd>${t(v)}</dd></div>` : "";
      return `<article class="day">
        <div class="pass">
          <div class="pass-main">
            <div class="pass-band"><span>Boarding pass<span class="opt"> · Spotter class</span></span><span>Day ${pad(k + 1)}</span></div>
            <div class="pass-route">
              <div class="pass-code">${esc(S.airport || "RDU")}<small>The fence</small></div>
              <div class="pass-path"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#plane"/></svg></div>
              <div class="pass-code">SKY<small>Anywhere</small></div>
            </div>
            <h3 class="pass-title">${t(m.title || s.label)}</h3>
            ${m.text ? `<p class="pass-text">${t(m.text)}</p>` : ""}
            <dl class="pass-fields">
              ${field("Date", s.start ? `${dayLabel(s.start)} ${year}` : "")}
              ${field("Time", s.start ? `${hm(s.start)}–${hm(s.end)}` : "")}
              ${field("Frames", String(s.frames.length))}
              ${field("Sky", m.sky)}
            </dl>
            <button class="btn btn-ink btn-sm pass-go" type="button" data-shoot="${esc(s.id)}">See all ${s.frames.length} frames <span aria-hidden="true">→</span></button>
          </div>
          <div class="pass-stub">
            <dl class="stub-list">
              <div class="stub-field"><dt>Gate</dt><dd>the fence</dd></div>
              <div class="stub-field"><dt>Seat</dt><dd>300mm</dd></div>
              <div class="stub-field"><dt>${mins(s) ? "Block time" : "Airlines"}</dt><dd>${mins(s) ? `${Math.floor(mins(s) / 60) ? Math.floor(mins(s) / 60) + "h " : ""}${mins(s) % 60}m` : nAir}</dd></div>
            </dl>
            <div class="barcode" style="--bars:${barcode(s.id)}" aria-hidden="true"></div>
          </div>
        </div>
        <div class="day-picks">${chosen.map(f => `<figure class="snap">
            <a href="${f.l}" data-open="${esc(f.id)}"><img src="${f.s}" alt="${esc(f.caption)}" width="${f.w}" height="${f.h}" loading="lazy" decoding="async"></a>
            <figcaption>${t(f.caption)}</figcaption>
          </figure>`).join("")}</div>
      </article>`;
    }).join("");
    $("#passes").addEventListener("click", e => {
      const go = e.target.closest("[data-shoot]");
      if (go) {
        setFilter({ shoot: go.dataset.shoot, airline: "all", picks: false });
        $("#frames").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        return;
      }
      const a = e.target.closest("[data-open]");
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        const f = byId[a.dataset.open];
        const list = FR.filter(x => x.shoot === f.shoot);
        openViewer(list, list.indexOf(f));
      }
    });
  }

  /* ======================================================================
     FRAMES: the camera roll, in justified rows, grouped by day
     ====================================================================== */
  const state = { shoot: "all", airline: "all", picks: false, stack: true };
  let shown = [];
  const filtered = o => FR.filter(f =>
    (o.shoot === "all" || f.shoot === o.shoot) && (o.airline === "all" || f.airline === o.airline) && (!o.picks || f.pick));
  // Group a list into tiles: runs of frames from the same burst become one stack,
  // with a favorite (or the middle frame) on top.
  function stack(list, on) {
    const out = [];
    for (const f of list) {
      const last = out[out.length - 1];
      if (on && last && burstOf[last.frames[0].id] === burstOf[f.id]) last.frames.push(f);
      else out.push({ frames: [f] });
    }
    out.forEach(s => { s.cover = s.frames.find(f => f.pick) || s.frames[(s.frames.length - 1) >> 1]; });
    return out;
  }
  const tiles = new Map();
  function tileFor(item) {
    const f = item.cover, n = item.frames.length;
    const key = n > 1 ? `${item.frames[0].id}+${n}` : f.id;
    if (tiles.has(key)) return tiles.get(key);
    const a = document.createElement("a");
    a.className = "tile" + (n > 1 ? " tile--stack" : "");
    a.href = f.l;
    a.dataset.start = item.frames[0].id;
    const secs = n > 1 && item.frames[n - 1].date && item.frames[0].date ? (item.frames[n - 1].date - item.frames[0].date) / 1000 : 0;
    if (n > 1) a.setAttribute("aria-label", `${f.caption}: a burst of ${n} frames`);
    a.innerHTML = `<img src="${f.s}" alt="${esc(f.caption)}" width="${Math.round(f.w * .4)}" height="${Math.round(f.h * .4)}" loading="lazy" decoding="async" class="loading">` +
      `<span class="tile-cap" aria-hidden="true">${t(f.caption)}</span>` +
      (item.frames.some(x => x.pick) ? `<span class="star" title="One of my favorites" aria-label="Favorite">★</span>` : "") +
      (n > 1 ? `<span class="burst-badge" aria-hidden="true" title="${n} frames in ${secs.toFixed(1)} seconds"><svg viewBox="0 0 16 16"><rect x="5" y="1.5" width="9.5" height="9.5" rx="1.5"/><rect x="1.5" y="5" width="9.5" height="9.5" rx="1.5"/></svg>${n}</span>` : "");
    const img = a.firstChild;
    const done = () => img.classList.remove("loading");
    if (img.complete) done(); else { img.addEventListener("load", done); img.addEventListener("error", done); }
    tiles.set(key, a);
    return a;
  }

  function chips() {
    const count = o => filtered(o).length;
    const chip = (attrs, label, n, pressed, cls = "") =>
      `<button class="chip ${cls}" type="button" ${attrs} aria-pressed="${pressed}">${label}${n === "" ? "" : `<span class="n">${n}</span>`}</button>`;
    const nStacks = stack(filtered(state), true).filter(s => s.frames.length > 1).length;
    $("#shootChips").innerHTML =
      chip(`data-k="shoot" data-v="all"`, "All days", count({ ...state, shoot: "all" }), state.shoot === "all") +
      shoots.map(s => chip(`data-k="shoot" data-v="${esc(s.id)}"`, esc(s.label), count({ ...state, shoot: s.id }), state.shoot === s.id)).join("") +
      chip(`data-k="picks"`, "★ Picks", count({ ...state, picks: true }), state.picks, "chip--star") +
      (nStacks ? chip(`data-k="stack" title="Show each burst of frames as one stack"`, "Stack bursts", nStacks, state.stack, "chip--stack") : "");
    $("#airChips").innerHTML =
      chip(`data-k="airline" data-v="all"`, "All airlines", count({ ...state, airline: "all" }), state.airline === "all") +
      airlines.map(a => chip(`data-k="airline" data-v="${esc(a.name)}"`, t(a.name), count({ ...state, airline: a.name }), state.airline === a.name)).join("");
  }
  $(".filters").addEventListener("click", e => {
    const c = e.target.closest(".chip");
    if (!c) return;
    const k = c.dataset.k;
    if (k === "picks") setFilter({ picks: !state.picks });
    else if (k === "stack") setFilter({ stack: !state.stack });
    else setFilter({ [k]: c.dataset.v });
  });
  $("#reset").addEventListener("click", () => setFilter({ shoot: "all", airline: "all", picks: false }));

  function setFilter(next) {
    Object.assign(state, next);
    chips();
    render();
  }

  let lastW = 0;
  function render() {
    shown = filtered(state);
    const parts = [];
    if (state.picks) parts.push("my favorite");
    if (state.airline !== "all") parts.push(state.airline);
    const what = `${shown.length} ${parts.join(" ")}${parts.length ? " " : ""}frame${shown.length === 1 ? "" : "s"}`;
    const when = state.shoot !== "all" ? ` from ${shoots.find(s => s.id === state.shoot)?.label}` : "";
    $("#showing").textContent = shown.length === FR.length ? `Showing all ${FR.length} frames ↓` : `Showing ${what}${when} ↓`;
    $("#empty").hidden = shown.length > 0;

    const gal = $("#gallery");
    gal.textContent = "";
    for (const s of shoots) {
      const list = shown.filter(f => f.shoot === s.id);
      if (!list.length) continue;
      const g = document.createElement("div");
      g.className = "group";
      g._items = stack(list, state.stack);
      g.innerHTML = `<p class="group-head"><span class="group-date">${esc(s.start ? `${dayLabel(s.start)} ${s.start.getFullYear()}` : s.label)}</span>` +
        `${s.meta.title ? `<span class="group-title">${t(s.meta.title)}</span>` : ""}<span class="group-n">${list.length} frame${list.length === 1 ? "" : "s"}</span></p><div class="rows"></div>`;
      gal.append(g);
    }
    layout(true);
  }

  // Justified rows: fill each row edge to edge at roughly the same height,
  // so tall and wide photos both keep their shape.
  function layout(force) {
    const gal = $("#gallery");
    const W = gal.clientWidth;
    if (!force && W === lastW) return;
    lastW = W;
    const gap = W < 600 ? 6 : 10;
    const target = W < 600 ? 128 : W < 1000 ? 190 : 245;
    gal.style.setProperty("--gap", gap + "px");
    for (const g of gal.children) {
      const rowsEl = g.querySelector(".rows");
      rowsEl.textContent = "";
      let row = [], sum = 0;
      const flush = (full) => {
        const el = document.createElement("div");
        el.className = "row";
        const h = full ? (W - gap * (row.length - 1)) / sum : target;
        el.style.height = h + "px";
        for (const item of row) {
          const tile = tileFor(item);
          const ar = item.cover.w / item.cover.h;
          tile.style.flex = full ? `${ar} 1 0` : "none";
          tile.style.width = full ? "0" : ar * h + "px";
          tile.style.height = "100%";
          el.append(tile);
        }
        rowsEl.append(el);
        row = []; sum = 0;
      };
      for (const item of g._items) {
        row.push(item); sum += item.cover.w / item.cover.h;
        if (sum * target + gap * (row.length - 1) >= W) flush(true);
      }
      if (row.length) flush(sum * target + gap * (row.length - 1) >= W * .82);
    }
  }
  let rz;
  new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => layout(false)); }).observe($("#gallery"));
  $("#gallery").addEventListener("click", e => {
    const a = e.target.closest(".tile");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    // a stack opens at its first frame, so Next plays the burst in order
    openViewer(shown, shown.indexOf(byId[a.dataset.start]));
  });
  setFilter({});

  /* ======================================================================
     ABOUT
     ====================================================================== */
  $("#aboutText").innerHTML = (S.about || []).map(p => `<p>${t(p)}</p>`).join("");
  $("#next").innerHTML = t(S.next);
  $("#contactText").innerHTML = t(S.contact);
  $("#gear").innerHTML = (S.gear || []).map(g => `<li>${t(g.name)}<span>${t(g.note)}</span></li>`).join("");
  $("#socials").innerHTML = (S.socials || []).map(s => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${t(s.label)}</a></li>`).join("");
  {
    // the busiest minute of spotting
    const perMin = {};
    FR.forEach(f => { if (f.date) { const k = f.shoot + " " + hm(f.date); (perMin[k] ||= []).push(f); } });
    const busy = Object.entries(perMin).sort((a, b) => b[1].length - a[1].length)[0];
    const mystery = airlines.find(a => a.name === "Mystery")?.frames.length || 0;
    const busyAir = busy ? Object.entries(busy[1].reduce((m, f) => (m[f.airline] = (m[f.airline] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1])[0][0] : "";
    const stats = [
      ["Frames", FR.length, `${shoots.length} afternoon${shoots.length === 1 ? "" : "s"} at ${S.airport || "RDU"}`],
      ["Airlines", realAirlines.length, "plus a PC-12 and a couple of bizjets"],
      busy && ["Busiest minute", busy[0].split(" ")[1], `${busy[1].length} frames of ${busyAir === "General aviation" ? "one PC-12" : busyAir}`],
      mystery
        ? ["Mystery jets", mystery, `know what they are? <a href="#contact">tell me</a>`]
        : realAirlines[0] && ["Most spotted", realAirlines[0].name, `${realAirlines[0].frames.length} frames, more than anyone else`],
    ].filter(Boolean);
    $("#stats").innerHTML = stats.map(([l, v, n]) =>
      `<li class="stat"><p class="stat-label">${l}</p><p class="stat-v">${esc(v)}</p><p class="stat-note">${n.includes("<a") ? n : t(n)}</p></li>`).join("");
  }

  /* ======================================================================
     VIEWER
     ====================================================================== */
  const dlg = $("#viewer"), vImg = $("#viewerImg");
  let vList = [], vIdx = 0;
  const camName = c => (c || "").replace(/^Canon EOS REBEL/i, "Canon Rebel").replace(/^Canon EOS /i, "Canon ");
  function vShow() {
    const f = vList[vIdx];
    if (!f) return;
    vImg.classList.add("loading");
    vImg.onload = () => vImg.classList.remove("loading");
    vImg.src = f.l;
    vImg.alt = f.caption;
    $("#viewerCap").innerHTML = t(f.caption);
    $("#viewerCount").textContent = `${vIdx + 1} / ${vList.length}`;
    const meta = [
      f.airline !== "Unsorted" && f.airline,
      f.date && `${dayLabel(f.date)} ${f.date.getFullYear()}`,
      f.date && hms(f.date),
      camName(f.camera), f.focal && f.focal + "mm", f.aperture && "f/" + f.aperture, f.shutter, f.iso && "ISO " + f.iso,
    ].filter(Boolean);
    $("#viewerMeta").innerHTML = meta.map(m => `<span>${esc(m)}</span>`).join("");
    showBurst(f);
    showPrint(f);
    [vList[vIdx + 1], vList[vIdx - 1]].forEach(n => { if (n) new Image().src = n.l; });
    history.replaceState(null, "", "#photo=" + f.id);
  }
  function openViewer(list, i) {
    if (!list.length || i < 0) return;
    vList = list; vIdx = i;
    vShow();
    if (!dlg.open) dlg.showModal();
  }
  const step = d => { stopPlay(); vIdx = (vIdx + d + vList.length) % vList.length; vShow(); };
  dlg.addEventListener("click", e => {
    const b = e.target.closest("[data-step]");
    if (b) return step(+b.dataset.step);
    const j = e.target.closest("[data-jump]");
    if (j) { stopPlay(); vIdx = vList.indexOf(byId[j.dataset.jump]); vShow(); return; }
    if (e.target.closest("#burstPlay")) return playing ? stopPlay() : play();
    if (e.target.closest("[data-close]") || e.target === $("#viewerStage")) dlg.close();
  });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  dlg.addEventListener("close", () => { stopPlay(); history.replaceState(null, "", location.pathname + location.search); });

  // The burst strip: every frame of this plane pass, with the seconds between them,
  // and a Play button that runs through them at the real spacing.
  const burstEl = $("#viewerBurst");
  let playing = null;
  function burstHere(f) {
    const inList = new Set(vList);
    return burstOf[f.id].filter(x => inList.has(x));
  }
  function showBurst(f) {
    const b = burstHere(f);
    burstEl.hidden = b.length < 2;
    if (b.length < 2) return;
    const t0 = b[0].date, k = b.indexOf(f);
    const at = x => x.date && t0 ? (x.date - t0) / 1000 : 0;
    $("#burstLabel").innerHTML = `Burst <b>${k + 1}/${b.length}</b> · ${at(b[b.length - 1]).toFixed(1)}s`;
    const key = b.map(x => x.id).join();
    const strip = $("#burstStrip");
    if (strip.dataset.key !== key) {
      strip.dataset.key = key;
      strip.innerHTML = b.map(x => `<button class="burst-thumb" type="button" data-jump="${esc(x.id)}" aria-label="Frame at plus ${at(x).toFixed(1)} seconds">` +
        `<img src="${x.s}" alt="" decoding="async"><span>+${at(x).toFixed(1)}s</span></button>`).join("");
    }
    $$(".burst-thumb", strip).forEach((el, n) => el.toggleAttribute("aria-current", n === k));
    $$(".burst-thumb", strip)[k]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function play() {
    const b = burstHere(vList[vIdx]);
    if (b.length < 2) return;
    let k = b.indexOf(vList[vIdx]);
    if (k === b.length - 1) { k = 0; vIdx = vList.indexOf(b[0]); vShow(); }
    // preload the whole burst so it plays smoothly
    b.forEach(x => { new Image().src = x.l; });
    $("#burstPlay").innerHTML = `<span aria-hidden="true">❚❚</span> Pause`;
    const next = () => {
      if (k >= b.length - 1) return stopPlay();
      const gap = b[k + 1].date && b[k].date ? b[k + 1].date - b[k].date : 600;
      playing = setTimeout(() => { k++; vIdx = vList.indexOf(b[k]); vShow(); next(); }, Math.min(900, Math.max(260, gap)));
    };
    playing = -1;
    next();
  }
  function stopPlay() {
    if (playing === null) return;
    clearTimeout(playing);
    playing = null;
    $("#burstPlay").innerHTML = `<span aria-hidden="true">▶</span> Play`;
  }

  // Favorites get a "want a print?" link that starts an email about that photo.
  function showPrint(f) {
    const P = S.prints;
    const on = P && S.email && (f.pick || P.picksOnly === false);
    $("#viewerPrint").hidden = !on;
    if (!on) return;
    const link = `${location.origin}${location.pathname}#photo=${f.id}`;
    const fillP = s => String(s || "").replaceAll("{caption}", f.caption).replaceAll("{link}", link).replaceAll("{id}", f.id);
    const a = $("#viewerPrintLink");
    a.innerHTML = `${t(P.text || "Want this one on your wall? Ask me about a print")} <span aria-hidden="true">→</span>`;
    a.href = `mailto:${S.email}?subject=${encodeURIComponent(fillP(P.subject || "Print: {caption}"))}&body=${encodeURIComponent(fillP(P.body || "{link}"))}`;
  }
  {
    let x0 = null;
    const st = $("#viewerStage");
    st.addEventListener("pointerdown", e => { x0 = e.clientX; });
    st.addEventListener("pointerup", e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  }
  // a shared link straight to one photo
  {
    const m = location.hash.match(/^#photo=(.+)$/);
    const f = m && byId[decodeURIComponent(m[1])];
    if (f) openViewer(FR, FR.indexOf(f));
  }

  /* ======================================================================
     Scroll: nav highlight, the little plane, the takeoff
     ====================================================================== */
  $$("[data-stretch]").forEach(stretchTitle);
  const sections = ["top", "board", "takeoff", "days", "frames", "about", "contact"].map(id => document.getElementById(id)).filter(Boolean);
  const labels = { top: "Gate", board: "Spotted", takeoff: "Takeoff", days: "Days", frames: "Frames", about: "About", contact: "Say hi" };
  const navLinks = $$(".nav-links a");
  const stopsEl = $("#flightStops");
  stopsEl.innerHTML = sections.map(s => `<li>${labels[s.id]}</li>`).join("");
  const stopLis = $$("li", stopsEl);
  // Each stop sits where the plane will be when that section reaches the top of the
  // screen, so the plane passes over a dot exactly as you arrive at that section.
  const flight = $(".flight"), flightPlane = $("#flightPlane");
  const PLANE = 24;
  let stopAt = [];
  const scrollMax = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  function placeStops() {
    const max = scrollMax();
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    stopAt = sections.map(s => Math.min(1, Math.max(0, (s.getBoundingClientRect().top + scrollY - pad) / max)));
    stopAt.forEach((r, i) => { stopLis[i].style.top = `calc(${r} * (100% - ${PLANE}px) + ${PLANE / 2}px)`; });
  }
  let ticking = false;
  function onScroll() {
    ticking = false;
    const p = Math.min(1, scrollY / scrollMax());
    // the flight path is position: fixed, so check it's actually shown (wide screens only)
    if (getComputedStyle(flight).display !== "none") {
      flightPlane.style.setProperty("--y", p * (flight.clientHeight - PLANE) + "px");
      stopLis.forEach((li, i) => li.classList.toggle("passed", p >= stopAt[i] - .002));
    }
    let cur = "";
    for (const s of sections) if (s.getBoundingClientRect().top <= innerHeight * .35) cur = s.id;
    navLinks.forEach(a => a.getAttribute("href") === "#" + cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    if (seq) seq();
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  // the page changes height as photos load and filters change, so re-place the stops
  let rp;
  new ResizeObserver(() => { cancelAnimationFrame(rp); rp = requestAnimationFrame(() => { placeStops(); onScroll(); }); }).observe(document.body);
  addEventListener("resize", () => { placeStops(); onScroll(); });
  placeStops(); onScroll();
})();
