/* ==========================================================================
   UI 动效与交互增强模块
   包含：光标聚光灯（快捷方式网格，带布局缓存）、3D 倾斜卡片、磁吸按钮、
         滚动渐显、导航吸顶、平滑滚动、回到顶部与下拉菜单交错动效。
   已保留系统原生光标以确保指针零延迟；持续指针动效在触屏与减动效模式下自动停用。
   ========================================================================== */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

function allowPointerEffects() {
  return finePointer.matches && !reducedMotion.matches;
}

export function smoothScrollTo(top = 0) {
  window.scrollTo({
    top: Math.max(0, top),
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

/* ---------- 05. 光标聚光灯（Cursor Spotlight · 仅快捷方式网格，带 rect 缓存） ---------- */

function initCursorSpotlight() {
  const grid = document.querySelector("#shortcutGrid");
  if (!grid) return;

  const RADIUS_BUFFER = 250;
  const litCards = new Set();
  let cachedCards = [];
  let cacheDirty = true;
  let pointerX = 0;
  let pointerY = 0;
  let lastPaintX = -9999;
  let lastPaintY = -9999;
  let rafId = 0;
  let inside = false;

  function invalidateCache() {
    cacheDirty = true;
  }

  function refreshCache() {
    cachedCards = Array.from(grid.querySelectorAll(".shortcut-card")).map((card) => ({
      card,
      rect: card.getBoundingClientRect(),
    }));
    cacheDirty = false;
  }

  function clearLit() {
    litCards.forEach((card) => {
      card.removeAttribute("data-spot");
    });
    litCards.clear();
    lastPaintX = -9999;
    lastPaintY = -9999;
  }

  function updateFrame() {
    rafId = 0;
    if (!inside || !allowPointerEffects()) {
      clearLit();
      return;
    }

    if (Math.hypot(pointerX - lastPaintX, pointerY - lastPaintY) < 2) return;
    lastPaintX = pointerX;
    lastPaintY = pointerY;

    if (cacheDirty) refreshCache();

    const nextLit = new Set();

    for (let i = 0; i < cachedCards.length; i += 1) {
      const { card, rect } = cachedCards[i];
      const nearestX = Math.max(rect.left, Math.min(pointerX, rect.right));
      const nearestY = Math.max(rect.top, Math.min(pointerY, rect.bottom));
      const dist = Math.hypot(pointerX - nearestX, pointerY - nearestY);

      if (dist <= RADIUS_BUFFER) {
        card.style.setProperty("--spot-x", `${(pointerX - rect.left).toFixed(0)}px`);
        card.style.setProperty("--spot-y", `${(pointerY - rect.top).toFixed(0)}px`);
        card.setAttribute("data-spot", "on");
        nextLit.add(card);
      } else if (litCards.has(card)) {
        card.removeAttribute("data-spot");
      }
    }

    litCards.forEach((card) => {
      if (!nextLit.has(card)) card.removeAttribute("data-spot");
    });
    litCards.clear();
    nextLit.forEach((card) => litCards.add(card));
  }

  grid.addEventListener(
    "pointerenter",
    (event) => {
      if (event.pointerType !== "mouse" || !allowPointerEffects()) return;
      inside = true;
      invalidateCache();
    },
    { passive: true },
  );

  grid.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || !allowPointerEffects()) return;
      inside = true;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(updateFrame);
    },
    { passive: true },
  );

  grid.addEventListener(
    "pointerleave",
    () => {
      inside = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearLit();
    },
    { passive: true },
  );

  window.addEventListener("scroll", invalidateCache, { passive: true });
  window.addEventListener("resize", invalidateCache, { passive: true });
  document.addEventListener("shortcutschange", () => {
    invalidateCache();
    clearLit();
  });

  const resetOnChange = () => {
    if (!allowPointerEffects()) clearLit();
  };
  finePointer.addEventListener("change", resetOnChange);
  reducedMotion.addEventListener("change", resetOnChange);

  return { invalidateCache };
}

/* ---------- 06. 倾斜卡片（3D Tilt Card · 仅快捷方式网格，带单卡 rect 缓存） ---------- */

function initTiltCards() {
  const grid = document.querySelector("#shortcutGrid");
  if (!grid) return;

  const MAX_DEG = 5;
  let activeCard = null;
  let activeRect = null;
  let rafId = 0;
  let pendingEvent = null;

  function resetCard(card) {
    if (!card) return;
    card.classList.remove("is-tilting");
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  }

  function applyTilt() {
    rafId = 0;
    const event = pendingEvent;
    pendingEvent = null;
    if (!event || !allowPointerEffects()) {
      resetCard(activeCard);
      activeCard = null;
      activeRect = null;
      return;
    }

    const card = event.target instanceof Element ? event.target.closest(".shortcut-card") : null;
    if (!card || !grid.contains(card) || card.classList.contains("is-dragging")) {
      resetCard(activeCard);
      activeCard = null;
      activeRect = null;
      return;
    }

    if (activeCard !== card) {
      resetCard(activeCard);
      activeCard = card;
      activeRect = card.getBoundingClientRect();
    }

    if (!activeRect || !activeRect.width || !activeRect.height) return;
    const nx = Math.max(-1, Math.min(1, ((event.clientX - activeRect.left) / activeRect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((event.clientY - activeRect.top) / activeRect.height) * 2 - 1));

    card.classList.add("is-tilting");
    card.style.setProperty("--tilt-x", `${(-ny * MAX_DEG).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(nx * MAX_DEG).toFixed(2)}deg`);
  }

  grid.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse" || !allowPointerEffects()) return;
      pendingEvent = event;
      if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
    },
    { passive: true },
  );

  const clearActive = () => {
    pendingEvent = null;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    resetCard(activeCard);
    activeCard = null;
    activeRect = null;
  };

  grid.addEventListener("pointerleave", clearActive, { passive: true });
  grid.addEventListener("dragstart", clearActive, { passive: true });
  window.addEventListener("scroll", () => { activeRect = null; if (activeCard) activeRect = activeCard.getBoundingClientRect(); }, { passive: true });

  const resetOnChange = () => {
    if (!allowPointerEffects()) clearActive();
  };
  finePointer.addEventListener("change", resetOnChange);
  reducedMotion.addEventListener("change", resetOnChange);
}

/* ---------- 03. 磁吸按钮（Magnetic Button） ---------- */

function initMagneticButtons() {
  const targets = [
    { selector: ".page-control", strength: 0.3, maxOffset: 6 },
    { selector: ".back-to-top", strength: 0.3, maxOffset: 6 },
    { selector: ".search-button", strength: 0.18, maxOffset: 5 },
    { selector: "#addShortcutButton", strength: 0.2, maxOffset: 4.5 },
    { selector: "#aiOrganizeButton", strength: 0.2, maxOffset: 4.5 },
  ];

  targets.forEach(({ selector, strength, maxOffset }) => {
    document.querySelectorAll(selector).forEach((button) => {
      button.classList.add("is-magnetic");
      let rafId = 0;
      let nextX = 0;
      let nextY = 0;
      let rect = null;

      const applyOffset = () => {
        rafId = 0;
        button.style.setProperty("--mag-x", `${nextX.toFixed(1)}px`);
        button.style.setProperty("--mag-y", `${nextY.toFixed(1)}px`);
      };

      const reset = () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        rect = null;
        button.classList.remove("is-magnetic-active");
        button.style.setProperty("--mag-x", "0px");
        button.style.setProperty("--mag-y", "0px");
      };

      button.addEventListener(
        "pointerenter",
        (event) => {
          if (event.pointerType !== "mouse" || !allowPointerEffects() || button.disabled) return;
          rect = button.getBoundingClientRect();
        },
        { passive: true },
      );

      button.addEventListener(
        "pointermove",
        (event) => {
          if (event.pointerType !== "mouse" || !allowPointerEffects() || button.disabled) return;
          if (!rect) rect = button.getBoundingClientRect();
          const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
          const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
          nextX = Math.max(-maxOffset, Math.min(maxOffset, dx));
          nextY = Math.max(-maxOffset, Math.min(maxOffset, dy));
          button.classList.add("is-magnetic-active");
          if (!rafId) rafId = window.requestAnimationFrame(applyOffset);
        },
        { passive: true },
      );

      button.addEventListener("pointerleave", reset, { passive: true });
      button.addEventListener("pointercancel", reset, { passive: true });
      button.addEventListener("blur", reset);
      window.addEventListener("blur", reset);
    });
  });
}

/* ---------- 07. 滚动渐显（Scroll Reveal） ---------- */

function createScrollReveal() {
  const STAGGER_MS = 80;
  const DURATION_MS = 400;
  const observers = new Set();

  if (!reducedMotion.matches && typeof IntersectionObserver === "function") {
    document.documentElement.classList.add("has-scroll-reveal");
  }

  function revealNode(node, delayMs = 0) {
    if (node.dataset.reveal === "visible" || node.dataset.reveal === "done") return;
    node.style.setProperty("--reveal-delay", `${delayMs}ms`);
    node.dataset.reveal = "visible";

    window.setTimeout(() => {
      if (node.dataset.reveal === "visible") {
        node.dataset.reveal = "done";
        node.style.removeProperty("--reveal-delay");
      }
    }, DURATION_MS + delayMs + 80);
  }

  function revealAllPending() {
    document.querySelectorAll("[data-reveal='pending']").forEach((node) => {
      node.dataset.reveal = "done";
      node.style.removeProperty("--reveal-delay");
    });
  }

  function observeGroup(nodes, { root = null, maxBatchStagger = 8 } = {}) {
    const list = Array.from(nodes).filter(Boolean);
    if (!list.length) return;

    if (reducedMotion.matches || typeof IntersectionObserver !== "function") {
      list.forEach((node) => {
        node.dataset.reveal = "done";
      });
      return;
    }

    const orderMap = new Map();
    list.forEach((node, index) => {
      orderMap.set(node, index);
      if (node.dataset.reveal !== "done" && node.dataset.reveal !== "visible") {
        node.dataset.reveal = "pending";
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => (orderMap.get(a.target) ?? 0) - (orderMap.get(b.target) ?? 0));

        entering.forEach((entry, batchIndex) => {
          const capped = Math.min(batchIndex, maxBatchStagger);
          revealNode(entry.target, capped * STAGGER_MS);
          observer.unobserve(entry.target);
        });
      },
      {
        root,
        threshold: 0.15,
      },
    );

    observers.add(observer);
    list.forEach((node) => {
      if (node.dataset.reveal === "pending") {
        const viewportH = root ? root.clientHeight : window.innerHeight;
        if (viewportH > 0 && node.getBoundingClientRect().height > viewportH * 1.1) {
          revealNode(node, 0);
        } else {
          observer.observe(node);
        }
      }
    });
  }

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      document.documentElement.classList.remove("has-scroll-reveal");
      observers.forEach((obs) => obs.disconnect());
      observers.clear();
      revealAllPending();
    }
  });

  const weatherCards = document.querySelectorAll(".weather-stage > .glass-card");
  if (weatherCards.length) {
    observeGroup(weatherCards);
  }

  return {
    observeGroup,
    revealAllPending,
  };
}

/* ---------- 08. 导航吸顶（一镜到底 FLIP 过渡 + 左右边缘模糊动效） ---------- */

function createStickyToolbar() {
  const toolbar = document.querySelector("#toolbar");
  const surface = toolbar?.querySelector(".toolbar-surface");
  const sentinel = document.querySelector("#toolbarSentinel");
  const stickySearchButton = document.querySelector("#stickySearchButton");
  const dividers = toolbar ? Array.from(toolbar.querySelectorAll(".toolbar-divider")) : [];
  const tabsShell = document.querySelector("#tabsScrollShell");
  const tabsTrack = document.querySelector("#categoryTabs");
  const searchInput = document.querySelector("#searchInput");
  const shortcutGrid = document.querySelector("#shortcutGrid");

  if (!toolbar || !sentinel) {
    return {
      isStuck: () => false,
      refreshNav: () => undefined,
      centerActiveTab: () => undefined,
      scrollToShortcutsIfStuck: () => undefined,
    };
  }

  const FLIP_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const activeAnimations = new Set();
  let stuck = false;
  let tabsScrollRaf = 0;
  let tabsScrollIdleTimer = 0;
  let pageScrollIdleTimer = 0;
  let stickyCheckRaf = 0;

  function canMorph() {
    return !reducedMotion.matches && !document.hidden && typeof Element.prototype.animate === "function";
  }

  function runMorph(node, frames, options) {
    if (!node) return null;
    const animation = node.animate(frames, { easing: FLIP_EASE, ...options });
    activeAnimations.add(animation);
    const release = () => activeAnimations.delete(animation);
    animation.finished.then(release, release);
    return animation;
  }

  function cancelMorphs() {
    activeAnimations.forEach((animation) => animation.cancel());
    activeAnimations.clear();
  }

  function updateTabEdges() {
    tabsScrollRaf = 0;
    if (!tabsShell || !tabsTrack) return;

    const maxScroll = Math.max(0, tabsTrack.scrollWidth - tabsTrack.clientWidth);
    const scrollLeft = Math.max(0, Math.min(maxScroll, tabsTrack.scrollLeft));
    const hasOverflow = maxScroll > 2;
    const leftRatio = hasOverflow ? Math.min(1, scrollLeft / 28) : 0;
    const rightRatio = hasOverflow ? Math.min(1, (maxScroll - scrollLeft) / 28) : 0;

    tabsShell.style.setProperty("--edge-left-ratio", leftRatio.toFixed(3));
    tabsShell.style.setProperty("--edge-right-ratio", rightRatio.toFixed(3));
    tabsShell.dataset.overflowLeft = String(leftRatio > 0.02);
    tabsShell.dataset.overflowRight = String(rightRatio > 0.02);
  }

  function scheduleTabEdges() {
    if (!tabsScrollRaf) tabsScrollRaf = window.requestAnimationFrame(updateTabEdges);
  }

  function markTabsScrolling() {
    if (!tabsShell) return;
    tabsShell.classList.add("is-scrolling");
    window.clearTimeout(tabsScrollIdleTimer);
    tabsScrollIdleTimer = window.setTimeout(() => {
      tabsShell.classList.remove("is-scrolling");
    }, 180);
  }

  function markPageScrolling() {
    if (!stuck) return;
    toolbar.classList.add("is-page-scrolling");
    window.clearTimeout(pageScrollIdleTimer);
    pageScrollIdleTimer = window.setTimeout(() => {
      toolbar.classList.remove("is-page-scrolling");
    }, 200);
  }

  function centerActiveTab() {
    if (!tabsTrack) return;
    if (tabsTrack.scrollWidth <= tabsTrack.clientWidth + 2) return;
    const active = tabsTrack.querySelector("button.is-active");
    if (!active) return;
    active.scrollIntoView({
      behavior: reducedMotion.matches ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
    scheduleTabEdges();
  }

  function collectMovingItems() {
    const items = [];
    if (tabsTrack) items.push(...tabsTrack.querySelectorAll("button"));
    toolbar.querySelectorAll(".actions > button:not([hidden])").forEach((btn) => items.push(btn));
    return items;
  }

  const setStuck = (next) => {
    if (stuck === next) return;
    const animate = canMorph();
    const isCompact = window.matchMedia("(max-width: 720px)").matches;
    const duration = isCompact ? 320 : 420;

    // 1. FIRST：在取消旧动画前记录所有元素当前的真实视觉位置，确保半途折返也一镜到底
    let surfaceBefore = null;
    const beforeRects = new Map();
    if (animate) {
      surfaceBefore = (surface || toolbar).getBoundingClientRect();
      collectMovingItems().forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) beforeRects.set(el, rect);
      });
      cancelMorphs();
    }

    // 2. 切换吸顶布局状态
    stuck = next;
    toolbar.classList.toggle("is-stuck", stuck);
    if (!stuck) toolbar.classList.remove("is-page-scrolling");
    if (stickySearchButton) {
      stickySearchButton.tabIndex = stuck ? 0 : -1;
      stickySearchButton.setAttribute("aria-hidden", String(!stuck));
    }
    updateTabEdges();

    if (!animate) return;

    // 3. LAST：读取目标布局位置
    const surfaceAfter = (surface || toolbar).getBoundingClientRect();
    const moves = [];
    beforeRects.forEach((before, el) => {
      const after = el.getBoundingClientRect();
      if (!after.width || !after.height) return;
      const dx = before.left - after.left;
      const dy = before.top - after.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        moves.push({ el, dx, dy });
      }
    });

    // 4. INVERT & PLAY：独立变形玻璃胶囊底板，所有导航按钮纯位移平滑滑入新位置
    if (surface && surfaceBefore && surfaceAfter.width > 0 && surfaceAfter.height > 0) {
      const dx = surfaceBefore.left - surfaceAfter.left;
      const dy = surfaceBefore.top - surfaceAfter.top;
      const sx = Math.max(0.2, surfaceBefore.width / surfaceAfter.width);
      const sy = Math.max(0.2, surfaceBefore.height / surfaceAfter.height);
      const fromTransform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

      if (stuck) {
        runMorph(
          surface,
          [
            { transform: fromTransform, opacity: 0.12, transformOrigin: "0 0" },
            { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1, transformOrigin: "0 0" },
          ],
          { duration },
        );
      } else {
        runMorph(
          surface,
          [
            { transform: fromTransform, opacity: 1, transformOrigin: "0 0" },
            { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 0, transformOrigin: "0 0" },
          ],
          { duration: Math.round(duration * 0.82) },
        );
      }
    }

    moves.forEach(({ el, dx, dy }) => {
      runMorph(
        el,
        [
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        { duration },
      );
    });

    if (stuck) {
      if (stickySearchButton) {
        runMorph(
          stickySearchButton,
          [
            { opacity: 0, transform: "translate3d(-10px, 0, 0) scale(0.84)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          ],
          { duration: Math.round(duration * 0.82), delay: 45, fill: "backwards" },
        );
      }
      dividers.forEach((divider) => {
        if (getComputedStyle(divider).display === "none") return;
        runMorph(
          divider,
          [
            { opacity: 0, transform: "scaleY(0.3)" },
            { opacity: 1, transform: "scaleY(1)" },
          ],
          { duration: 280, delay: 70, fill: "backwards" },
        );
      });
    }
  };

  // 带 8px 迟滞死区的吸顶判定，避免停在临界点时来回抖动
  const evaluateSticky = () => {
    stickyCheckRaf = 0;
    const top = sentinel.getBoundingClientRect().top;
    if (!stuck && top <= 12) {
      setStuck(true);
    } else if (stuck && top >= 20) {
      setStuck(false);
    }
  };

  const scheduleStickyCheck = () => {
    markPageScrolling();
    if (!stickyCheckRaf) stickyCheckRaf = window.requestAnimationFrame(evaluateSticky);
  };

  if (typeof IntersectionObserver === "function") {
    const observer = new IntersectionObserver(scheduleStickyCheck, {
      threshold: 0,
      rootMargin: "-12px 0px 0px 0px",
    });
    observer.observe(sentinel);
  }
  window.addEventListener("scroll", scheduleStickyCheck, { passive: true });
  window.addEventListener("resize", () => {
    scheduleStickyCheck();
    scheduleTabEdges();
  }, { passive: true });

  tabsTrack?.addEventListener(
    "scroll",
    () => {
      markTabsScrolling();
      scheduleTabEdges();
    },
    { passive: true },
  );

  // 分类较多横向溢出时，支持鼠标滚轮平滑左右滚动并驱动两侧边缘模糊
  tabsTrack?.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const maxScroll = tabsTrack.scrollWidth - tabsTrack.clientWidth;
      if (maxScroll <= 2) return;
      const canLeft = tabsTrack.scrollLeft > 0;
      const canRight = tabsTrack.scrollLeft < maxScroll - 1;
      if ((event.deltaY < 0 && canLeft) || (event.deltaY > 0 && canRight)) {
        event.preventDefault();
        markTabsScrolling();
        tabsTrack.scrollBy({
          left: event.deltaY * 1.15,
          behavior: reducedMotion.matches ? "auto" : "smooth",
        });
      }
    },
    { passive: false },
  );

  if (tabsTrack && typeof ResizeObserver === "function") {
    const resizeObs = new ResizeObserver(scheduleTabEdges);
    resizeObs.observe(tabsTrack);
    if (tabsShell) resizeObs.observe(tabsShell);
  }

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) cancelMorphs();
  });

  stickySearchButton?.addEventListener("click", () => {
    smoothScrollTo(0);
    window.setTimeout(
      () => {
        searchInput?.focus({ preventScroll: true });
      },
      reducedMotion.matches ? 0 : 280,
    );
  });

  evaluateSticky();
  scheduleTabEdges();

  return {
    isStuck: () => stuck,
    refreshNav: scheduleTabEdges,
    centerActiveTab,
    scrollToShortcutsIfStuck() {
      if (!stuck || !shortcutGrid) return;
      const gridTop = shortcutGrid.getBoundingClientRect().top;
      const toolbarBottom = toolbar.getBoundingClientRect().bottom + 14;
      if (gridTop < toolbarBottom) {
        const targetTop = window.scrollY + gridTop - toolbarBottom;
        smoothScrollTo(targetTop);
      }
    },
  };
}

/* ---------- 09 & 10. 平滑滚动 + 回到顶部（Smooth Scroll & Back to Top） ---------- */

function initBackToTopAndSmoothScroll() {
  const button = document.querySelector("#backToTopButton");
  const progressCircle = button?.querySelector(".back-to-top-progress");
  const CIRCUMFERENCE = 2 * Math.PI * 19;

  if (progressCircle) {
    progressCircle.style.strokeDasharray = `${CIRCUMFERENCE.toFixed(2)}`;
    progressCircle.style.strokeDashoffset = `${CIRCUMFERENCE.toFixed(2)}`;
  }

  if (button) {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
      const shouldShow = scrollY > 220;

      button.classList.toggle("is-visible", shouldShow);
      button.setAttribute("aria-hidden", String(!shouldShow));
      button.tabIndex = shouldShow ? 0 : -1;

      if (progressCircle) {
        const offset = CIRCUMFERENCE * (1 - progress);
        progressCircle.style.strokeDashoffset = offset.toFixed(2);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("load", scheduleUpdate, { passive: true });
    document.addEventListener("shortcutschange", scheduleUpdate);
    button.addEventListener("click", () => smoothScrollTo(0));
    update();
  }

  document.addEventListener(
    "wheel",
    (event) => {
      const strip = event.target instanceof Element ? event.target.closest(".hourly-strip") : null;
      if (!strip || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const canScrollLeft = strip.scrollLeft > 0;
      const canScrollRight = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
      if ((event.deltaY < 0 && canScrollLeft) || (event.deltaY > 0 && canScrollRight)) {
        event.preventDefault();
        strip.scrollBy({
          left: event.deltaY * 1.15,
          behavior: reducedMotion.matches ? "auto" : "smooth",
        });
      }
    },
    { passive: false },
  );
}

/* ---------- 02. 下拉菜单交错索引 ---------- */

function staggerChildren(container, selector, stepMs = 24, maxIndex = 7) {
  if (!container) return;
  container.querySelectorAll(selector).forEach((item, index) => {
    const delay = Math.min(index, maxIndex) * stepMs;
    item.style.setProperty("--menu-delay", `${delay}ms`);
  });
}

/* ---------- 初始化入口 ---------- */

export function initMotion() {
  const spotlight = initCursorSpotlight();
  initTiltCards();
  initMagneticButtons();
  const scrollReveal = createScrollReveal();
  const stickyToolbar = createStickyToolbar();
  initBackToTopAndSmoothScroll();

  return {
    smoothScrollTo,
    staggerDropdown: staggerChildren,
    observeRevealGroup: scrollReveal.observeGroup,
    scrollToShortcutsIfStuck: stickyToolbar.scrollToShortcutsIfStuck,
    refreshStickyNav: stickyToolbar.refreshNav,
    centerActiveTab: stickyToolbar.centerActiveTab,
    invalidateSpotlight() {
      spotlight?.invalidateCache();
    },
    onDialogOpen(dialog) {
      if (!dialog) return;
      const items = dialog.querySelectorAll(".history-detail-event, .forecast-day");
      if (items.length) {
        scrollReveal.observeGroup(items, { root: dialog, maxBatchStagger: 6 });
      }
    },
  };
}
