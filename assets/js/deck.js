/* Investor navigation only; the historical academic document owns its runtime. */
(() => {
  if (!document.body.classList.contains("investor")) return;
  const academic = !document.body.classList.contains("investor");
  document.body.classList.toggle("academic", academic);
  const slides = [...document.querySelectorAll(".slides > section")];
  const labels = slides.map(
    (s, i) =>
      s.dataset.title ||
      s.querySelector("h2,h1")?.textContent.replace(/\s+/g, " ").trim() ||
      `Slide ${i + 1}`,
  );
  const chrome = document.createElement("div");
  chrome.innerHTML = `<a class="skip-link" href="#deck-content">Ir para o conteúdo</a><header class="deck-header"><a class="deck-name" href="${academic ? "/investor/" : "/"}">junta.ai · ${academic ? "Conheça o pitch" : "Investor Pitch Deck"}</a><details><summary aria-label="Opções de navegação">Opções</summary><div class="deck-options"><label>Modo de visualização<select id="deck-mode"><option value="presentation">Apresentação</option><option value="reading">Leitura vertical</option></select></label><label>Índice de slides<select id="deck-index">${labels.map((t, i) => `<option value="${i}">${String(i + 1).padStart(2, "0")} · ${t}</option>`).join("")}</select></label><button id="deck-fullscreen" type="button">Tela cheia</button><a href="${academic ? "/investor/" : "/"}">${academic ? "Investor Pitch Deck" : "Apresentação acadêmica"}</a></div></details></header><nav class="deck-nav" aria-label="Navegação dos slides"><button id="deck-prev" type="button" aria-label="Slide anterior">← Anterior</button><output id="deck-count" aria-label="Slide atual"></output><button id="deck-next" type="button" aria-label="Próximo slide">Próximo →</button></nav><div class="deck-progress" aria-hidden="true"></div><span class="deck-status" aria-live="polite" aria-atomic="true"></span>`;
  document.body.append(chrome);
  const content = document.querySelector(".reveal");
  content.id = "deck-content";
  content.tabIndex = -1;
  slides.forEach((s, i) => {
    s.setAttribute("role", "region");
    s.setAttribute("aria-label", `${i + 1}. ${labels[i]}`);
    s.tabIndex = -1;
  });
  const modeInput = document.querySelector("#deck-mode"),
    indexInput = document.querySelector("#deck-index");
  const prev = document.querySelector("#deck-prev"),
    next = document.querySelector("#deck-next");
  let current = Math.max(
    0,
    Math.min(
      slides.length - 1,
      parseInt(location.hash.match(/^#\/(\d+)/)?.[1] || "0", 10),
    ),
  );
  let reading = false,
    observer;
  function update(i, announce = false) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    document.querySelector("#deck-count").textContent =
      `${current + 1} / ${slides.length}`;
    indexInput.value = String(current);
    const fragments = Reveal.availableFragments();
    prev.disabled = current === 0 && (reading || !fragments.prev);
    next.disabled = current === slides.length - 1 && (reading || !fragments.next);
    document.querySelector(".deck-progress").style.width =
      `${((current + 1) / slides.length) * 100}%`;
    if (announce)
      document.querySelector(".deck-status").textContent =
        `Slide ${current + 1} de ${slides.length}: ${labels[current]}`;
  }
  function go(i) {
    update(i, true);
    if (reading) {
      history.replaceState(null, "", `#/${current}`);
      slides[current].scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    } else Reveal.slide(current);
  }
  function setMode(mode) {
    const saved = current;
    reading = mode === "reading";
    modeInput.value = mode;
    document.body.classList.toggle("reading", reading);
    const compact = !reading && innerWidth <= 1100 && !document.body.classList.contains("exporting");
    document.body.classList.toggle("compact", compact);
    observer?.disconnect();
    Reveal.configure({
      hash: !reading,
      view: "slide",
      scrollActivationWidth: null,
      keyboard: !reading,
      touch: !reading && !compact,
      disableLayout: reading || compact,
      controls: !reading && academic,
      progress: !reading && academic,
      transition: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "none"
        : "fade",
    });
    if (reading) {
      slides.forEach((s) => {
        s.removeAttribute("aria-hidden");
        s.inert = false;
      });
      observer = new IntersectionObserver(
        (entries) => {
          const e = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (e) {
            update(slides.indexOf(e.target));
            history.replaceState(null, "", `#/${current}`);
          }
        },
        { root: content, rootMargin: "0px 0px -45% 0px", threshold: 0 },
      );
      slides.forEach((s) => observer.observe(s));
      requestAnimationFrame(() =>
        slides[saved].scrollIntoView({ block: "start" }),
      );
    } else {
      window.scrollTo(0, 0);
      content.scrollTop = 0;
      Reveal.slide(saved);
      Reveal.layout();
    }
    update(saved);
  }
  function step(direction) {
    if (reading) go(current + direction);
    else if (direction > 0) Reveal.next();
    else Reveal.prev();
  }
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  indexInput.onchange = () => {
    go(Number(indexInput.value));
    document.querySelector(".deck-header details").open = false;
  };
  modeInput.onchange = () => {
    setMode(modeInput.value);
    document.querySelector(".deck-header details").open = false;
  };
  document.querySelector("#deck-fullscreen").hidden =
    !document.fullscreenEnabled;
  document.querySelector("#deck-fullscreen").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      document.querySelector(".deck-status").textContent =
        "Tela cheia indisponível neste navegador.";
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape")
      document.querySelector(".deck-header details").open = false;
  });
  addEventListener("hashchange", () => {
    const match = location.hash.match(/^#\/(\d+)/);
    if (reading && match) go(Number(match[1]));
  });
  Reveal.on("slidechanged", (e) => {
    if (!reading) {
      update(e.indexh, true);
      if (document.body.classList.contains("compact")) content.scrollTop = 0;
    }
  });
  for (const event of ["fragmentshown", "fragmenthidden"])
    Reveal.on(event, (e) => {
      update(current);
      if (event === "fragmentshown" && document.body.classList.contains("compact"))
        e.fragment.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  // Horizontal gestures use the same fragment sequence as buttons/keyboard.
  // Vertical gestures stay native inside the compact scrollport.
  let touchStart;
  content.addEventListener("touchstart", (e) => {
    touchStart = e.touches.length === 1 && !e.target.closest("a,button,select,input,textarea")
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  content.addEventListener("touchmove", (e) => {
    if (!touchStart || !document.body.classList.contains("compact") || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStart.x;
    const dy = e.touches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 20 && Math.abs(dx) > Math.abs(dy) * 1.5) e.preventDefault();
  }, { passive: false });
  content.addEventListener("touchend", (e) => {
    if (touchStart && document.body.classList.contains("compact")) {
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    }
    touchStart = null;
  }, { passive: true });
  content.addEventListener("touchcancel", () => { touchStart = null; }, { passive: true });
  addEventListener("resize", () => {
    const compact = !reading && innerWidth <= 1100 && !document.body.classList.contains("exporting");
    if (document.body.classList.contains("compact") !== compact)
      setMode(reading ? "reading" : "presentation");
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  reduced.addEventListener("change", () => {
    Reveal.configure({ transition: reduced.matches ? "none" : "fade" });
    document.dispatchEvent(new Event("deck-motion-change"));
  });
  const start = () =>
    setMode(
      new URLSearchParams(location.search).get("mode") ||
        (innerWidth <= 1100 || matchMedia("(pointer: coarse)").matches
          ? "reading"
          : "presentation"),
    );
  if (Reveal.isReady()) start();
  else Reveal.on("ready", start);
  window.deckNavigation = {
    go,
    setMode,
    get reading() {
      return reading;
    },
    get current() {
      return current;
    },
  };
})();
