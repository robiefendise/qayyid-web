(() => {
  const root = document.documentElement;
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const themeLabel = document.querySelector("[data-theme-label]");

  function safeGetTheme() {
    try {
      return localStorage.getItem("qayyid-theme");
    } catch {
      return null;
    }
  }

  function safeSetTheme(value) {
    try {
      localStorage.setItem("qayyid-theme", value);
    } catch {
      // Storage tidak tersedia pada mode privasi ketat
    }
  }

  function currentIsDark() {
    const attr = root.getAttribute("data-theme");
    if (attr === "dark") return true;
    if (attr === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    const isDark = currentIsDark();
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.setAttribute("aria-label", isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
    if (themeLabel) {
      themeLabel.textContent = isDark ? "Terang" : "Gelap";
    }
  }

  const saved = safeGetTheme();
  if (saved === "light" || saved === "dark") {
    root.setAttribute("data-theme", saved);
  }
  syncThemeButton();

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = currentIsDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      safeSetTheme(next);
      syncThemeButton();
    });
  }

  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");

  function closeMenu() {
    if (!navToggle || !navMenu) return;
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const opened = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(opened));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const track = document.querySelector("[data-carousel-track]");
  if (!track) return;

  const slides = Array.from(track.querySelectorAll(".shot-card"));
  const dots = Array.from(document.querySelectorAll("[data-carousel-dot]"));
  const prevBtn = document.querySelector("[data-carousel-prev]");
  const nextBtn = document.querySelector("[data-carousel-next]");
  const liveStatus = document.querySelector("[data-carousel-status]");
  let activeIndex = 0;

  function updateIndicators(index) {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));
    dots.forEach((dot, idx) => {
      dot.setAttribute("aria-current", idx === activeIndex ? "true" : "false");
    });
    if (liveStatus) {
      liveStatus.textContent = `Tangkapan layar ${activeIndex + 1} dari ${slides.length}`;
    }
  }

  function scrollToSlide(index) {
    const targetIndex = Math.max(0, Math.min(index, slides.length - 1));
    const slide = slides[targetIndex];
    if (!slide) return;
    slide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    updateIndicators(targetIndex);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => scrollToSlide(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => scrollToSlide(activeIndex + 1));
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => scrollToSlide(idx));
  });

  track.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToSlide(activeIndex + 1);
    }
  });

  let scrollTimer;
  track.addEventListener("scroll", () => {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      const trackRect = track.getBoundingClientRect();
      let closest = 0;
      let minDist = Infinity;
      slides.forEach((slide, idx) => {
        const dist = Math.abs(slide.getBoundingClientRect().left - trackRect.left);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });
      updateIndicators(closest);
    }, 80);
  });
})();
