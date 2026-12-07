/* ==========================================================================
   SHANE & YULIIA · 17–18.09.2027 · VILLA CATTANI STUART, PESARO
   Zero frameworks · Two-day schedule · Looping video · ICS · Live RSVP
   ========================================================================== */

(() => {
  "use strict";

  /**
   * LIVE SUPABASE MULTI-COUPLE RSVP BACKEND (mywedding-api Edge Function)
   */
  const RSVP_API_URL = "https://gfkpxyxgrfaumyqalgpg.supabase.co/functions/v1/mywedding-api";
  const WEDDING_SLUG = "shane-yuliia";
  const LOCAL_STORAGE_KEY = "sy_rsvp_replies_v1";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TARGET_MS = Date.UTC(2027, 8, 17, 16, 0, 0); // Sept 17, 2027 · 18:00 CEST (Welcome Party)

  /* 1. Hero Font-Ready Staged Reveal */
  const heroContent = document.getElementById("hero-content");
  const heroScroll = document.getElementById("hero-scroll");
  let heroReady = false;
  const markHeroReady = () => {
    if (heroReady) return;
    heroReady = true;
    if (heroContent) heroContent.setAttribute("data-ready", "true");
    if (heroScroll) heroScroll.setAttribute("data-ready", "true");
  };
  const fontTimeout = window.setTimeout(markHeroReady, 1800);
  if (document.fonts && typeof document.fonts.load === "function") {
    const fonts = [
      '1em "Pinyon Script"',
      '1em "Cormorant Garamond"',
      'italic 300 1em "Cormorant Garamond"',
      '1em "Cormorant SC"'
    ];
    Promise.all(fonts.map((f) => document.fonts.load(f)))
      .then(() => {
        window.clearTimeout(fontTimeout);
        markHeroReady();
      })
      .catch(() => {
        window.clearTimeout(fontTimeout);
        markHeroReady();
      });
  } else {
    markHeroReady();
  }

  /* 2. Reliable Silent Autoplay on Hero Drone Film */
  const heroVid = document.getElementById("hero-video");
  if (heroVid) {
    if (prefersReducedMotion) {
      heroVid.pause();
    } else {
      heroVid.muted = true;
      const p = heroVid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  /* 2b. Unified Seamless Infinite Atelier Carousel + Relaxed Viewport-Gated Autoplay + Lightbox */
  const GALLERY_ITEMS = [
    { src: "assets/images/gallery/01_pool.jpg", roman: "I", title: "The Panoramic Pool" },
    { src: "assets/images/gallery/02_loggia.jpg", roman: "II", title: "The Ivy Loggia" },
    { src: "assets/images/gallery/03_courtyard.jpg", roman: "III", title: "The Courtyard" },
    { src: "assets/images/gallery/04_gallery_hall.jpg", roman: "IV", title: "The Floral Gallery" },
    { src: "assets/images/gallery/05_adriatic_window.jpg", roman: "V", title: "Views to the Sea" },
    { src: "assets/images/gallery/06_fresco_corridor.jpg", roman: "VI", title: "The Frescoed Passage" },
    { src: "assets/images/gallery/07_baroque_salon.jpg", roman: "VII", title: "The Baroque Salon" }
  ];

  const villaSection = document.getElementById("villa");
  const villaStage = document.querySelector(".villa-carousel-stage");
  const villaTrack = document.getElementById("villa-track");
  const origSlides = Array.from(document.querySelectorAll(".villa-slide[data-slide-idx]"));
  const villaDashes = Array.from(document.querySelectorAll(".villa-dash[data-dash-idx]"));
  const villaPrev = document.getElementById("villa-prev");
  const villaNext = document.getElementById("villa-next");
  const plaqueNum = document.getElementById("villa-plaque-num");
  const plaqueTitle = document.getElementById("villa-plaque-title");

  const lb = document.getElementById("villa-lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCounter = document.getElementById("lb-counter");
  const lbCaption = document.getElementById("lb-caption");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");

  const N_REAL = origSlides.length;
  const CLONES_PER_SIDE = 2;
  let activeDomIdx = CLONES_PER_SIDE; // Starts on Real Slide 0 (The Panoramic Pool)
  let activeRealIdx = 0;
  let lbIndex = 0;

  let syncAutoplay = () => {};

  const showLb = (idx) => {
    if (!lb || !lbImg) return;
    lbIndex = (idx + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = `${item.roman} · ${item.title}`;
    if (lbCounter) lbCounter.textContent = `${item.roman} / VII`;
    if (lbCaption) lbCaption.textContent = item.title;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    syncAutoplay();
  };

  const closeLb = () => {
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = "";
    syncAutoplay();
  };

  if (villaTrack && N_REAL > 0) {
    // Build 2 seamless edge clones on each side so Slide I is flanked symmetrically and VII -> I glides forward endlessly
    const makeClone = (sourceSlide) => {
      const clone = sourceSlide.cloneNode(true);
      clone.classList.remove("is-active");
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("tabindex", "-1");
      clone.setAttribute("data-clone", "true");
      const img = clone.querySelector("img");
      if (img) img.loading = "eager";
      return clone;
    };

    const headClones = origSlides.slice(-CLONES_PER_SIDE).map(makeClone);
    const tailClones = origSlides.slice(0, CLONES_PER_SIDE).map(makeClone);
    headClones.reverse().forEach((c) => villaTrack.insertBefore(c, villaTrack.firstChild));
    tailClones.forEach((c) => villaTrack.appendChild(c));

    // Also eagerly load Slide VII so the left flank of Slide I is immediately crisp
    const lastRealImg = origSlides[N_REAL - 1].querySelector("img");
    if (lastRealImg) lastRealImg.loading = "eager";
    const secondRealImg = origSlides[1] && origSlides[1].querySelector("img");
    if (secondRealImg) secondRealImg.loading = "eager";

    const allSlides = Array.from(villaTrack.querySelectorAll(".villa-slide"));

    const realIdxForDom = (domIdx) => {
      const r = Number(allSlides[domIdx]?.getAttribute("data-slide-idx") || 0);
      return ((r % N_REAL) + N_REAL) % N_REAL;
    };

    const scrollLeftForDom = (domIdx) => {
      const slide = allSlides[domIdx];
      if (!slide) return 0;
      return Math.max(0, slide.offsetLeft - (villaTrack.clientWidth - slide.offsetWidth) / 2);
    };

    const syncActiveUI = (domIdx) => {
      const realIdx = realIdxForDom(domIdx);
      activeDomIdx = domIdx;
      activeRealIdx = realIdx;
      allSlides.forEach((s, i) => s.classList.toggle("is-active", i === domIdx));
      villaDashes.forEach((d, i) => d.setAttribute("aria-current", i === realIdx ? "true" : "false"));
      const item = GALLERY_ITEMS[realIdx];
      if (plaqueNum) plaqueNum.textContent = `${item.roman} / VII`;
      if (plaqueTitle) plaqueTitle.textContent = item.title;
    };

    let glideRaf = 0;
    let isGliding = false;

    const cancelGlide = () => {
      if (glideRaf) {
        window.cancelAnimationFrame(glideRaf);
        glideRaf = 0;
      }
      if (isGliding) {
        isGliding = false;
        villaTrack.style.scrollSnapType = "";
      }
    };

    const jumpSilentlyToDom = (targetDomIdx) => {
      cancelGlide();
      villaTrack.classList.add("is-jumping");
      villaTrack.style.scrollSnapType = "none";
      villaTrack.scrollLeft = scrollLeftForDom(targetDomIdx);
      syncActiveUI(targetDomIdx);
      void villaTrack.offsetWidth; // Commit instant position with transitions off
      villaTrack.style.scrollSnapType = "";
      window.requestAnimationFrame(() => villaTrack.classList.remove("is-jumping"));
    };

    const GLIDE_AUTO_MS = 1250;   // Unhurried 1.25s silk ease-in-out glide
    const GLIDE_CLICK_MS = 820;   // Velvety responsive glide on arrow/dash/flank clicks

    const goToDom = (domIdx, smooth = true, durationMs = GLIDE_CLICK_MS, onDone) => {
      const clamped = Math.max(0, Math.min(allSlides.length - 1, domIdx));
      if (!smooth || prefersReducedMotion) {
        jumpSilentlyToDom(clamped);
        if (onDone) onDone();
        return;
      }

      cancelGlide();
      const startLeft = villaTrack.scrollLeft;
      const targetLeft = scrollLeftForDom(clamped);
      const delta = targetLeft - startLeft;
      syncActiveUI(clamped);

      if (Math.abs(delta) < 1) {
        normalizeIfClone();
        if (onDone) onDone();
        return;
      }

      isGliding = true;
      villaTrack.style.scrollSnapType = "none";
      const startTime = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        // Weighted cubic ease-in-out: whisper launch, feather-soft landing
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        villaTrack.scrollLeft = startLeft + delta * eased;
        if (t < 1) {
          glideRaf = window.requestAnimationFrame(step);
        } else {
          glideRaf = 0;
          isGliding = false;
          villaTrack.style.scrollSnapType = "";
          normalizeIfClone();
          if (onDone) onDone();
        }
      };

      glideRaf = window.requestAnimationFrame(step);
    };

    const goToReal = (realIdx, smooth = true) => {
      const targetReal = ((realIdx % N_REAL) + N_REAL) % N_REAL;
      goToDom(CLONES_PER_SIDE + targetReal, smooth, GLIDE_CLICK_MS);
    };

    const normalizeIfClone = () => {
      if (activeDomIdx < CLONES_PER_SIDE) {
        jumpSilentlyToDom(activeDomIdx + N_REAL);
      } else if (activeDomIdx >= CLONES_PER_SIDE + N_REAL) {
        jumpSilentlyToDom(activeDomIdx - N_REAL);
      }
    };

    let scrollRaf = 0;
    let settleTimer = 0;
    let dragging = false;
    let touching = false;

    const detectCenteredSlide = () => {
      scrollRaf = 0;
      if (isGliding) return;
      const center = villaTrack.scrollLeft + villaTrack.clientWidth / 2;
      let bestDom = activeDomIdx;
      let bestDist = Infinity;
      allSlides.forEach((slide, i) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(slideCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestDom = i;
        }
      });
      syncActiveUI(bestDom);
    };

    villaTrack.addEventListener("scroll", () => {
      if (isGliding) return;
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(detectCenteredSlide);
      window.clearTimeout(settleTimer);
      if (!dragging && !touching) {
        settleTimer = window.setTimeout(() => {
          detectCenteredSlide();
          normalizeIfClone();
        }, 160);
      }
    }, { passive: true });

    // Viewport-Gated Autoplay (starts ONLY when #villa is visible)
    const AUTOPLAY_MS = 2000;       // Calm 2s pause on each centered photo between 1.25s glides
    const MANUAL_PAUSE_MS = 3500;   // Brief breathing room after guest interaction
    let autoTimer = 0;
    let isInView = false;
    let isHovering = false;

    const clearAutoTimer = () => {
      if (autoTimer) {
        window.clearTimeout(autoTimer);
        autoTimer = 0;
      }
    };

    const canAutoplay = () =>
      isInView &&
      !prefersReducedMotion &&
      !isHovering &&
      !dragging &&
      !touching &&
      !document.hidden &&
      (!lb || lb.hidden);

    const scheduleAutoplay = (delay = AUTOPLAY_MS) => {
      clearAutoTimer();
      if (!canAutoplay()) return;
      autoTimer = window.setTimeout(() => {
        if (!canAutoplay()) return;
        normalizeIfClone();
        goToDom(activeDomIdx + 1, true, GLIDE_AUTO_MS, () => {
          scheduleAutoplay(AUTOPLAY_MS);
        });
      }, delay);
    };

    syncAutoplay = (delay = AUTOPLAY_MS) => {
      if (canAutoplay()) scheduleAutoplay(delay);
      else clearAutoTimer();
    };

    const onUserInteract = () => {
      clearAutoTimer();
      scheduleAutoplay(MANUAL_PAUSE_MS);
    };

    if (villaSection && "IntersectionObserver" in window) {
      const vpObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting;
            syncAutoplay(AUTOPLAY_MS);
          });
        },
        { threshold: 0.3 }
      );
      vpObs.observe(villaSection);
    }

    if (villaStage) {
      villaStage.addEventListener("mouseenter", () => {
        isHovering = true;
        clearAutoTimer();
      });
      villaStage.addEventListener("mouseleave", () => {
        isHovering = false;
        syncAutoplay(AUTOPLAY_MS);
      });
    }

    document.addEventListener("visibilitychange", () => syncAutoplay(AUTOPLAY_MS));

    villaTrack.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > 4) {
        cancelGlide();
        onUserInteract();
      }
    }, { passive: true });

    villaTrack.addEventListener("touchstart", () => {
      touching = true;
      cancelGlide();
      clearAutoTimer();
    }, { passive: true });
    villaTrack.addEventListener("touchend", () => {
      touching = false;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        detectCenteredSlide();
        normalizeIfClone();
      }, 220);
      onUserInteract();
    }, { passive: true });

    // Gentle desktop mouse-drag swiping
    let draggedPx = 0;
    let dragStartX = 0;
    let dragStartScroll = 0;

    villaTrack.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      cancelGlide();
      dragging = true;
      draggedPx = 0;
      dragStartX = e.clientX;
      dragStartScroll = villaTrack.scrollLeft;
      villaTrack.style.scrollSnapType = "none";
      clearAutoTimer();
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      draggedPx = Math.max(draggedPx, Math.abs(dx));
      villaTrack.scrollLeft = dragStartScroll - dx;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      villaTrack.style.scrollSnapType = "";
      detectCenteredSlide();
      if (draggedPx > 8) goToDom(activeDomIdx, true, 520);
      onUserInteract();
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // Click peeking slide -> glide smoothly to center; click active center slide -> open Lightbox
    allSlides.forEach((slide, domIdx) => {
      slide.addEventListener("click", (e) => {
        if (draggedPx > 8) {
          e.preventDefault();
          draggedPx = 0;
          return;
        }
        if (domIdx !== activeDomIdx) {
          goToDom(domIdx, true);
          onUserInteract();
        } else {
          showLb(realIdxForDom(domIdx));
        }
      });
    });

    villaDashes.forEach((dash, idx) => {
      dash.addEventListener("click", () => {
        normalizeIfClone();
        goToReal(idx, true);
        onUserInteract();
      });
    });

    if (villaPrev) {
      villaPrev.addEventListener("click", () => {
        normalizeIfClone();
        goToDom(activeDomIdx - 1, true);
        onUserInteract();
      });
    }
    if (villaNext) {
      villaNext.addEventListener("click", () => {
        normalizeIfClone();
        goToDom(activeDomIdx + 1, true);
        onUserInteract();
      });
    }

    villaTrack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        normalizeIfClone();
        goToDom(activeDomIdx - 1, true);
        onUserInteract();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        normalizeIfClone();
        goToDom(activeDomIdx + 1, true);
        onUserInteract();
      }
    });

    // Center Real Slide 0 (The Panoramic Pool) silently on load and keep centered on viewport resize
    const recenter = () => jumpSilentlyToDom(CLONES_PER_SIDE + activeRealIdx);
    window.requestAnimationFrame(recenter);
    window.addEventListener("resize", recenter, { passive: true });
  }

  if (lb && lbImg) {
    if (lbClose) lbClose.addEventListener("click", closeLb);
    if (lbPrev) lbPrev.addEventListener("click", () => showLb(lbIndex - 1));
    if (lbNext) lbNext.addEventListener("click", () => showLb(lbIndex + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLb();
    });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") showLb(lbIndex - 1);
      else if (e.key === "ArrowRight") showLb(lbIndex + 1);
    });

    let touchStartX = 0;
    lb.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) showLb(dx < 0 ? lbIndex + 1 : lbIndex - 1);
    }, { passive: true });
  }

  /* 3. Scroll Reveals & Lazy Coastal Map Hydration */
  const revealEls = document.querySelectorAll(".reveal");
  const closingEl = document.getElementById("closing-reveal");
  const lazyMaps = document.querySelectorAll("iframe[data-src]");

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-shown", "true");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => obs.observe(el));

    if (closingEl) {
      const cObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              closingEl.setAttribute("data-ready", "true");
              cObs.disconnect();
            }
          });
        },
        { rootMargin: "0px 0px -15% 0px" }
      );
      cObs.observe(closingEl);
    }

    const mapObs = new IntersectionObserver(
      (entries, mObs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const iframe = entry.target;
            iframe.src = iframe.getAttribute("data-src");
            iframe.removeAttribute("data-src");
            mObs.unobserve(iframe);
          }
        });
      },
      { rootMargin: "450px 0px" }
    );
    lazyMaps.forEach((f) => mapObs.observe(f));
  } else {
    revealEls.forEach((el) => el.setAttribute("data-shown", "true"));
    if (closingEl) closingEl.setAttribute("data-ready", "true");
    lazyMaps.forEach((f) => {
      f.src = f.getAttribute("data-src");
      f.removeAttribute("data-src");
    });
  }

  /* 4. Double-Border Inverted-Corner SVG Frame + Microscopic Corner Diamond Pips */
  const framePath = (w, h, inset, r) => {
    const x1 = inset;
    const x2 = w - inset;
    const y1 = inset;
    const y2 = h - inset;
    return `M${x1 + r} ${y1} H${x2 - r} A${r} ${r} 0 0 0 ${x2} ${y1 + r} V${y2 - r} A${r} ${r} 0 0 0 ${x2 - r} ${y2} H${x1 + r} A${r} ${r} 0 0 0 ${x1} ${y2 - r} V${y1 + r} A${r} ${r} 0 0 0 ${x1 + r} ${y1} Z`;
  };

  const cornerPipsSvg = (w, h, inset, r, color) => {
    const d = 2.1;
    const off = inset + r * 0.34;
    const pts = [[off, off], [w - off, off], [w - off, h - off], [off, h - off]];
    return pts
      .map(
        ([cx, cy]) =>
          `<path d="M ${cx.toFixed(1)},${(cy - d).toFixed(1)} L ${(cx + d).toFixed(1)},${cy.toFixed(1)} L ${cx.toFixed(1)},${(cy + d).toFixed(1)} L ${(cx - d).toFixed(1)},${cy.toFixed(1)} Z" fill="${color}" opacity="0.82"></path>`
      )
      .join("");
  };

  const paintOrnateFrame = (svg) => {
    const parent = svg.parentElement;
    const rect = svg.getBoundingClientRect();
    const w = svg.clientWidth || (parent ? parent.clientWidth : 0) || rect.width;
    const h = svg.clientHeight || (parent ? parent.clientHeight : 0) || rect.height;
    if (w < 40 || h < 40) return;
    const color = svg.getAttribute("data-ornate-frame") || "var(--gold-deep)";
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML =
      `<path d="${framePath(w, h, 12, 16)}" fill="none" stroke="${color}" stroke-width="1"></path>` +
      `<path d="${framePath(w, h, 17, 13)}" fill="none" stroke="${color}" stroke-width="0.6" opacity="0.7"></path>` +
      cornerPipsSvg(w, h, 12, 16, color);
  };

  const ornateSvgs = document.querySelectorAll("svg[data-ornate-frame]");
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver((entries) => {
      entries.forEach((entry) => paintOrnateFrame(entry.target));
    });
    ornateSvgs.forEach((svg) => {
      paintOrnateFrame(svg);
      ro.observe(svg);
    });
  } else {
    ornateSvgs.forEach(paintOrnateFrame);
  }

  /* 5. Live Tabular Countdown */
  const cdD = document.getElementById("cd-days");
  const cdH = document.getElementById("cd-hours");
  const cdM = document.getElementById("cd-minutes");
  const cdS = document.getElementById("cd-seconds");

  const tick = () => {
    const r = Math.max(0, TARGET_MS - Date.now());
    if (cdD) cdD.textContent = String(Math.floor(r / 864e5));
    if (cdH) cdH.textContent = String(Math.floor(r / 36e5) % 24).padStart(2, "0");
    if (cdM) cdM.textContent = String(Math.floor(r / 6e4) % 60).padStart(2, "0");
    if (cdS) cdS.textContent = String(Math.floor(r / 1e3) % 60).padStart(2, "0");
  };
  tick();
  window.setInterval(tick, 1000);

  /* 6. Apple / Outlook .ICS Calendar Generator (Both Days) */
  const icsBtn = document.getElementById("btn-ics");
  if (icsBtn) {
    icsBtn.addEventListener("click", () => {
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Shane & Yuliia//Wedding//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:welcome-party@shane-yuliia",
        "DTSTAMP:20261204T000000Z",
        "DTSTART:20270917T160000Z",
        "DTEND:20270917T210000Z",
        "SUMMARY:Welcome Party · Shane & Yuliia",
        "LOCATION:Villa Cattani Stuart\\, Via Trebbiantico 67\\, 61122 Pesaro PU\\, Italy",
        "END:VEVENT",
        "BEGIN:VEVENT",
        "UID:wedding-day@shane-yuliia",
        "DTSTAMP:20261204T000000Z",
        "DTSTART:20270918T143000Z",
        "DTEND:20270918T220000Z",
        "SUMMARY:Shane & Yuliia's Wedding · Villa Cattani Stuart",
        "LOCATION:Villa Cattani Stuart\\, Via Trebbiantico 67\\, 61122 Pesaro PU\\, Italy",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "shane-yuliia-17-18-09-2027.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  /* 7. Two-Day + Airport Transfer RSVP Form */
  const form = document.getElementById("rsvp-form");
  const nameInput = document.getElementById("rsvp-name");
  const attendBtns = Array.from(document.querySelectorAll("[data-attend]"));
  const transferBtns = Array.from(document.querySelectorAll("[data-transfer]"));
  const airportBtns = Array.from(document.querySelectorAll("[data-airport]"));
  const attendingFields = document.getElementById("attending-fields");
  const companionsField = document.getElementById("companions-field");
  const airportField = document.getElementById("airport-field");
  const countDec = document.getElementById("count-dec");
  const countInc = document.getElementById("count-inc");
  const countVal = document.getElementById("count-val");
  const companionsInput = document.getElementById("rsvp-companions");
  const dietaryInput = document.getElementById("rsvp-dietary");
  const messageInput = document.getElementById("rsvp-message");
  const errorEl = document.getElementById("rsvp-error");
  const submitBtn = document.getElementById("rsvp-submit");
  const successEl = document.getElementById("rsvp-success");
  const thanksBody = document.getElementById("rsvp-thanks-body");
  const againBtn = document.getElementById("rsvp-again");

  let attendChoice = null; // null | "both" | "wedding" | "no"
  let guestCount = 1;
  let needsTransfer = true;
  let arrivalAirport = "";

  const setRadioStyle = (btn, checked, textClass = "text-lg") => {
    btn.setAttribute("aria-checked", checked ? "true" : "false");
    btn.className = `min-h-12 flex-1 border px-3 py-2 font-serif ${textClass} transition-colors ${
      checked ? "border-burgundy bg-burgundy text-cream" : "border-gold-deep/50 text-ink hover:border-burgundy"
    }`;
  };

  const setDrawerOpen = (el, open) => {
    if (!el) return;
    el.classList.toggle("is-open", open);
    el.setAttribute("aria-hidden", open ? "false" : "true");
  };

  const syncConditional = () => {
    const isAttending = attendChoice === "both" || attendChoice === "wedding";
    setDrawerOpen(attendingFields, isAttending);
    setDrawerOpen(companionsField, isAttending && guestCount > 1);
    setDrawerOpen(airportField, isAttending && needsTransfer);
    if (countVal) countVal.textContent = String(guestCount);
  };

  attendBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      attendChoice = btn.getAttribute("data-attend");
      attendBtns.forEach((b) => setRadioStyle(b, b === btn, "text-base"));
      syncConditional();
      if (errorEl) errorEl.hidden = true;
    });
  });

  transferBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      needsTransfer = btn.getAttribute("data-transfer") === "yes";
      transferBtns.forEach((b) => setRadioStyle(b, b === btn, "text-lg"));
      syncConditional();
    });
  });

  airportBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      arrivalAirport = btn.getAttribute("data-airport") || "";
      airportBtns.forEach((b) => setRadioStyle(b, b === btn, "text-base"));
    });
  });

  if (countDec) {
    countDec.addEventListener("click", () => {
      guestCount = Math.max(1, guestCount - 1);
      syncConditional();
    });
  }

  if (countInc) {
    countInc.addEventListener("click", () => {
      guestCount = Math.min(10, guestCount + 1);
      syncConditional();
    });
  }

  const saveLocalReply = (record) => {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "[]");
      existing.unshift(record);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existing));
    } catch {}
  };

  if (form && successEl) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const hp = form.querySelector('input[name="botcheck"]');
      if (hp && hp.checked) return;

      const fullName = (nameInput ? nameInput.value : "").trim();
      if (!fullName || !attendChoice) {
        if (errorEl) {
          errorEl.textContent = "Please fill in your name and select your attendance.";
          errorEl.hidden = false;
        }
        return;
      }

      if (errorEl) errorEl.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      const isAttending = attendChoice !== "no";
      const eventScope =
        attendChoice === "both" ? "Both days (Sept 17 & 18)" : attendChoice === "wedding" ? "Wedding day (Sept 18)" : "Declined";

      const payload = {
        action: "rsvp",
        wedding_slug: WEDDING_SLUG,
        id: `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        submitted_at: new Date().toISOString(),
        full_name: fullName,
        attending: isAttending,
        events: eventScope,
        guest_count: isAttending ? guestCount : 0,
        guest_names: isAttending && guestCount > 1 ? (companionsInput ? companionsInput.value.trim() : "") : "",
        dietary: isAttending ? (dietaryInput ? dietaryInput.value.trim() : "") : "",
        transfer: isAttending ? needsTransfer : false,
        airport: isAttending && needsTransfer ? arrivalAirport : "",
        message: messageInput ? messageInput.value.trim() : ""
      };

      try {
        if (RSVP_API_URL) {
          const res = await fetch(RSVP_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error("HTTP");
          const data = await res.json().catch(() => ({ ok: true }));
          if (data && data.ok === false) throw new Error("API");
        } else {
          saveLocalReply(payload);
        }

        if (thanksBody) {
          thanksBody.textContent = isAttending
            ? "We can't wait to celebrate together at Villa Cattani Stuart."
            : "We'll miss you dearly. Thank you for letting us know.";
        }
        form.hidden = true;
        successEl.hidden = false;
      } catch {
        if (errorEl) {
          errorEl.textContent = "We couldn't send your reply. Please try again.";
          errorEl.hidden = false;
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send reply";
      }
    });

    if (againBtn) {
      againBtn.addEventListener("click", () => {
        form.reset();
        attendChoice = null;
        guestCount = 1;
        needsTransfer = true;
        arrivalAirport = "";
        attendBtns.forEach((b) => setRadioStyle(b, false, "text-base"));
        transferBtns.forEach((b) => setRadioStyle(b, b.getAttribute("data-transfer") === "yes", "text-lg"));
        airportBtns.forEach((b) => setRadioStyle(b, false, "text-base"));
        syncConditional();
        if (errorEl) errorEl.hidden = true;
        successEl.hidden = true;
        form.hidden = false;
      });
    }
  }
})();
