// Rust Client – Bewegung auf der Startseite (Motion, https://motion.dev, MIT-Lizenz, lokal eingebunden).
// Eine geordnete Eröffnung (Logo, Splash, Menü), danach nur noch Bewegung als Antwort auf den Besucher:
// Hotbar folgt der Maus, Abschnitte blenden einmal ein, Trailer spielt nur sichtbar, ein Fortschritts-Toast.
(() => {
  const M = window.Motion;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  // Ohne Motion (Datei nicht geladen): alles sofort sichtbar lassen
  if (!M) { root.classList.remove("js-motion"); return; }
  const { animate, inView } = M;
  const target = (a) => (a instanceof Element ? a : a && a.target);

  // ---------------------------------------------------------------- Kopfleiste
  const nav = $(".nav");
  const solid = () => nav && nav.classList.toggle("solid", scrollY > 40);
  solid();
  addEventListener("scroll", solid, { passive: true });

  // ---------------------------------------------------------------- Splash-Text (jedes Mal ein anderer, wie im Spiel)
  const SPLASHES = [
    "Kostenlos!", "Über 100 Module!", "Mit Haustieren!", "Emotes zu zweit!", "Eckig ist schön!",
    "Rusti sagt Hallo!", "Mit Graffiti!", "Minispiele im Spiel!", "Tägliche Truhe!", "Auch mit Sodium!",
  ];
  const splash = $("#splash");
  if (splash) splash.textContent = SPLASHES[Math.floor(Math.random() * SPLASHES.length)];

  // ---------------------------------------------------------------- Eröffnung
  const opening = [".logo", ".tagline", ".menu", ".corner"].map((s) => document.querySelectorAll(s));
  if (reduce) {
    opening.forEach((l) => l.forEach((el) => (el.style.opacity = "1")));
  } else {
    animate(".logo", { opacity: [0, 1], y: [-28, 0] }, { type: "spring", bounce: 0.35, visualDuration: 0.7 });
    animate(".tagline, .menu", { opacity: [0, 1], y: [14, 0] }, { delay: 0.35, duration: 0.5, ease: "easeOut" });
    animate(".corner", { opacity: [0, 1] }, { delay: 0.7, duration: 0.6 });
  }

  // ---------------------------------------------------------------- Hotbar
  const bar = $("#hotbar");
  if (bar) {
    const sel = $(".sel", bar), label = $("#hotbar-label");
    const slots = [...bar.querySelectorAll(".stat")];
    let current = -1;
    const pick = (i, instant) => {
      if (i === current) return;
      current = i;
      const s = slots[i];
      const to = { x: s.offsetLeft - 4, y: s.offsetTop - 4 };
      if (instant || reduce) { sel.style.transform = `translate(${to.x}px, ${to.y}px)`; }
      else animate(sel, to, { type: "spring", bounce: 0.2, visualDuration: 0.22 });
      // Name des Gegenstands über der Hotbar, wie im Spiel kurz eingeblendet
      label.textContent = s.dataset.name;
      if (!reduce) animate(label, { opacity: [0.2, 1], y: [4, 0] }, { duration: 0.25 });
    };
    slots.forEach((s, i) => {
      s.addEventListener("pointerenter", () => pick(i));
      s.addEventListener("focus", () => pick(i));
    });
    pick(0, true);
    addEventListener("resize", () => { const i = current; current = -1; pick(i, true); });
    // Zahlen hochzählen, wenn die Hotbar zu sehen ist
    inView(bar, () => {
      for (const b of bar.querySelectorAll(".stat b")) {
        const end = parseInt(b.dataset.n || b.textContent, 10);
        if (!end || reduce) continue;
        animate(0, end, { duration: 1.1, ease: "easeOut", onUpdate: (v) => (b.textContent = String(Math.round(v))) });
      }
    }, { amount: 0.6 });
  }

  // ---------------------------------------------------------------- Abschnitte blenden einmal ein
  document.querySelectorAll(".reveal").forEach((el) => {
    if (reduce) { el.style.opacity = "1"; return; }
    let done = false;
    inView(el, () => {
      if (done) return;
      done = true;
      animate(el, { opacity: [0, 1], y: [18, 0] }, { duration: 0.55, ease: [0.2, 0.7, 0.2, 1] });
    }, { amount: 0.12 });
  });

  // ---------------------------------------------------------------- Trailer läuft nur, solange er zu sehen ist
  const video = $("#trailer-video");
  if (video && !reduce) {
    inView(video, (a) => {
      const v = target(a) || video;
      v.play().catch(() => {});
      return () => v.pause();
    }, { amount: 0.4 });
  }

  // ---------------------------------------------------------------- Fortschritts-Toast beim Download-Bereich (einmal)
  const get = $("#download .get");
  if (get) {
    let shown = false;
    inView(get, () => {
      if (shown || $("#dl-toast.show")) return;
      shown = true;
      const t = document.createElement("div");
      t.className = "mc-toast";
      t.setAttribute("role", "status");
      t.innerHTML = '<img src="assets/logo.png" alt=""><b>Fortschritt erzielt!</b><span>Fast geschafft</span>';
      document.body.append(t);
      const out = () => (reduce ? Promise.resolve() : animate(t, { x: 420 }, { duration: 0.3, ease: "easeIn" })).then(() => t.remove());
      if (reduce) setTimeout(out, 4000);
      else animate(t, { x: [420, 0] }, { type: "spring", bounce: 0.25, visualDuration: 0.45 }).then(() => setTimeout(out, 4000));
    }, { amount: 0.35 });
  }
})();
