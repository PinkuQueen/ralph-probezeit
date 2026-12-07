
/* =====================================================================
   Ralph-Landingpage: Scrollytelling + Gags
   Keine externen Abhängigkeiten. Reines Vanilla-JS.
   ===================================================================== */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* Fortschritt einer Pin-Section: 0..1 über die Scrolllänge */
  function progress(section) {
    var rect = section.getBoundingClientRect();
    var total = section.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }

  /* ---------------------------------------------------------------
     Konfetti (Canvas)
     --------------------------------------------------------------- */
  var cv = $("confetti"), ctx = cv.getContext("2d");
  var pieces = [];
  function resizeCv() { cv.width = window.innerWidth; cv.height = window.innerHeight; }
  resizeCv(); window.addEventListener("resize", resizeCv);
  var COLORS = ["#009584", "#737A7D", "#000000", "#ffb300", "#ffffff", "#9fe0d8"];
  function confetti(x, y, n) {
    n = n || 120;
    for (var i = 0; i < n; i++) {
      pieces.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 14,
        vy: Math.random() * -14 - 4,
        r: Math.random() * 7 + 4,
        c: COLORS[(Math.random() * COLORS.length) | 0],
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        life: 140 + Math.random() * 60
      });
    }
    if (!confetti.running) { confetti.running = true; requestAnimationFrame(tickConfetti); }
  }
  function tickConfetti() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = pieces.length - 1; i >= 0; i--) {
      var p = pieces[i];
      p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c; ctx.globalAlpha = clamp(p.life / 50, 0, 1);
      ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      ctx.restore();
      if (p.life <= 0 || p.y > cv.height + 40) pieces.splice(i, 1);
    }
    if (pieces.length) requestAnimationFrame(tickConfetti);
    else { confetti.running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  }
  function confettiCenter(n) { confetti(window.innerWidth / 2, window.innerHeight * 0.55, n); }

  /* ---------------------------------------------------------------
     Reveal beim Einblenden (IntersectionObserver)
     --------------------------------------------------------------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------------------------------------------------------------
     Smooth-Scroll-Helfer
     --------------------------------------------------------------- */
  function scrollToEl(id) {
    var el = $(id);
    if (el) window.scrollTo({ top: el.offsetTop, behavior: "smooth" });
  }
  $("startBtn").addEventListener("click", function () {
    var r = this.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top, 100);
    setTimeout(function () { scrollToEl("loader"); }, 500);
  });

  /* ---------------------------------------------------------------
     Elemente
     --------------------------------------------------------------- */
  var sLoader = $("loader"), sCal = $("calendar"), sRocket = $("rocket"), sThanks = $("thanks");
  var topFill = $("topFill"), hint = $("scrollHint");

  /* ---- Szene 2: Ladebalken ---- */
  var loadFill = $("loadFill"), loadNum = $("loadNum"), loadStatus = $("loadStatus"), loadLog = $("loadLog");
  var statuses = [
    [0, "Initialisiere Ralph ..."],
    [8, "Lade Kaffee ..."],
    [18, "Suche nach Prompts, die nicht halluzinieren ..."],
    [30, "Zähle Meetings mit dem Wort „Synergie“ ..."],
    [45, "Prüfe, ob Ralph wirklich KI kann (Ergebnis: ja) ..."],
    [60, "Kompiliere Humor ... Warnung: sehr viel davon ..."],
    [75, "Vergleiche Probezeit mit Anforderungsprofil ... übertroffen."],
    [90, "Letzte Prüfung: Ist Ralph nett? ..."],
    [100, "FERTIG! Probezeit bestanden."]
  ];
  var logs = [
    [12, "Erste Pilot-Idee ohne Absturz überlebt"],
    [28, "Kolleg:innen erfolgreich von KI überzeugt"],
    [44, "Datenschutz freundlich, aber bestimmt gefragt"],
    [62, "Gute Laune im Haus verteilt"],
    [80, "Mindestens einmal „Das geht schon“ gesagt"],
    [96, "Keine Halluzinationen in der Probezeit-Bewertung"]
  ];
  var loggedCount = 0, loadDone = false;
  function updateLoader() {
    var p = progress(sLoader);
    var pct = Math.round(clamp(p / 0.85, 0, 1) * 100);
    loadFill.style.width = pct + "%";
    loadNum.textContent = pct;
    var s = statuses[0][1];
    for (var i = 0; i < statuses.length; i++) if (pct >= statuses[i][0]) s = statuses[i][1];
    loadStatus.textContent = s;
    // Log aufbauen / zurückbauen
    var should = 0;
    for (var j = 0; j < logs.length; j++) if (pct >= logs[j][0]) should = j + 1;
    if (should !== loggedCount) {
      loadLog.innerHTML = "";
      for (var k = 0; k < should; k++) {
        var li = document.createElement("li"); li.textContent = logs[k][1]; loadLog.appendChild(li);
      }
      loggedCount = should;
    }
    if (pct >= 100 && !loadDone) { loadDone = true; confettiCenter(160); }
    if (pct < 100) loadDone = false;
  }

  /* ---- Szene 3: Kalender-Zeitraffer ---- */
  var calMonth = $("calMonth"), calDay = $("calDay"), calYear = $("calYear"),
      calStamp = $("calStamp"), calLine = $("calLine"), oops = $("oops");
  var months = ["Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  var monthLens = [30, 31, 31, 30, 31, 30, 1];  // bis 1.12.
  var calTexts = [
    [0.00, "Tag 1: „Was ist eigentlich ein Prompt?“ (Alle anderen)"],
    [0.12, "Woche 3: Erste Folie mit dem Wort „disruptiv“. Applaus."],
    [0.28, "Sommer: Ralph erklärt zum 7. Mal den Unterschied zwischen KI und Excel."],
    [0.45, "Herbst: Das ganze Haus fragt plötzlich „Geht das auch mit KI?“"],
    [0.65, "November: Ralph sagt „Das ist ein toller Use Case!“ (zu allem)"],
    [0.85, "Letzte Woche: Probezeit-Gespräch. Spoiler: lief gut."],
    [0.96, "1. Dezember. Der große Tag."]
  ];
  function updateCalendar() {
    var p = progress(sCal);
    var t = clamp(p / 0.7, 0, 1);               // Zeitraffer in den ersten 70 %
    var totalDays = 0; monthLens.forEach(function (d) { totalDays += d; });
    var dayIdx = Math.floor(t * (totalDays - 1));
    var m = 0, d = dayIdx;
    while (m < monthLens.length - 1 && d >= monthLens[m]) { d -= monthLens[m]; m++; }
    calMonth.textContent = months[m];
    calDay.textContent = (d + 1);
    calYear.textContent = "2026";
    var line = calTexts[0][1];
    calTexts.forEach(function (x) { if (t >= x[0]) line = x[1]; });
    calLine.textContent = line;
    var stamped = t >= 1;
    if (stamped && !calStamp.classList.contains("on")) { calStamp.classList.add("on"); confettiCenter(110); }
    if (!stamped) calStamp.classList.remove("on");
    oops.classList.toggle("on", p > 0.82);
  }

  /* ---- Szene 4: Rakete (Parallax) ---- */
  var rocketEl = $("rocketEl"), sky = $("sky"), stars = $("stars"),
      cl1 = $("cl1"), cl2 = $("cl2"), cl3 = $("cl3"), mtn = $("mtn"),
      buzzFill = $("buzzFill"), buzzWord = $("buzzWord"), altNum = $("altNum");
  for (var si = 0; si < 70; si++) {
    var st = document.createElement("i");
    st.style.left = Math.random() * 100 + "%"; st.style.top = Math.random() * 100 + "%";
    st.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2);
    stars.appendChild(st);
  }
  var buzz = ["Synergie", "Agil", "Skalierbar", "Prompt Engineering", "Large Language Model", "Digitale Transformation",
              "Machine Learning", "Use Case", "Proof of Concept", "Roadmap", "Quick Win", "Disruption", "Wertschöpfung", "KI-Strategie"];
  function mix(c1, c2, t) {
    var a = [parseInt(c1.slice(1, 3), 16), parseInt(c1.slice(3, 5), 16), parseInt(c1.slice(5, 7), 16)];
    var b = [parseInt(c2.slice(1, 3), 16), parseInt(c2.slice(3, 5), 16), parseInt(c2.slice(5, 7), 16)];
    return "rgb(" + Math.round(lerp(a[0], b[0], t)) + "," + Math.round(lerp(a[1], b[1], t)) + "," + Math.round(lerp(a[2], b[2], t)) + ")";
  }
  function updateRocket() {
    var p = progress(sRocket), vh = window.innerHeight;
    rocketEl.style.transform = "translateY(" + (-p * vh * 0.62) + "px) rotate(" + Math.sin(p * 40) * 2 + "deg)";
    sky.style.background = "linear-gradient(180deg," + mix("#9ad7cf", "#000000", clamp(p * 1.4, 0, 1)) + "," +
                           mix("#e5f5f3", "#0a2a27", clamp(p * 1.2, 0, 1)) + ")";
    stars.style.opacity = clamp((p - 0.35) * 2, 0, 1);
    cl1.style.transform = "translateY(" + (p * vh * 1.4) + "px)";
    cl2.style.transform = "translateY(" + (p * vh * 1.0) + "px)";
    cl3.style.transform = "translateY(" + (p * vh * 1.8) + "px)";
    mtn.style.transform = "translateY(" + (p * vh * 0.9) + "px)";
    buzzFill.style.width = (p * 100) + "%";
    buzzWord.textContent = buzz[Math.min(buzz.length - 1, Math.floor(p * buzz.length))];
    altNum.textContent = Math.round(p * 12000).toLocaleString("de-DE");
  }

  /* ---- Szene 6: Horizontaler Scroll ---- */
  var hTrack = $("hTrack"), moodFill = $("moodFill"), moodNum = $("moodNum");
  function updateThanks() {
    var p = progress(sThanks);
    var max = hTrack.scrollWidth - window.innerWidth;
    hTrack.style.transform = "translateX(" + (-p * Math.max(0, max)) + "px)";
    var mood = Math.round(p * 100);
    moodFill.style.width = mood + "%";
    moodNum.textContent = mood > 99 ? "100 % (Rekord)" : mood + " %";
  }

  /* ---------------------------------------------------------------
     Scroll-Loop
     --------------------------------------------------------------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      topFill.style.width = (window.scrollY / h * 100) + "%";
      hint.classList.toggle("hide", window.scrollY > 120);
      updateLoader(); updateCalendar(); updateRocket(); updateThanks();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------------------------------------------------------------
     QUIZ
     --------------------------------------------------------------- */

  /* Frage 1: Ja scrollt weiter, Nein flüchtet vor dem Mauszeiger */
  var q1yes = $("q1yes"), q1no = $("q1no"), q1hint = $("q1hint");
  var fleeCount = 0;
  var fleeMsgs = [
    "Nimm dir Zeit für deine Antwort.",
    "Huch, der Button ist schüchtern.",
    "Der Button hat Angst vor dem Marketing.",
    "Der Button steht gerade im Weg ... sich selbst.",
    "Das Nein hat Urlaub eingereicht.",
    "Versuch's ruhig weiter. Es macht uns Spaß.",
    "Fun Fact: Das Nein ist schneller als jede API.",
    "Das Nein wurde gerade in „Vielleicht später“ umbenannt.",
    "Okay, das reicht. Nimm einfach das Ja."
  ];
  function flee(ev) {
    var b = q1no;
    if (!b.classList.contains("fleeing")) {
      var r0 = b.getBoundingClientRect();
      var ph = document.createElement("span");       // Platzhalter, damit das Layout stabil bleibt
      ph.style.cssText = "display:inline-block;width:" + r0.width + "px;height:" + r0.height + "px";
      b.parentNode.insertBefore(ph, b);
      b.classList.add("fleeing");
      b.style.left = r0.left + "px"; b.style.top = r0.top + "px";
    }
    var w = b.offsetWidth, h = b.offsetHeight, m = 12;
    var maxX = window.innerWidth - w - m, maxY = window.innerHeight - h - m;
    var mx = ev && ev.clientX != null ? ev.clientX : window.innerWidth / 2;
    var my = ev && ev.clientY != null ? ev.clientY : window.innerHeight / 2;
    var nx, ny, tries = 0;
    do {
      nx = m + Math.random() * (maxX - m); ny = m + Math.random() * (maxY - m); tries++;
    } while (Math.hypot(nx + w / 2 - mx, ny + h / 2 - my) < 260 && tries < 30);
    b.style.left = nx + "px"; b.style.top = ny + "px";
    fleeCount++;
    q1hint.textContent = fleeMsgs[Math.min(fleeMsgs.length - 1, Math.floor(fleeCount / 3))];
  }
  q1no.addEventListener("mouseenter", flee);
  q1no.addEventListener("mouseover", flee);
  q1no.addEventListener("pointerdown", function (e) { e.preventDefault(); flee(e); });
  q1no.addEventListener("touchstart", function (e) { e.preventDefault(); flee(e.touches[0]); }, { passive: false });
  q1no.addEventListener("click", function (e) { e.preventDefault(); flee(e); });
  // Annäherung schon vor dem Hover erkennen
  document.addEventListener("mousemove", function (e) {
    if (!q1no.classList.contains("fleeing") && fleeCount === 0) return;
    var r = q1no.getBoundingClientRect();
    var d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    if (q1no.classList.contains("fleeing") && d < 90) flee(e);
  });
  q1yes.addEventListener("click", function () {
    var r = q1yes.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top, 90);
    q1hint.textContent = "Sehr gut! Falsche Antwort wäre auch gar nicht möglich gewesen.";
    setTimeout(function () { scrollToEl("q2"); window.scrollTo({ top: $("q2").getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); }, 700);
  });

  /* Frage 2: Slider mit Kommentaren */
  var q2range = $("q2range"), q2out = $("q2out");
  var q2texts = [
    [0, "Das ist kein Meeting, das ist ein Wunschtraum."],
    [5, "Ein ruhiger Tag. Verdächtig ruhig."],
    [15, "Ganz normal. Der Kaffee ist dein Freund."],
    [35, "Du hast bereits dreimal „Das ist leider nicht so einfach“ gesagt."],
    [60, "Du bist offiziell das Orakel von Bad Endorf."],
    [85, "Wir schicken dir einen Schutzengel und einen Doppel-Espresso."],
    [100, "Maximum erreicht. Dein Kalender hat gerade um Hilfe gerufen."]
  ];
  function q2update() {
    var v = +q2range.value, t = q2texts[0][1];
    q2texts.forEach(function (x) { if (v >= x[0]) t = x[1]; });
    q2out.textContent = v + " Meetings: " + t;
    if (v === 100 && !q2update.done) { q2update.done = true; confettiCenter(80); }
  }
  q2range.addEventListener("input", q2update); q2update();

  /* Frage 3: alle Antworten richtig */
  var q3out = $("q3out");
  document.querySelectorAll("#q3opts .opt").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#q3opts .opt").forEach(function (x) { x.classList.remove("picked"); });
      b.classList.add("picked");
      q3out.textContent = b.getAttribute("data-t");
      var r = b.getBoundingClientRect(); confetti(r.left + 40, r.top, 40);
    });
  });

  /* Frage 4: Nein verwandelt sich */
  var q4yes = $("q4yes"), q4no = $("q4no"), q4out = $("q4out");
  var q4noLabels = ["Lieber nicht", "Wirklich nicht?", "Ganz sicher?", "Denk an die Kekse!", "Bitte bitte nicht ...", "Okay, ich meine Ja"];
  var q4i = 0;
  q4no.addEventListener("click", function () {
    q4i = Math.min(q4i + 1, q4noLabels.length - 1);
    q4no.textContent = q4noLabels[q4i];
    q4yes.style.transform = "scale(" + (1 + q4i * 0.14) + ")";
    q4yes.style.margin = (q4i * 4) + "px " + (q4i * 8) + "px";
    q4out.textContent = q4i < 5 ? "Das Ja wird größer. Das ist kein Zufall." : "Das Nein hat aufgegeben. Es heißt jetzt Ja.";
    if (q4i === 5) { q4no.dataset.final = "1"; }
  });
  q4no.addEventListener("click", function () {
    if (q4no.dataset.final === "1" && q4no.textContent === q4noLabels[5] && q4no.dataset.armed === "1") { q4yes.click(); }
    if (q4no.dataset.final === "1") { q4no.dataset.armed = "1"; }
  });
  q4yes.addEventListener("click", function () {
    q4out.textContent = "Wusste ich's doch. Ralph ist ein Teamplayer! 🎉";
    var r = q4yes.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 120);
  });

  $("toThanks").addEventListener("click", function () { scrollToEl("thanks"); });

  /* ---------------------------------------------------------------
     FINALE: Bier-Spiel
     --------------------------------------------------------------- */
  var stage = $("stage"), mass = $("mass"), ralphSvg = $("ralphSvg");
  var pupL = $("pupL"), pupR = $("pupR"), mouthPath = $("mouthPath"), mouthOpen = $("mouthOpen");
  var cheekL = $("cheekL"), cheekR = $("cheekR"), foam = $("foam");
  var beerLevel = $("beerLevel"), foamTop = $("foamTop");
  var sipCount = $("sipCount"), fillPct = $("fillPct"), happy = $("happy"), beerMsg = $("beerMsg"), refill = $("refill");
  var browL = $("browL"), browR = $("browR");

  var mx = window.innerWidth / 2, my = window.innerHeight / 2;   // Zielposition
  var cx = mx, cy = my;                                           // geglättete Position
  var level = 1, sips = 0, happiness = 0, drinking = false, wasNear = false, foamAmt = 0, beerActive = false;
  var sipMsgs = [
    "Prost! Der erste Schluck ist immer der ehrlichste.",
    "Glug glug. So schmeckt Probezeit bestanden.",
    "Ahh. Das ist besser als jedes Prompt-Ergebnis.",
    "Laut Statistik steigert Bier die Use-Case-Qualität um 300 %. (Quelle: Wir.)",
    "Noch einer? Dein Marketing-Team hätte da schon wieder eine Idee.",
    "Der Bart hat Schaum angesetzt. Das ist Stil.",
    "Das Maß wird leichter, die Laune schwerer. Perfekt.",
    "Ralph, du hast dir jeden Tropfen verdient."
  ];
  var emptyMsgs = [
    "Leer! Das Maß ist leer! Das ist ein P1-Incident!",
    "Das war's. Aber das Danke bleibt bestehen."
  ];

  function isTouchOnly() { return window.matchMedia("(hover:none)").matches; }
  function setTarget(x, y) { mx = x; my = y; if (!beerActive) { beerActive = true; mass.classList.add("live"); } }
  window.addEventListener("mousemove", function (e) { setTarget(e.clientX, e.clientY); });
  window.addEventListener("touchmove", function (e) { var t = e.touches[0]; setTarget(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener("touchstart", function (e) { var t = e.touches[0]; setTarget(t.clientX, t.clientY); }, { passive: true });

  function mouthCenter() {
    var r = ralphSvg.getBoundingClientRect();
    return { x: r.left + r.width * (200 / 400), y: r.top + r.height * (312 / 520), w: r.width };
  }
  function eyeMove(ev) {
    var r = ralphSvg.getBoundingClientRect();
    var sx = r.width / 400;
    [[pupL, 155], [pupR, 245]].forEach(function (a) {
      var ex = r.left + a[1] * sx, ey = r.top + 225 * sx;
      var ang = Math.atan2(my - ey, mx - ex), dist = Math.min(9, Math.hypot(mx - ex, my - ey) / 40);
      a[0].setAttribute("cx", a[1] + Math.cos(ang) * dist);
      a[0].setAttribute("cy", 225 + Math.sin(ang) * dist);
    });
  }

  function inBeerSection() {
    var r = $("beer").getBoundingClientRect();
    return r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.2;
  }

  function sip() {
    if (level <= 0.02) return;
    level = Math.max(0, level - 0.045);
    sips++; happiness = Math.min(100, happiness + 6);
    foamAmt = Math.min(1, foamAmt + 0.18);
    sipCount.textContent = sips;
    fillPct.textContent = Math.round(level * 100);
    happy.textContent = Math.round(happiness);
    beerMsg.textContent = level <= 0.02 ? emptyMsgs[0] : sipMsgs[(sips - 1) % sipMsgs.length];
    if (sips % 8 === 0) confettiCenter(70);
    if (level <= 0.02) { refill.hidden = false; confettiCenter(180); beerMsg.textContent = emptyMsgs[0]; }
  }
  refill.addEventListener("click", function () {
    level = 1; foamAmt = 0; refill.hidden = true; fillPct.textContent = "100";
    beerMsg.textContent = "Nachgeschenkt! Der Zapfhahn hat nie aufgegeben.";
    confetti(window.innerWidth / 2, window.innerHeight / 2, 60);
  });

  var lastSip = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (!beerActive) return;
    var active = inBeerSection();
    mass.style.opacity = active ? 1 : 0;
    if (!active) return;

    cx = lerp(cx, mx, 0.2); cy = lerp(cy, my, 0.2);
    var m = mouthCenter();
    var dist = Math.hypot(cx - m.x, (cy - 60) - m.y);
    var near = dist < m.w * 0.28;
    var prox = clamp(1 - dist / (m.w * 0.9), 0, 1);

    // Krug: Henkel nach rechts, Neigung steigt mit Nähe zum Mund
    var tilt = near ? -70 : -prox * 55;
    mass.style.transform = "translate(" + (cx - 100) + "px," + (cy - 150) + "px) rotate(" + tilt + "deg)";

    // Pegel & Schaum im Krug
    var lvlY = 232 - level * 170;
    beerLevel.setAttribute("y", lvlY);
    foamTop.setAttribute("transform", "translate(0," + ((1 - level) * 150) + ")");
    foamTop.style.opacity = level <= 0.02 ? 0 : 1;

    // Gesicht
    var openAmt = near && level > 0.02 ? 22 : prox * 8;
    mouthOpen.setAttribute("ry", openAmt);
    mouthPath.setAttribute("d", near ? "M170,305 Q200,300 230,305" : "M165,305 Q200," + (330 + prox * 10) + " 235,305");
    var hap = happiness / 100;
    cheekL.setAttribute("opacity", hap * 0.7); cheekR.setAttribute("opacity", hap * 0.7);
    browL.setAttribute("d", "M130," + (190 - prox * 8) + " Q155," + (175 - prox * 10) + " 180," + (190 - prox * 8));
    browR.setAttribute("d", "M220," + (190 - prox * 8) + " Q245," + (175 - prox * 10) + " 270," + (190 - prox * 8));
    foam.setAttribute("opacity", foamAmt);
    foamAmt = Math.max(0, foamAmt - 0.0008);
    eyeMove();

    // Trinken
    if (near && level > 0.02 && ts - lastSip > 650) { lastSip = ts; sip(); stage.classList.add("shake"); setTimeout(function () { stage.classList.remove("shake"); }, 400); }
    if (near && !wasNear && level > 0.02) { /* Start-Slurp */ }
    wasNear = near;
  }
  requestAnimationFrame(loop);

  /* Nochmal von vorn */
  $("againBtn").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
    confettiCenter(80);
    level = 1; sips = 0; happiness = 0; foamAmt = 0; refill.hidden = true;
    sipCount.textContent = "0"; fillPct.textContent = "100"; happy.textContent = "0";
    beerMsg.textContent = "Noch kein Schluck. Das Bier wartet.";
  });

  /* Konfetti zum Start der Bier-Szene */
  var beerSeen = false;
  new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting && !beerSeen) { beerSeen = true; confettiCenter(200); } });
  }, { threshold: 0.4 }).observe($("beer"));

})();
