/* ==========================================================================
   UI 动效与交互增强模块
   包含：自定义光标、光标聚光灯、3D 倾斜卡片、磁吸按钮、
         滚动渐显、导航吸顶、平滑滚动、回到顶部与下拉菜单交错动效。
   所有持续指针效果均在触屏 / coarse pointer 与 prefers-reduced-motion 下自动停用。
   ========================================================================== */

const CUSTOM_CURSOR_KEY = "browser-launchpad-custom-cursor-v1";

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

/* ---------- 04. 自定义光标（Custom Cursor） ---------- */

function createCustomCursor() {
  const INTERACTIVE_SELECTOR = [
    "a",
    "button",
    "[role='button']",
    "[role='option']",
    "summary",
    "select",
    "label.import-button",
    "label.sync-visibility-toggle",
    ".ai-options label",
    ".shortcut-card",
    ".weather-panel",
    ".today-history-panel",
  ].join(", ");

  const TEXT_INPUT_SELECTOR = [
    "input:not([type='checkbox']):not([type='radio']):not([type='color']):not([type='file']):not([type='button']):not([type='submit'])",
    "textarea",
    "[contenteditable='true']",
  ].join(", ");

  const supportsPopover = typeof HTMLElement.prototype.showPopover === "function";

  let userEnabled = readCursorPreference();
  let touchSuppressed = false;
  let visible = false;
  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let rafId = 0;

  const cursorEl = document.createElement("div");
  cursorEl.className = "custom-cursor";
  cursorEl.setAttribute("aria-hidden", "true");
  cursorEl.dataset.state = "default";
  if (supportsPopover) {
    cursorEl.setAttribute("popover", "manual");
  }
  cursorEl.innerHTML =
    '<span class="custom-cursor-ring"></span><span class="custom-cursor-dot"></span>';
  document.body.append(cursorEl);

  function readCursorPreference() {
    try {
      return localStorage.getItem(CUSTOM_CURSOR_KEY) !== "0";
    } catch {
      return true;
    }
  }

  function writeCursorPreference(enabled) {
    try {
      localStorage.setItem(CUSTOM_CURSOR_KEY, enabled ? "1" : "0");
    } catch {
      // 存储不可用时仅在当前会话生效。
    }
  }

  function hasOpenDialog() {
    return Boolean(document.querySelector("dialog[open]"));
  }

  function shouldBeActive() {
    if (!userEnabled || touchSuppressed || !allowPointerEffects()) return false;
    if (!supportsPopover && hasOpenDialog()) return false;
    return true;
  }

  function promoteLayer() {
    if (!supportsPopover || !cursorEl.isConnected) return;
    if (!shouldBeActive() || !visible) return;
    try {
      if (cursorEl.matches(":popover-open")) {
        cursorEl.hidePopover();
      }
      cursorEl.showPopover();
    } catch {
      // 忽略不支持或不可见时的 top-layer 切换异常。
    }
  }

  function hidePopoverSafe() {
    if (!supportsPopover) return;
    try {
      if (cursorEl.matches(":popover-open")) {
        cursorEl.hidePopover();
      }
    } catch {
      // 忽略已关闭状态。
    }
  }

  function syncBodyClass() {
    const active = shouldBeActive() && visible;
    document.documentElement.classList.toggle("has-custom-cursor", active);
    cursorEl.classList.toggle("is-visible", active);
    if (active) {
      promoteLayer();
    } else {
      hidePopoverSafe();
    }
  }

  function updateHoverState(target) {
    if (!(target instanceof Element)) {
      cursorEl.dataset.state = "default";
      return;
    }
    if (target.closest(TEXT_INPUT_SELECTOR)) {
      cursorEl.dataset.state = "text";
      return;
    }
    const interactive = target.closest(INTERACTIVE_SELECTOR);
    if (interactive && !interactive.matches(":disabled") && !interactive.closest("[aria-disabled='true']")) {
      cursorEl.dataset.state = "hover";
      return;
    }
    cursorEl.dataset.state = "default";
  }

  function tick() {
    const dx = targetX - currentX;
    const dy = targetY - currentY;
    if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
      currentX = targetX;
      currentY = targetY;
      cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      rafId = 0;
      return;
    }
    currentX += dx * 0.24;
    currentY += dy * 0.24;
    cursorEl.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
    rafId = window.requestAnimationFrame(tick);
  }

  function scheduleTick() {
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function deactivate() {
    visible = false;
    cursorEl.dataset.pressed = "false";
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    syncBodyClass();
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") {
        touchSuppressed = true;
        deactivate();
        return;
      }
      if (touchSuppressed) touchSuppressed = false;
      if (!shouldBeActive()) {
        if (visible) deactivate();
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        visible = true;
        syncBodyClass();
      }
      updateHoverState(event.target);
      scheduleTick();
    },
    { passive: true },
  );

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "mouse") {
        touchSuppressed = true;
        deactivate();
        return;
      }
      if (!shouldBeActive() || !visible) return;
      cursorEl.dataset.pressed = "true";
    },
    { passive: true },
  );

  const releasePress = () => {
    cursorEl.dataset.pressed = "false";
  };
  document.addEventListener("pointerup", releasePress, { passive: true });
  document.addEventListener("pointercancel", releasePress, { passive: true });

  document.documentElement.addEventListener("mouseleave", deactivate);
  window.addEventListener("blur", deactivate);

  const handleCapabilityChange = () => {
    if (!shouldBeActive()) deactivate();
    else syncBodyClass();
  };
  finePointer.addEventListener("change", handleCapabilityChange);
  reducedMotion.addEventListener("change", handleCapabilityChange);

  return {
    isEnabled() {
      return userEnabled;
    },
    isSupported() {
      return finePointer.matches;
    },
    setEnabled(enabled) {
      userEnabled = Boolean(enabled);
      writeCursorPreference(userEnabled);
      if (!userEnabled) {
        deactivate();
      } else {
        if (targetX >= 0 && targetY >= 0 && allowPointerEffects() && !touchSuppressed) {
          currentX = targetX;
          currentY = targetY;
          cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
          visible = true;
        }
        syncBodyClass();
      }
    },
    onDialogOpen() {
      if (!supportsPopover) {
        syncBodyClass();
        return;
      }
      promoteLayer();
    },
    onDialogClose() {
      if (!supportsPopover) {
        syncBodyClass();
        return;
      }
      promoteLayer();
    },
  };
}

/* ---------- 05. 光标聚光灯（Cursor Spotlight） ---------- */

function initCursorSpotlight() {
  const containers = [
    { el: document.querySelector("#shortcutGrid"), cardSelector: ".shortcut-card" },
    { el: document.querySelector(".weather-stage"), cardSelector: ".glass-card" },
  ].filter((item) => item.el);

  const RADIUS_BUFFER = 280;

  containers.forEach(({ el, cardSelector }) => {
    const litCards = new Set();
    let pointerX = 0;
    let pointerY = 0;
    let rafId = 0;
    let inside = false;

    function clearLit() {
      litCards.forEach((card) => {
        card.removeAttribute("data-spot");
      });
      litCards.clear();
      el.removeAttribute("data-spot-active");
    }

    function updateFrame() {
      rafId = 0;
      if (!inside || !allowPointerEffects()) {
        clearLit();
        return;
      }

      const gridRect = el.getBoundingClientRect();
      el.style.setProperty("--grid-spot-x", `${(pointerX - gridRect.left).toFixed(1)}px`);
      el.style.setProperty("--grid-spot-y", `${(pointerY - gridRect.top).toFixed(1)}px`);
      el.setAttribute("data-spot-active", "true");

      const cards = el.querySelectorAll(cardSelector);
      const nextLit = new Set();

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const nearestX = Math.max(rect.left, Math.min(pointerX, rect.right));
        const nearestY = Math.max(rect.top, Math.min(pointerY, rect.bottom));
        const dist = Math.hypot(pointerX - nearestX, pointerY - nearestY);

        if (dist <= RADIUS_BUFFER) {
          card.style.setProperty("--spot-x", `${(pointerX - rect.left).toFixed(1)}px`);
          card.style.setProperty("--spot-y", `${(pointerY - rect.top).toFixed(1)}px`);
          card.setAttribute("data-spot", "on");
          nextLit.add(card);
        } else if (litCards.has(card)) {
          card.removeAttribute("data-spot");
        }
      });

      litCards.forEach((card) => {
        if (!nextLit.has(card)) card.removeAttribute("data-spot");
      });
      litCards.clear();
      nextLit.forEach((card) => litCards.add(card));
    }

    el.addEventListener(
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

    el.addEventListener(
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

    const resetOnChange = () => {
      if (!allowPointerEffects()) clearLit();
    };
    finePointer.addEventListener("change", resetOnChange);
    reducedMotion.addEventListener("change", resetOnChange);
  });
}

/* ---------- 06. 倾斜卡片（3D Tilt Card） ---------- */

function initTiltCards() {
  const zones = [
    { el: document.querySelector("#shortcutGrid"), selector: ".shortcut-card", maxDeg: 5.5 },
    { el: document.querySelector(".weather-stage"), selector: ".glass-card", maxDeg: 3.2 },
  ].filter((item) => item.el);

  zones.forEach(({ el, selector, maxDeg }) => {
    let activeCard = null;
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
        return;
      }

      const card = event.target instanceof Element ? event.target.closest(selector) : null;
      if (!card || !el.contains(card) || card.classList.contains("is-dragging")) {
        resetCard(activeCard);
        activeCard = null;
        return;
      }

      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
      }
      activeCard = card;

      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));

      const tiltX = (-ny * maxDeg).toFixed(2);
      const tiltY = (nx * maxDeg).toFixed(2);

      card.classList.add("is-tilting");
      card.style.setProperty("--tilt-x", `${tiltX}deg`);
      card.style.setProperty("--tilt-y", `${tiltY}deg`);
    }

    el.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse" || !allowPointerEffects()) return;
        pendingEvent = event;
        if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
      },
      { passive: true },
    );

    el.addEventListener(
      "pointerleave",
      () => {
        pendingEvent = null;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        resetCard(activeCard);
        activeCard = null;
      },
      { passive: true },
    );

    el.addEventListener(
      "dragstart",
      () => {
        resetCard(activeCard);
        activeCard = null;
      },
      { passive: true },
    );

    const resetOnChange = () => {
      if (!allowPointerEffects()) {
        resetCard(activeCard);
        activeCard = null;
      }
    };
    finePointer.addEventListener("change", resetOnChange);
    reducedMotion.addEventListener("change", resetOnChange);
  });
}

/* ---------- 03. 磁吸按钮（Magnetic Button） ---------- */

function initMagneticButtons() {
  const targets = [
    { selector: ".page-control", strength: 0.32, maxOffset: 7 },
    { selector: ".back-to-top", strength: 0.32, maxOffset: 7 },
    { selector: ".search-button", strength: 0.2, maxOffset: 6 },
    { selector: "#addShortcutButton", strength: 0.22, maxOffset: 5 },
    { selector: "#aiOrganizeButton", strength: 0.22, maxOffset: 5 },
  ];

  targets.forEach(({ selector, strength, maxOffset }) => {
    document.querySelectorAll(selector).forEach((button) => {
      button.classList.add("is-magnetic");
      let rafId = 0;
      let nextX = 0;
      let nextY = 0;

      const applyOffset = () => {
        rafId = 0;
        button.style.setProperty("--mag-x", `${nextX.toFixed(2)}px`);
        button.style.setProperty("--mag-y", `${nextY.toFixed(2)}px`);
      };

      const reset = () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        button.classList.remove("is-magnetic-active");
        button.style.setProperty("--mag-x", "0px");
        button.style.setProperty("--mag-y", "0px");
      };

      button.addEventListener(
        "pointermove",
        (event) => {
          if (event.pointerType !== "mouse" || !allowPointerEffects() || button.disabled) return;
          const rect = button.getBoundingClientRect();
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

    // 动画完成后清理 reveal 状态，避免影响后续 150ms 悬停反馈与 3D 倾斜。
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
        // 如果单个元素本身比容器还高导致 15% 阈值难以满足，直接兜底渐显。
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

  // 页面主区域的底部玻璃卡默认走滚动渐显（同一组依次延迟 80ms）。
  const weatherCards = document.querySelectorAll(".weather-stage > .glass-card");
  if (weatherCards.length) {
    observeGroup(weatherCards);
  }

  return {
    observeGroup,
    revealAllPending,
  };
}

/* ---------- 08. 导航吸顶（Sticky Navbar） ---------- */

function createStickyToolbar() {
  const toolbar = document.querySelector("#toolbar");
  const sentinel = document.querySelector("#toolbarSentinel");
  const stickySearchButton = document.querySelector("#stickySearchButton");
  const searchInput = document.querySelector("#searchInput");
  const shortcutGrid = document.querySelector("#shortcutGrid");

  if (!toolbar || !sentinel) {
    return {
      isStuck: () => false,
      scrollToShortcutsIfStuck: () => undefined,
    };
  }

  let stuck = false;

  const setStuck = (next) => {
    if (stuck === next) return;
    stuck = next;
    toolbar.classList.toggle("is-stuck", stuck);
    if (stickySearchButton) {
      stickySearchButton.tabIndex = stuck ? 0 : -1;
      stickySearchButton.setAttribute("aria-hidden", String(!stuck));
    }
  };

  if (typeof IntersectionObserver === "function") {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const shouldStick = !entry.isIntersecting && entry.boundingClientRect.top < 20;
        setStuck(shouldStick);
      },
      {
        threshold: 0,
        rootMargin: "-14px 0px 0px 0px",
      },
    );
    observer.observe(sentinel);
  } else {
    window.addEventListener(
      "scroll",
      () => setStuck(sentinel.getBoundingClientRect().top < 14),
      { passive: true },
    );
  }

  stickySearchButton?.addEventListener("click", () => {
    smoothScrollTo(0);
    window.setTimeout(
      () => {
        searchInput?.focus({ preventScroll: true });
      },
      reducedMotion.matches ? 0 : 280,
    );
  });

  return {
    isStuck: () => stuck,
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

  // 天气详情里的 24 小时横向滚动条支持鼠标滚轮平滑横向滑动。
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
  const customCursor = createCustomCursor();
  initCursorSpotlight();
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
    isCustomCursorEnabled: customCursor.isEnabled,
    isCustomCursorSupported: customCursor.isSupported,
    setCustomCursorEnabled: customCursor.setEnabled,
    onDialogOpen(dialog) {
      customCursor.onDialogOpen();
      if (!dialog) return;
      const items = dialog.querySelectorAll(".history-detail-event, .forecast-day");
      if (items.length) {
        scrollReveal.observeGroup(items, { root: dialog, maxBatchStagger: 6 });
      }
    },
    onDialogClose() {
      customCursor.onDialogClose();
    },
  };
}
