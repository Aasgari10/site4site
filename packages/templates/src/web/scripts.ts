// The few small scripts a template may run on its published pages. Published sites allow no other
// script: each of these is listed in the page's Content-Security-Policy by its SHA-256 hash, so only
// this exact text can run (never anything from user content). Each one is the body of a function of
// `document`: the published page runs it on its document, the editor's preview on the preview frame.
// Plain ES2017, written to be safe to run again (every element it sets up is marked once).

/** Tanin (music studio): the hero's song player, and studio tabs that follow the pointer. */
export const TANIN_SCRIPT = `
var ltr = !!document.querySelector('.w-page[dir="ltr"]'); // an English site shows Latin digits
  var fa = function (n) { return ltr ? String(n) : String(n).replace(/\\d/g, function (d) { return "\\u06f0\\u06f1\\u06f2\\u06f3\\u06f4\\u06f5\\u06f6\\u06f7\\u06f8\\u06f9"[d]; }); };
var time = function (s) { s = Math.max(0, Math.floor(s || 0)); return fa(String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0")); };
document.querySelectorAll("[data-tn-player]").forEach(function (box) {
  if (box.getAttribute("data-on")) return;
  box.setAttribute("data-on", "1");
  var audio = box.querySelector("audio");
  if (!audio) return;
  var cur = box.querySelector("[data-cur]"), dur = box.querySelector("[data-dur]"), bar = box.querySelector("[data-bar]"), fill = box.querySelector("[data-fill]");
  box.classList.add("js");
  var draw = function () {
    var d = audio.duration || 0;
    if (dur && d) dur.textContent = time(d);
    if (cur) cur.textContent = time(audio.currentTime);
    if (fill) fill.style.width = (d ? (audio.currentTime / d) * 100 : 0) + "%";
  };
  audio.addEventListener("loadedmetadata", draw);
  audio.addEventListener("timeupdate", draw);
  audio.addEventListener("play", function () { box.classList.add("playing"); });
  audio.addEventListener("pause", function () { box.classList.remove("playing"); });
  audio.addEventListener("ended", function () { box.classList.remove("playing"); audio.currentTime = 0; draw(); });
  box.querySelectorAll("[data-act]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var act = b.getAttribute("data-act");
      if (act === "play") { if (audio.paused) audio.play(); else audio.pause(); }
      else audio.currentTime = Math.max(0, Math.min((audio.duration || 0) - 0.1, audio.currentTime + (act === "fwd" ? 10 : -10)));
    });
  });
  if (bar) bar.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    var r = bar.getBoundingClientRect();
    // Right to left: the start of the song is at the right end of the bar.
    var at = (r.right - e.clientX) / r.width;
    if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, at)) * audio.duration;
  });
  if (audio.readyState >= 1) draw();
});
document.querySelectorAll("[data-tn-snap]").forEach(function (row) {
  if (row.getAttribute("data-on")) return;
  row.setAttribute("data-on", "1");
  var dots = row.parentElement && row.parentElement.querySelector("[data-tn-dots]");
  if (!dots) return;
  var marks = Array.prototype.slice.call(dots.children);
  var items = Array.prototype.slice.call(row.children);
  var show = function () {
    var mid = row.getBoundingClientRect().left + row.clientWidth / 2, best = 0, gap = Infinity;
    items.forEach(function (el, i) { var r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < gap) { gap = d; best = i; } });
    marks.forEach(function (m, i) { m.classList.toggle("on", i === best); });
  };
  row.addEventListener("scroll", function () { window.requestAnimationFrame(show); }, { passive: true });
  marks.forEach(function (m, i) {
    m.addEventListener("click", function () { if (items[i]) items[i].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); });
  });
  show();
});
document.querySelectorAll(".tn-tab-list label[for]").forEach(function (label) {
  if (label.getAttribute("data-on")) return;
  label.setAttribute("data-on", "1");
  label.addEventListener("mouseenter", function () {
    var radio = document.querySelector("#" + label.getAttribute("for"));
    if (radio) radio.checked = true;
  });
});
`;

/** Barg (bookshop): the arrows beside a sideways row (authors, reviews) move it by about one view. */
export const BARG_SCRIPT = `
document.querySelectorAll("[data-brg-car]").forEach(function (car) {
  if (car.getAttribute("data-on")) return;
  car.setAttribute("data-on", "1");
  var row = car.querySelector("[data-brg-row]");
  if (!row) return;
  var rtl = getComputedStyle(row).direction === "rtl";
  var move = function (dir) {
    var step = Math.max(160, row.clientWidth * 0.8) * dir;
    row.scrollBy({ left: rtl ? -step : step, behavior: "smooth" });
  };
  // Arrows are hidden while the whole row fits.
  var fit = function () { car.classList.toggle("fits", row.scrollWidth <= row.clientWidth + 2); };
  fit();
  window.addEventListener("resize", fit);
  var prev = car.querySelector("[data-brg-prev]"), next = car.querySelector("[data-brg-next]");
  if (prev) prev.addEventListener("click", function (e) { e.preventDefault(); move(-1); });
  if (next) next.addEventListener("click", function (e) { e.preventDefault(); move(1); });
});
`;

/**
 * Tanoor (pizza place): the film of a slice being lifted starts when a pizza's details open; the table
 * always turns the short way round; a finger drawn sideways over it brings the next or previous pizza.
 */
export const PIZZA_WHEEL_SCRIPT = `
document.querySelectorAll(".pt-wheel").forEach(function (box) {
  if (box.getAttribute("data-on")) return;
  box.setAttribute("data-on", "1");
  var timer;
  var table = box.querySelector(".pt-wheel-table"), n = box.querySelectorAll(".pt-wheel-pizza").length, step = 360 / n, lap = 0, last = 1;
  // the table's angle for a pizza, as the page's own rules have it: between half a turn back and half a turn on
  var angle = function (k) {
    var phone = box.clientWidth <= 820;
    var target = phone ? 90 : getComputedStyle(box).direction === "rtl" ? -60 : -120;
    return ((((target + 90 + step / 2 - (k - 1) * step) % 360) + 540) % 360) - 180;
  };
  var chosen = function () { var r = box.querySelector(".pt-wh-radio:checked"), m = r && /^pt-wh-(d?)([0-9]+)$/.exec(r.id); return m ? { k: +m[2], details: !!m[1] } : { k: 0 }; };
  last = chosen().k || 1;
  box.addEventListener("change", function (e) {
    var m = /^pt-wh-(d?)([0-9]+)$/.exec((e.target && e.target.id) || "");
    if (!m) return;
    if (+m[2]) {
      var go = angle(+m[2]) - angle(last);
      lap += go > 180.5 ? -1 : go < -180.5 ? 1 : 0;
      table.style.setProperty("--lap", lap);
      last = +m[2];
    }
    clearTimeout(timer);
    box.querySelectorAll(".pt-wheel-film").forEach(function (film) {
      film.classList.remove("go");
      film.querySelector("video").pause();
    });
    var film = box.querySelector('.pt-wheel-film[data-k="' + m[2] + '"]');
    if (!film) return;
    var video = film.querySelector("video");
    video.muted = true;
    video.preload = "auto";
    if (!m[1]) { if (video.readyState === 0) video.load(); return; }
    // the table needs a moment to bring the pizza close
    timer = setTimeout(function () {
      video.currentTime = 0;
      film.classList.add("go");
      var started = video.play();
      if (started) started.catch(function () { film.classList.remove("go"); });
    }, 1250);
  });
  var from = null, turned = 0;
  var drop = function () { from = null; box.classList.remove("dragging"); table.style.setProperty("--drag", "0deg"); };
  box.addEventListener("touchstart", function (e) {
    var now = chosen();
    if (e.touches.length !== 1 || !now.k || !e.target.closest(".pt-wheel-stage")) { if (from) drop(); return; }
    from = { x: e.touches[0].clientX, y: e.touches[0].clientY, k: now.k, details: now.details, at: Date.now(), side: 0 };
    turned = 0;
  }, { passive: true });
  box.addEventListener("touchmove", function (e) {
    if (!from) return;
    var x = e.touches[0].clientX - from.x, y = e.touches[0].clientY - from.y;
    if (!from.side) {
      if (Math.abs(x) < 8 && Math.abs(y) < 8) return;
      if (Math.abs(x) <= Math.abs(y)) { from = null; return; }
      from.side = 1;
      box.classList.remove("swiped");
      if (!from.details) box.classList.add("dragging");
    }
    // the near pizza follows the finger: under the table's centre on a phone, over it on a wide screen
    var wide = box.clientWidth > 820;
    turned = (x / (box.clientWidth * (wide ? 0.5 : 0.95))) * (wide ? 57 : -57);
    turned = Math.max(-step, Math.min(step, turned));
    if (!from.details) table.style.setProperty("--drag", turned + "deg");
  }, { passive: true });
  box.addEventListener("touchend", function () {
    if (!from || !from.side) { from = null; return; }
    var far = Math.abs(turned) > step * (Date.now() - from.at < 350 ? 0.12 : 0.35), k = from.k;
    box.classList.add("swiped");
    drop();
    if (!far) return;
    var next = box.querySelector("#pt-wh-" + (((k - 1 + (turned < 0 ? 1 : -1) + n) % n) + 1));
    next.checked = true;
    next.dispatchEvent(new Event("change", { bubbles: true }));
  });
  box.addEventListener("touchcancel", function () { if (from) drop(); });
  box.addEventListener("click", function () { box.classList.remove("swiped"); });
});
`;

/** Every script a published page may run, for the page's Content-Security-Policy. */
export const SITE_SCRIPTS: string[] = [TANIN_SCRIPT, BARG_SCRIPT, PIZZA_WHEEL_SCRIPT];

/** The inline script element text of a page script: its body, run on the page's document. */
export const inlineScript = (body: string) => `(function (document) {${body}})(document);`;
