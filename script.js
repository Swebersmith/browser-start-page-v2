import { initDashboard } from "./dashboard.js";
import { initAiOrganizer } from "./ai-ui.js";
import { initMotion } from "./motion.js";

const STORAGE_KEY = "browser-launchpad-shortcuts-v1";
const ENGINE_KEY = "browser-launchpad-engine-v1";
const LEGACY_WIDGETS_KEY = "browser-launchpad-widgets-v1";
const SYNC_KEY = "browser-launchpad-sync-key-v1";
const SEARCH_HISTORY_KEY = "browser-launchpad-search-history-v1";
const DARK_MODE_KEY = "browser-launchpad-dark-mode-v1";
const SITE_NAME_KEY = "browser-launchpad-site-name-v1";
const CUSTOM_ENGINE_KEY = "browser-launchpad-custom-engines-v1";
const PREF_KEY = "browser-launchpad-prefs-v1";
const DEFAULT_SITE_NAME = "快捷首页";
const MAX_SITE_NAME = 30;
const MAX_SEARCH_HISTORY = 8;
const ALL_CATEGORY = "全部";
const FREQUENT_CATEGORY = "__frequent__";
const DEFAULT_CATEGORY = "常用";
const MAX_FREQUENT_SHORTCUTS = 12;

function isVirtualCategory(category) {
  return category === ALL_CATEGORY || category === FREQUENT_CATEGORY;
}

function resolveDefaultCategory(value) {
  return value ? value : FREQUENT_CATEGORY;
}

const builtinEngines = [
  { id: "google", name: "Google", mark: "G", url: "https://www.google.com/search?q=" },
  { id: "bing", name: "Bing", mark: "B", url: "https://www.bing.com/search?q=" },
  { id: "baidu", name: "百度", mark: "百", url: "https://www.baidu.com/s?wd=" },
  { id: "duckduckgo", name: "DuckDuckGo", mark: "D", url: "https://duckduckgo.com/?q=" },
  { id: "github", name: "GitHub", mark: "GH", url: "https://github.com/search?q=" },
];
function getEngines() { return [...builtinEngines, ...customEngines]; }

function createId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const defaultShortcuts = [
  { id: createId(), name: "Google", url: "https://www.google.com", category: "常用", color: "#2775d1" },
  { id: createId(), name: "YouTube", url: "https://www.youtube.com", category: "常用", color: "#e8442e" },
  { id: createId(), name: "GitHub", url: "https://github.com", category: "开发", color: "#24292f" },
  { id: createId(), name: "Vercel", url: "https://vercel.com", category: "开发", color: "#111111" },
  { id: createId(), name: "ChatGPT", url: "https://chat.openai.com", category: "AI", color: "#2e9f6f" },
  { id: createId(), name: "Cloudflare", url: "https://dash.cloudflare.com", category: "服务器", color: "#f38020" },
  { id: createId(), name: "宝塔面板", url: "https://www.bt.cn", category: "服务器", color: "#20a53a" },
  { id: createId(), name: "阿里云", url: "https://www.aliyun.com", category: "服务器", color: "#ff6a00" },
];

const elements = {
  dateText: document.querySelector("#dateText"),
  stageTimeText: document.querySelector("#stageTimeText"),
  searchZone: document.querySelector(".search-zone"),
  searchForm: document.querySelector("#searchForm"),
  searchInputWrap: document.querySelector(".search-input-wrap"),
  searchInput: document.querySelector("#searchInput"),
  searchClearButton: document.querySelector("#searchClearButton"),
  stickySearchButton: document.querySelector("#stickySearchButton"),
  mobileSearchOverlay: document.querySelector("#mobileSearchOverlay"),
  mobileSearchBack: document.querySelector("#mobileSearchBack"),
  mobileSearchBody: document.querySelector("#mobileSearchBody"),
  mobileSearchForm: document.querySelector("#mobileSearchForm"),
  mobileSearchInput: document.querySelector("#mobileSearchInput"),
  mobileSearchClear: document.querySelector("#mobileSearchClear"),
  mobileEngineStrip: document.querySelector("#mobileEngineStrip"),
  mobileSearchSubmit: document.querySelector("#mobileSearchSubmit"),
  engineSelectWrap: document.querySelector(".engine-select"),
  engineSelect: document.querySelector("#engineSelect"),
  engineSelectButton: document.querySelector("#engineSelectButton"),
  engineSelectedMark: document.querySelector("#engineSelectedMark"),
  engineSelectedName: document.querySelector("#engineSelectedName"),
  engineMenu: document.querySelector("#engineMenu"),
  toolbar: document.querySelector("#toolbar"),
  categoryTabs: document.querySelector("#categoryTabs"),
  shortcutGrid: document.querySelector("#shortcutGrid"),
  template: document.querySelector("#shortcutTemplate"),
  dialog: document.querySelector("#shortcutDialog"),
  dialogTitle: document.querySelector("#dialogTitle"),
  shortcutForm: document.querySelector("#shortcutForm"),
  nameInput: document.querySelector("#shortcutName"),
  urlInput: document.querySelector("#shortcutUrl"),
  metadataButton: document.querySelector("#metadataButton"),
  shortcutMetaStatus: document.querySelector("#shortcutMetaStatus"),
  categoryInput: document.querySelector("#shortcutCategory"),
  categoryChips: document.querySelector("#shortcutCategoryChips"),
  colorInput: document.querySelector("#shortcutColor"),
  addButton: document.querySelector("#addShortcutButton"),
  closeDialogButton: document.querySelector("#closeDialogButton"),
  cancelDialogButton: document.querySelector("#cancelDialogButton"),
  deleteButton: document.querySelector("#deleteShortcutButton"),
  actionToast: document.querySelector("#actionToast"),
  actionToastMessage: document.querySelector("#actionToastMessage"),
  actionToastSecondary: document.querySelector("#actionToastSecondary"),
  actionToastUndo: document.querySelector("#actionToastUndo"),
  autoColorButton: document.querySelector("#autoColorButton"),
  exportButton: document.querySelector("#exportButton"),
  importInput: document.querySelector("#importInput"),
  syncKeyInput: document.querySelector("#syncKeyInput"),
  syncCreatePassword: document.querySelector("#syncCreatePassword"),
  syncKeyVisibleToggle: document.querySelector("#syncKeyVisibleToggle"),
  syncEnableButton: document.querySelector("#syncEnableButton"),
  syncPullButton: document.querySelector("#syncPullButton"),
  syncStatus: document.querySelector("#syncStatus"),
  preferencesSyncState: document.querySelector("#preferencesSyncState"),
  darkToggleButton: document.querySelector("#darkToggleButton"),
  settingsButton: document.querySelector("#settingsButton"),
  settingsDialog: document.querySelector("#settingsDialog"),
  closeSettingsDialogButton: document.querySelector("#closeSettingsDialogButton"),
  searchTargetSelect: document.querySelector("#searchTargetSelect"),
  siteNameButton: document.querySelector("#siteNameButton"),
  siteNameText: document.querySelector("#siteNameText"),
  siteNameDialog: document.querySelector("#siteNameDialog"),
  siteNameForm: document.querySelector("#siteNameForm"),
  siteNameInput: document.querySelector("#siteNameInput"),
  closeSiteNameDialogButton: document.querySelector("#closeSiteNameDialogButton"),
  cancelSiteNameDialogButton: document.querySelector("#cancelSiteNameDialogButton"),
  resetSiteNameButton: document.querySelector("#resetSiteNameButton"),
  categoryRenameDialog: document.querySelector("#categoryRenameDialog"),
  categoryRenameForm: document.querySelector("#categoryRenameForm"),
  categoryRenameInput: document.querySelector("#categoryRenameInput"),
  categoryRenameHint: document.querySelector("#categoryRenameHint"),
  saveCategoryRenameButton: document.querySelector("#saveCategoryRenameButton"),
  closeCategoryRenameDialogButton: document.querySelector("#closeCategoryRenameDialogButton"),
  cancelCategoryRenameDialogButton: document.querySelector("#cancelCategoryRenameDialogButton"),
  searchHistory: document.querySelector("#searchHistory"),
  defaultCategorySelect: document.querySelector("#defaultCategorySelect"),
  manageEnginesButton: document.querySelector("#manageEnginesButton"),
  engineDialog: document.querySelector("#engineDialog"),
  engineForm: document.querySelector("#engineForm"),
  engineRows: document.querySelector("#engineRows"),
  addEngineRowButton: document.querySelector("#addEngineRowButton"),
  saveEngineButton: document.querySelector("#saveEngineButton"),
  closeEngineDialogButton: document.querySelector("#closeEngineDialogButton"),
  cancelEngineDialogButton: document.querySelector("#cancelEngineDialogButton"),
  shortcutMenuBackdrop: document.querySelector("#shortcutMenuBackdrop"),
  shortcutContextMenu: document.querySelector("#shortcutContextMenu"),
  shortcutMenuName: document.querySelector("#shortcutMenuName"),
  shortcutMenuCategory: document.querySelector("#shortcutMenuCategory"),
  shortcutMenuUrl: document.querySelector("#shortcutMenuUrl"),
  shortcutMenuCopyButton: document.querySelector("#shortcutMenuCopyButton"),
  shortcutMenuPinButton: document.querySelector("#shortcutMenuPinButton"),
  shortcutMenuPinLabel: document.querySelector("#shortcutMenuPinLabel"),
  shortcutMenuEditButton: document.querySelector("#shortcutMenuEditButton"),
  shortcutMenuOpenButton: document.querySelector("#shortcutMenuOpenButton"),
  shortcutMenuDeleteButton: document.querySelector("#shortcutMenuDeleteButton"),
  shortcutMenuCancelButton: document.querySelector("#shortcutMenuCancelButton"),
};

let motion = null;

let shortcuts = loadShortcuts();
let legacyWidgets = loadLegacyWidgets();
let customEngines = loadCustomEngines();
let prefs = loadPrefs();
let searchHistory = loadSearchHistory();
let searchPanelOpen = false;
let searchActiveIndex = -1;
let searchHistoryHideTimer = null;
let suppressSearchBlurUntil = 0;
let lastSearchPanelPointerType = "mouse";
let lastTouchHistoryRemoveAt = 0;
let mobileSearchOpen = false;
let mobileHistoryExpanded = false;
let mobileHistoryEditMode = false;
let mobileShortcutTab = "recent";
let mobileKeyboardOpen = false;
let mobileBaselineViewportHeight = Math.max(window.innerHeight, window.visualViewport?.height || 0);
let mobileBaselineViewportWidth = window.innerWidth;
let lastTouchEngineSwitchAt = 0;
let selectedCategory = resolveDefaultCategory(prefs.defaultCategory);
let editingCategoryName = "";
let editingId = null;
let syncEnabled = false;
let syncRequestPending = false;
let isApplyingRemoteData = false;
let syncSaveTimer = null;
let draggedShortcutId = null;
let draggedCategoryName = null;
let toastTimer = null;
let toastUndoHandler = null;
let toastSecondaryHandler = null;
let metadataLookupTimer = null;
let metadataLookupController = null;
let currentShortcutIconUrl = "";
let contextShortcutId = null;
let contextCardNode = null;
let contextCopyTimer = null;
let suppressNextShortcutClickUntil = 0;
let lastLongPressAt = 0;
let activeLongPressPointerId = null;
let awaitingLongPressRelease = false;
let suppressNextTouchEnd = false;
let backdropPointerDown = false;
let longPressTimer = null;
let longPressVisualTimer = null;
let longPressState = null;
let categoryLongPressTimer = null;
let categoryLongPressVisualTimer = null;
let categoryLongPressState = null;

/* 连续场景：只在交互时测量布局，动画只改变 transform / opacity。 */
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const compactMotion = window.matchMedia("(pointer: coarse), (max-width: 860px)");
const touchPrimary = window.matchMedia("(hover: none), (pointer: coarse)");

function shouldUseCustomTouchLink() {
  return touchPrimary.matches || compactMotion.matches;
}

function syncShortcutLinkMode(link, url) {
  if (!link) return;
  link.dataset.href = url;
  if (shouldUseCustomTouchLink()) {
    // 移动端不挂载原生 href，彻底阻断 iOS Safari / 安卓浏览器系统级长按链接弹窗
    link.removeAttribute("href");
    link.setAttribute("role", "link");
    link.tabIndex = 0;
  } else {
    link.href = url;
    link.removeAttribute("role");
    link.removeAttribute("tabindex");
  }
}

function recordShortcutVisit(shortcut) {
  if (!shortcut) return;
  shortcut.visits = (shortcut.visits || 0) + 1;
  shortcut.lastVisited = new Date().toISOString();
  saveShortcuts();
  flushCloudData();
  if (selectedCategory === FREQUENT_CATEGORY) {
    window.setTimeout(() => {
      if (selectedCategory === FREQUENT_CATEGORY) {
        renderShortcuts({ animate: true });
      }
    }, 180);
  }
}

function openShortcutUrl(shortcut) {
  if (!shortcut?.url) return;
  recordShortcutVisit(shortcut);
  window.open(shortcut.url, "_blank", "noopener,noreferrer");
}
const sceneAnimations = new Set();
const dialogScenes = new WeakMap();
const sceneEase = "cubic-bezier(0.22, 1, 0.36, 1)";

function canAnimateScene() {
  return !reducedMotion.matches && !document.hidden && typeof Element.prototype.animate === "function";
}

function playSceneMotion(node, frames, options) {
  const animation = node.animate(frames, { easing: sceneEase, ...options });
  sceneAnimations.add(animation);
  const release = () => sceneAnimations.delete(animation);
  animation.finished.then(release, release);
  return animation;
}

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) sceneAnimations.forEach((animation) => animation.cancel());
});

function readShortcutScene() {
  const positions = new Map();
  const nodes = document.querySelectorAll(".shortcut-card, .weather-stage");
  nodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      positions.set(node.dataset.shortcutId || node, rect);
    }
  });
  return positions;
}

function animateShortcutScene(previous) {
  const compact = compactMotion.matches;
  const limit = compact ? 12 : 24;
  let count = 0;
  const moves = [];
  // 先批量读取，再批量启动动画，避免读写交替触发重复布局。
  document.querySelectorAll(".shortcut-card, .weather-stage").forEach((node) => {
    const next = node.getBoundingClientRect();
    if (next.bottom <= 0 || next.top >= window.innerHeight || count >= limit) return;
    const before = previous.get(node.dataset.shortcutId || node);
    const dx = before ? before.left - next.left : 0;
    const dy = before ? before.top - next.top : compact ? 8 : 16;
    if (before && Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    moves.push({ node, dx, dy, entering: !before });
    count += 1;
  });
  moves.forEach(({ node, dx, dy, entering }, index) => {
    playSceneMotion(node, [
      { transform: `translate(${dx}px, ${dy}px) scale(${Math.abs(dx) > Math.abs(dy) ? "1.025, 0.98" : "0.98, 1.025"})`, opacity: entering ? 0 : 1 },
      { transform: "translate(0, -1px) scale(1.012, 0.99)", opacity: 1, offset: 0.72 },
      { transform: "translate(0, 0) scale(1, 1)", opacity: 1 },
    ], { duration: compact ? 340 : 480, delay: entering ? Math.min(index * 12, 60) : 0, fill: "backwards" });
  });
}

function surfaceOrigin(source, rect) {
  const origin = source?.isConnected ? source.getBoundingClientRect() : null;
  if (!origin?.width || !origin?.height) return "translate(0, 16px) scale(0.94, 0.98)";
  const dx = origin.left + origin.width / 2 - rect.left - rect.width / 2;
  const dy = origin.top + origin.height / 2 - rect.top - rect.height / 2;
  const sx = Math.min(1.2, Math.max(0.035, origin.width / rect.width));
  const sy = Math.min(1.2, Math.max(0.035, origin.height / rect.height));
  return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
}

function openSurface(dialog, source = document.activeElement) {
  if (!dialog || dialog.open) return;
  const opener = document.activeElement;
  dialog.classList.remove("is-closing");
  dialog.showModal();
  motion?.onDialogOpen(dialog);
  const rect = dialog.getBoundingClientRect();
  const state = { opener, source, transform: surfaceOrigin(source, rect), animation: null, contentAnimation: null, closing: false };
  dialogScenes.set(dialog, state);
  if (canAnimateScene()) {
    source?.classList.add("is-origin-active");
    state.animation = playSceneMotion(dialog, [
      { opacity: 0.25, transform: state.transform, offset: 0, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      { opacity: 1, transform: "translate(0, -3px) scale(1.028, 0.978)", offset: 0.62, easing: "ease-in-out" },
      { opacity: 1, transform: "translate(0, 1px) scale(0.994, 1.009)", offset: 0.82, easing: "ease-out" },
      { opacity: 1, transform: "translate(0, 0) scale(1, 1)" },
    ], { duration: compactMotion.matches ? 400 : 500, easing: "linear" });
    const card = dialog.querySelector(".dialog-card");
    if (card) state.contentAnimation = playSceneMotion(card, [
      { opacity: 0, offset: 0 }, { opacity: 0, offset: 0.13 }, { opacity: 1, offset: 0.65 }, { opacity: 1 },
    ], { duration: compactMotion.matches ? 320 : 430, easing: "linear" });
  }
}

function closeSurface(dialog) {
  if (!dialog?.open) return;
  const state = dialogScenes.get(dialog);
  if (state?.closing) return;
  dialog.dispatchEvent(new Event("surfaceclosing"));
  // 读取当前画面后再取消入场，快速开关时也从当前状态连续返回。
  const current = getComputedStyle(dialog);
  const start = { opacity: current.opacity, transform: current.transform };
  state?.animation?.cancel();
  state?.contentAnimation?.cancel();
  if (!state || !canAnimateScene()) {
    dialog.close();
    return;
  }
  state.closing = true;
  dialog.classList.add("is-closing");
  const destination = surfaceOrigin(state.source, dialog.getBoundingClientRect());
  state.animation = playSceneMotion(dialog, [start,
    { opacity: 1, transform: "translate(0, 3px) scale(0.975, 1.025)", offset: 0.18, easing: "cubic-bezier(0.6, 0, 0.8, 0.2)" },
    { opacity: 0, transform: destination },
  ], {
    duration: compactMotion.matches ? 260 : 330, easing: "linear",
    fill: "forwards",
  });
  const finish = () => {
    dialog.close();
    state.animation.cancel();
    dialog.classList.remove("is-closing");
  };
  state.animation.finished.then(finish, finish);
}

document.querySelectorAll("dialog").forEach((dialog) => {
  let startedOnBackdrop = false;
  const isBackdropPoint = (event) => {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  };
  // 按下、松开都在弹窗外才关闭，避免从输入框拖选文字到外部时误退出。
  dialog.addEventListener("pointerdown", (event) => {
    startedOnBackdrop = event.isPrimary && event.button === 0 && isBackdropPoint(event);
  });
  dialog.addEventListener("pointercancel", () => {
    startedOnBackdrop = false;
  });
  dialog.addEventListener("click", (event) => {
    const dismiss = startedOnBackdrop && isBackdropPoint(event);
    startedOnBackdrop = false;
    if (dismiss) closeSurface(dialog);
  });
  dialog.addEventListener("submit", (event) => {
    if (!dialogScenes.get(dialog)?.closing) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeSurface(dialog);
  });
  dialog.addEventListener("close", () => {
    const state = dialogScenes.get(dialog);
    state?.animation?.cancel();
    state?.contentAnimation?.cancel();
    state?.source?.classList.remove("is-origin-active");
    dialog.classList.remove("is-closing");
    if (state?.opener?.isConnected) state.opener.focus({ preventScroll: true });
    dialogScenes.delete(dialog);
  });
});

// A short press deforms around the touch point and releases with a damped spring.
const pressMotions = new WeakMap();
let pressedControl = null;
document.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || !canAnimateScene()) return;
  const target = event.target.closest("button:not(:disabled)");
  if (!target || target.closest(".is-closing")) return;
  pressedControl = target;
  pressMotions.get(target)?.cancel();
  pressMotions.set(target, playSceneMotion(target, [{ transform: "scale(1, 1)" }, { transform: "scale(0.955, 1.025)" }], { duration: 100, fill: "forwards" }));
}, { passive: true });
function releasePress() {
  const target = pressedControl; pressedControl = null;
  if (!target) return;
  const transform = getComputedStyle(target).transform;
  pressMotions.get(target)?.cancel();
  if (!canAnimateScene()) return;
  pressMotions.set(target, playSceneMotion(target, [{ transform }, { transform: "scale(1.025, 0.985)", offset: 0.55 }, { transform: "scale(1, 1)" }], { duration: 280 }));
}
document.addEventListener("pointerup", releasePress, { passive: true });
document.addEventListener("pointercancel", releasePress, { passive: true });
window.addEventListener("blur", releasePress);

elements.dialog.addEventListener("close", () => {
  metadataLookupController?.abort();
  window.clearTimeout(metadataLookupTimer);
  editingId = null;
  currentShortcutIconUrl = "";
  setShortcutMetaStatus("");
  elements.shortcutForm.reset();
});
elements.settingsDialog.addEventListener("close", () => {
  elements.settingsButton.setAttribute("aria-expanded", "false");
  elements.syncCreatePassword.value = "";
});

function normalizeShortcut(item, index = 0) {
  return {
    id: item.id || createId(),
    name: String(item.name || "").slice(0, 24),
    url: normalizeUrl(String(item.url || "")),
    category: String(item.category || DEFAULT_CATEGORY).slice(0, 16),
    color: /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : getColorFromUrl(String(item.url || "")),
    pinned: Boolean(item.pinned),
    icon: typeof item.icon === "string" ? item.icon : "",
    order: Number.isFinite(Number(item.order)) ? Number(item.order) : index,
    visits: Math.max(0, Number(item.visits) || 0),
    lastVisited: typeof item.lastVisited === "string" ? item.lastVisited.slice(0, 32) : "",
  };
}

function loadShortcuts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultShortcuts;

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length
      ? parsed.map((item, index) => normalizeShortcut(item, index)).filter((item) => item.url)
      : defaultShortcuts;
  } catch {
    return defaultShortcuts;
  }
}

function saveShortcuts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shortcuts));
  document.dispatchEvent(new Event("shortcutschange"));
  scheduleCloudSave();
}

/* 仅透传旧版同步字段，已移除小组件界面和编辑功能，避免覆盖已有数据。 */
function loadLegacyWidgets() {
  try {
    const value = JSON.parse(localStorage.getItem(LEGACY_WIDGETS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/* ---------- 自定义搜索引擎 / 偏好 / AI 配置 ---------- */

function normalizeEngine(item, index = 0) {
  const name = String(item?.name || "").trim().slice(0, 20);
  return {
    id: String(item?.id || `custom-${index}-${createId()}`).slice(0, 40),
    name,
    mark: String(item?.mark || "").trim().slice(0, 4) || name.slice(0, 2) || "?",
    url: String(item?.url || "").trim().slice(0, 300),
  };
}

function loadCustomEngines() {
  const raw = localStorage.getItem(CUSTOM_ENGINE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map(normalizeEngine).filter((item) => item.name && item.url).slice(0, 20)
      : [];
  } catch {
    return [];
  }
}

function saveCustomEngines() {
  localStorage.setItem(CUSTOM_ENGINE_KEY, JSON.stringify(customEngines));
  scheduleCloudSave();
}

function loadPrefs() {
  const base = { defaultCategory: "", searchTarget: "_self" };
  const raw = localStorage.getItem(PREF_KEY);
  if (!raw) return base;

  try {
    const parsed = JSON.parse(raw);
    return {
      defaultCategory: typeof parsed?.defaultCategory === "string" ? parsed.defaultCategory.slice(0, 16) : "",
      searchTarget: parsed?.searchTarget === "_blank" ? "_blank" : "_self",
    };
  } catch {
    return base;
  }
}

/* 搜索结果的打开方式：_self = 当前页面，_blank = 新标签页 */
function getSearchTarget() {
  return prefs.searchTarget === "_blank" ? "_blank" : "_self";
}

function setSearchTarget(target) {
  prefs = { ...prefs, searchTarget: target === "_blank" ? "_blank" : "_self" };
  savePrefs();
  renderSearchTarget();
}

function savePrefs() {
  localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  scheduleCloudSave();
}

function loadSearchHistory() {
  const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string" && item.trim()).slice(0, MAX_SEARCH_HISTORY)
      : [];
  } catch {
    return [];
  }
}

function saveSearchHistory({ sync = true } = {}) {
  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(searchHistory));
  renderSearchHistory();
  if (mobileSearchOpen) renderMobileSearchBody();
  if (sync) scheduleCloudSave();
}

function addSearchHistory(query) {
  const value = query.trim();
  if (!value) return;
  searchHistory = [value, ...searchHistory.filter((item) => item !== value)].slice(0, MAX_SEARCH_HISTORY);
  saveSearchHistory();
}

function removeSearchHistory(query) {
  searchHistory = searchHistory.filter((item) => item !== query);
  saveSearchHistory();
}

function isSubsequenceMatch(needle, haystack) {
  if (needle.length < 2 || needle.length > haystack.length) return false;
  let pos = 0;
  for (let i = 0; i < haystack.length && pos < needle.length; i += 1) {
    if (haystack[i] === needle[pos]) pos += 1;
  }
  return pos === needle.length;
}

function scoreShortcutMatch(shortcut, tokens) {
  const name = String(shortcut.name || "").toLowerCase();
  const url = String(shortcut.url || "").toLowerCase();
  const displayUrl = getDisplayUrl(shortcut.url || "").toLowerCase();
  const host = getHostname(shortcut.url || "").toLowerCase();
  const category = String(shortcut.category || DEFAULT_CATEGORY).toLowerCase();

  let total = 0;
  for (const token of tokens) {
    let best = 0;
    if (name === token) best = Math.max(best, 120);
    else if (name.startsWith(token)) best = Math.max(best, 92);
    else if (name.includes(token)) best = Math.max(best, 68);

    if (host.startsWith(token)) best = Math.max(best, 56);
    else if (displayUrl.includes(token)) best = Math.max(best, 44);
    else if (url.includes(token)) best = Math.max(best, 26);

    if (category === token) best = Math.max(best, 46);
    else if (category.includes(token)) best = Math.max(best, 34);

    if (!best && (isSubsequenceMatch(token, name) || isSubsequenceMatch(token, host))) {
      best = 18;
    }

    if (!best) return 0;
    total += best;
  }
  return total;
}

function getRecentShortcuts({ limit = 4 } = {}) {
  const recent = shortcuts
    .map((shortcut) => ({
      shortcut,
      visitedAt: shortcut.lastVisited ? Date.parse(shortcut.lastVisited) : NaN,
      visits: Number(shortcut.visits) || 0,
    }))
    .filter((entry) => Number.isFinite(entry.visitedAt) || entry.visits > 0);

  recent.sort((a, b) => {
    const timeA = Number.isFinite(a.visitedAt) ? a.visitedAt : 0;
    const timeB = Number.isFinite(b.visitedAt) ? b.visitedAt : 0;
    if (timeB !== timeA) return timeB - timeA;
    if (b.visits !== a.visits) return b.visits - a.visits;
    return (Number(a.shortcut.order) || 0) - (Number(b.shortcut.order) || 0);
  });

  return recent.slice(0, limit).map((entry) => entry.shortcut);
}

function getMatchingShortcuts(rawQuery, { limit = 6 } = {}) {
  const query = String(rawQuery || "").trim().toLowerCase();
  if (!query) return { items: [], total: 0 };

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const shortcut of shortcuts) {
    const score = scoreShortcutMatch(shortcut, tokens);
    if (score > 0) scored.push({ shortcut, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const timeA = a.shortcut.lastVisited ? Date.parse(a.shortcut.lastVisited) || 0 : 0;
    const timeB = b.shortcut.lastVisited ? Date.parse(b.shortcut.lastVisited) || 0 : 0;
    if (timeB !== timeA) return timeB - timeA;
    if (Boolean(a.shortcut.pinned) !== Boolean(b.shortcut.pinned)) return a.shortcut.pinned ? -1 : 1;
    const visitsDiff = (Number(b.shortcut.visits) || 0) - (Number(a.shortcut.visits) || 0);
    if (visitsDiff !== 0) return visitsDiff;
    return (Number(a.shortcut.order) || 0) - (Number(b.shortcut.order) || 0);
  });

  return {
    items: scored.slice(0, limit).map((entry) => entry.shortcut),
    total: scored.length,
  };
}

function appendHighlightedText(container, text, rawQuery) {
  const source = String(text || "");
  const tokens = [...new Set(String(rawQuery || "").trim().toLowerCase().split(/\s+/).filter(Boolean))];
  if (!tokens.length || !source) {
    container.textContent = source;
    return;
  }

  const lower = source.toLowerCase();
  const ranges = [];
  for (const token of tokens) {
    let start = lower.indexOf(token);
    while (start !== -1) {
      ranges.push([start, start + token.length]);
      start = lower.indexOf(token, start + token.length);
    }
  }

  if (!ranges.length) {
    container.textContent = source;
    return;
  }

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [ranges[0]];
  for (let i = 1; i < ranges.length; i += 1) {
    const prev = merged[merged.length - 1];
    if (ranges[i][0] <= prev[1]) {
      prev[1] = Math.max(prev[1], ranges[i][1]);
    } else {
      merged.push(ranges[i]);
    }
  }

  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      container.append(document.createTextNode(source.slice(cursor, start)));
    }
    const mark = document.createElement("mark");
    mark.className = "search-match-mark";
    mark.textContent = source.slice(start, end);
    container.append(mark);
    cursor = end;
  }
  if (cursor < source.length) {
    container.append(document.createTextNode(source.slice(cursor)));
  }
}

function syncSearchInputState() {
  const hasValue = Boolean(elements.searchInput?.value);
  elements.searchInputWrap?.classList.toggle("has-value", hasValue);
  if (elements.searchClearButton) {
    elements.searchClearButton.hidden = !hasValue;
  }
}

function updateSearchOptionHighlight() {
  const options = Array.from(elements.searchHistory.querySelectorAll("[data-search-option]"));
  options.forEach((node, index) => {
    const active = index === searchActiveIndex;
    node.classList.toggle("is-keyboard-active", active);
    if (active) node.scrollIntoView({ block: "nearest" });
  });
}

function updateSearchPanelMaxHeight() {
  const panel = elements.searchHistory;
  if (!panel || !searchPanelOpen) return;

  const vv = window.visualViewport;
  const viewportBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
  const wrapRect = elements.searchInputWrap.getBoundingClientRect();
  const panelTop = wrapRect.bottom + 10;
  const bottomSafePad = shouldUseCustomTouchLink() ? 14 : 20;
  const available = Math.floor(viewportBottom - panelTop - bottomSafePad);
  const clamped = Math.max(150, Math.min(440, available));

  panel.style.maxHeight = `${clamped}px`;
  panel.classList.toggle("is-scrollable", panel.scrollHeight > panel.clientHeight + 2);
}

function setSearchHistoryOpen(open) {
  const isOpen = Boolean(open);
  if (isOpen) cancelSearchHistoryHide();
  elements.searchHistory.classList.toggle("is-open", isOpen);
  elements.searchHistory.setAttribute("aria-hidden", String(!isOpen));
  if (isOpen) {
    elements.searchHistory.removeAttribute("inert");
  } else {
    elements.searchHistory.setAttribute("inert", "");
    elements.searchHistory.classList.remove("is-scrollable");
    searchActiveIndex = -1;
  }
}

function createSearchShortcutButton(shortcut, rawQuery, { onSelect } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.tabIndex = -1;
  button.className = "search-shortcut-item";
  button.dataset.searchOption = "shortcut";

  const icon = document.createElement("span");
  icon.className = "search-shortcut-icon";
  applyShortcutIcon(icon, shortcut);

  const copy = document.createElement("span");
  copy.className = "search-shortcut-copy";

  const titleRow = document.createElement("span");
  titleRow.className = "search-shortcut-title";
  const strong = document.createElement("strong");
  appendHighlightedText(strong, shortcut.name, rawQuery);
  titleRow.append(strong);
  if (shortcut.pinned) {
    const pin = document.createElement("span");
    pin.className = "search-shortcut-pin";
    pin.textContent = "\u2605";
    pin.setAttribute("aria-hidden", "true");
    titleRow.append(pin);
  }

  const hostText = document.createElement("small");
  appendHighlightedText(hostText, getDisplayUrl(shortcut.url), rawQuery);
  copy.append(titleRow, hostText);

  const cat = document.createElement("span");
  cat.className = "search-shortcut-cat";
  appendHighlightedText(cat, shortcut.category || DEFAULT_CATEGORY, rawQuery);

  button.append(icon, copy, cat);
  button.addEventListener("mousedown", (event) => {
    if (lastSearchPanelPointerType === "mouse") {
      event.preventDefault();
    }
  });
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    onSelect?.(shortcut);
  });
  return button;
}

/* ---------- 移动端全屏搜索视图（点击搜索框迅速切换） ---------- */

function syncMobileSearchTrigger() {
  if (!elements.searchInput) return;
  const mobileMode = shouldUseCustomTouchLink();
  elements.searchInput.readOnly = mobileMode;
  if (!mobileMode && mobileSearchOpen) {
    closeMobileSearch();
  }
}

function syncMobileSearchScrollBlur() {
  const overlay = elements.mobileSearchOverlay;
  const body = elements.mobileSearchBody;
  if (!overlay || !body || !mobileSearchOpen) return;
  const topProgress = Math.max(0, Math.min(1, body.scrollTop / 20));
  const remainingBottom = body.scrollHeight - body.clientHeight - body.scrollTop;
  const bottomProgress = remainingBottom > 2 ? Math.min(1, remainingBottom / 20) : 0;
  overlay.style.setProperty("--mobile-top-blur", topProgress.toFixed(3));
  overlay.style.setProperty("--mobile-bottom-blur", bottomProgress.toFixed(3));
}

function syncMobileSearchViewport() {
  const overlay = elements.mobileSearchOverlay;
  if (!overlay || !mobileSearchOpen) return;
  const vv = window.visualViewport;
  const currentH = vv ? vv.height : window.innerHeight;
  if (Math.abs(window.innerWidth - mobileBaselineViewportWidth) > 40) {
    mobileBaselineViewportWidth = window.innerWidth;
    mobileBaselineViewportHeight = Math.max(window.innerHeight, currentH);
  } else if (currentH > mobileBaselineViewportHeight) {
    mobileBaselineViewportHeight = currentH;
  }

  if (vv) {
    overlay.style.top = `${Math.max(0, Math.round(vv.offsetTop))}px`;
    overlay.style.height = `${Math.round(vv.height)}px`;
  } else {
    overlay.style.removeProperty("top");
    overlay.style.removeProperty("height");
  }

  const nextKeyboardOpen = mobileBaselineViewportHeight - currentH > 120;
  const wasKeyboardOpen = mobileKeyboardOpen;
  mobileKeyboardOpen = nextKeyboardOpen;
  overlay.classList.toggle("is-keyboard-open", nextKeyboardOpen);

  // 用户手动收起软键盘后同步解除输入框焦点，避免后续点选引擎/历史按钮时被安卓系统重新唤起键盘
  if (wasKeyboardOpen && !nextKeyboardOpen && document.activeElement === elements.mobileSearchInput) {
    elements.mobileSearchInput.blur();
  }
  syncMobileSearchScrollBlur();
}

function syncMobileEngineStripActive() {
  const strip = elements.mobileEngineStrip;
  if (!strip) return;
  const engines = getEngines();
  const activeId = elements.engineSelect.value || engines[0]?.id;
  strip.querySelectorAll(".mobile-engine-chip").forEach((chip) => {
    const isActive = chip.dataset.engine === activeId;
    chip.classList.toggle("is-active", isActive);
    chip.setAttribute("aria-selected", String(isActive));
  });
}

function renderMobileEngineStrip() {
  const strip = elements.mobileEngineStrip;
  if (!strip) return;
  strip.innerHTML = "";
  const engines = getEngines();
  const activeId = elements.engineSelect.value || engines[0]?.id;

  const activateEngine = (engineId) => {
    if (elements.engineSelect.value === engineId) return;
    setEngine(engineId);
    if (mobileSearchOpen && elements.mobileSearchInput.value.trim()) {
      renderMobileSearchBody();
    }
  };

  engines.forEach((engine) => {
    // 使用不可聚焦的 div[role="option"] 而非 button，防止触碰切换引擎时抢夺输入框焦点导致软键盘关闭或重弹
    const chip = document.createElement("div");
    chip.className = `mobile-engine-chip${engine.id === activeId ? " is-active" : ""}`;
    chip.dataset.engine = engine.id;
    chip.setAttribute("role", "option");
    chip.setAttribute("aria-selected", String(engine.id === activeId));

    const mark = document.createElement("span");
    mark.className = "mobile-engine-chip-mark";
    mark.textContent = engine.mark;
    const label = document.createElement("span");
    label.textContent = engine.name;
    chip.append(mark, label);

    let touchStart = null;
    chip.addEventListener(
      "touchstart",
      (event) => {
        event.stopPropagation();
        const t = event.changedTouches?.[0];
        touchStart = t ? { x: t.clientX, y: t.clientY } : null;
      },
      { passive: true },
    );
    chip.addEventListener(
      "touchend",
      (event) => {
        event.stopPropagation();
        const t = event.changedTouches?.[0];
        const moved = touchStart && t ? Math.hypot(t.clientX - touchStart.x, t.clientY - touchStart.y) : 0;
        touchStart = null;
        if (moved > 10) return;
        if (event.cancelable) event.preventDefault();
        lastTouchEngineSwitchAt = Date.now();
        activateEngine(engine.id);
      },
      { passive: false },
    );
    chip.addEventListener("touchcancel", () => {
      touchStart = null;
    });
    chip.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    chip.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (Date.now() - lastTouchEngineSwitchAt < 700) return;
      activateEngine(engine.id);
    });
    strip.append(chip);
  });
}

function createMobileHistoryChip(query, rawQuery) {
  const chip = document.createElement("div");
  chip.className = "mobile-history-chip";

  const linkBtn = document.createElement("button");
  linkBtn.type = "button";
  linkBtn.tabIndex = -1;
  linkBtn.className = "mobile-history-link";
  const isUrl = looksLikeUrl(query);
  linkBtn.innerHTML = isUrl
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5v4.8l3.2 1.8"></path></svg>';
  const textSpan = document.createElement("span");
  appendHighlightedText(textSpan, query, rawQuery);
  linkBtn.append(textSpan);

  linkBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (mobileHistoryEditMode) {
      if (document.activeElement === elements.mobileSearchInput) elements.mobileSearchInput.blur();
      removeSearchHistory(query);
      if (!searchHistory.length) mobileHistoryEditMode = false;
      return;
    }
    elements.searchInput.value = query;
    elements.mobileSearchInput.value = query;
    syncSearchInputState();
    closeMobileSearch();
    runSearch(query);
  });
  chip.append(linkBtn);

  if (mobileHistoryEditMode) {
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.tabIndex = -1;
    delBtn.className = "mobile-history-del";
    delBtn.textContent = "×";
    delBtn.setAttribute("aria-label", `删除搜索历史：${query}`);
    let touchOrigin = null;
    delBtn.addEventListener(
      "touchstart",
      (event) => {
        event.stopPropagation();
        const t = event.changedTouches?.[0];
        touchOrigin = t ? { x: t.clientX, y: t.clientY } : null;
      },
      { passive: true },
    );
    delBtn.addEventListener(
      "touchend",
      (event) => {
        event.stopPropagation();
        const t = event.changedTouches?.[0];
        const moved = touchOrigin && t ? Math.hypot(t.clientX - touchOrigin.x, t.clientY - touchOrigin.y) : 0;
        touchOrigin = null;
        if (moved > 12) return;
        if (event.cancelable) event.preventDefault();
        lastTouchHistoryRemoveAt = Date.now();
        if (document.activeElement === elements.mobileSearchInput) elements.mobileSearchInput.blur();
        removeSearchHistory(query);
        if (!searchHistory.length) mobileHistoryEditMode = false;
      },
      { passive: false },
    );
    delBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (Date.now() - lastTouchHistoryRemoveAt < 700) return;
      if (document.activeElement === elements.mobileSearchInput) elements.mobileSearchInput.blur();
      removeSearchHistory(query);
      if (!searchHistory.length) mobileHistoryEditMode = false;
    });
    chip.append(delBtn);
  }

  return chip;
}

function renderMobileSearchBody() {
  const body = elements.mobileSearchBody;
  if (!body) return;

  const rawValue = elements.mobileSearchInput?.value || "";
  if (elements.mobileSearchClear) {
    elements.mobileSearchClear.hidden = !rawValue;
  }

  const rawQuery = rawValue.trim();
  const filter = rawQuery.toLowerCase();
  body.innerHTML = "";

  if (!rawQuery) {
    // 卡片 1：搜索历史（双列紧凑网格 + 展开/收起 + 清理管理）
    if (searchHistory.length) {
      const card = document.createElement("section");
      card.className = "mobile-search-card";

      const head = document.createElement("div");
      head.className = "mobile-search-card-head";
      const title = document.createElement("h3");
      title.className = "mobile-search-card-title";
      title.textContent = "搜索历史";

      const actions = document.createElement("div");
      actions.className = "mobile-search-card-actions";

      if (mobileHistoryEditMode) {
        const clearAllBtn = document.createElement("button");
        clearAllBtn.type = "button";
        clearAllBtn.tabIndex = -1;
        clearAllBtn.className = "mobile-search-text-btn is-danger";
        clearAllBtn.textContent = "全部清空";
        clearAllBtn.addEventListener("click", () => {
          if (document.activeElement === elements.mobileSearchInput) elements.mobileSearchInput.blur();
          searchHistory = [];
          mobileHistoryEditMode = false;
          saveSearchHistory();
        });

        const doneBtn = document.createElement("button");
        doneBtn.type = "button";
        doneBtn.tabIndex = -1;
        doneBtn.className = "mobile-search-text-btn";
        doneBtn.textContent = "完成";
        doneBtn.addEventListener("click", () => {
          mobileHistoryEditMode = false;
          renderMobileSearchBody();
        });
        actions.append(clearAllBtn, doneBtn);
      } else {
        if (searchHistory.length > 6) {
          const toggleBtn = document.createElement("button");
          toggleBtn.type = "button";
          toggleBtn.tabIndex = -1;
          toggleBtn.className = `mobile-search-icon-btn${mobileHistoryExpanded ? " is-expanded" : ""}`;
          toggleBtn.setAttribute("aria-label", mobileHistoryExpanded ? "收起搜索历史" : "展开全部搜索历史");
          toggleBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>';
          toggleBtn.addEventListener("click", () => {
            mobileHistoryExpanded = !mobileHistoryExpanded;
            renderMobileSearchBody();
          });
          const divider = document.createElement("span");
          divider.className = "mobile-search-action-divider";
          actions.append(toggleBtn, divider);
        }

        const trashBtn = document.createElement("button");
        trashBtn.type = "button";
        trashBtn.tabIndex = -1;
        trashBtn.className = "mobile-search-icon-btn";
        trashBtn.setAttribute("aria-label", "管理搜索历史");
        trashBtn.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6M10 11v6M14 11v6" /></svg>';
        trashBtn.addEventListener("click", () => {
          if (document.activeElement === elements.mobileSearchInput) elements.mobileSearchInput.blur();
          mobileHistoryEditMode = true;
          mobileHistoryExpanded = true;
          renderMobileSearchBody();
        });
        actions.append(trashBtn);
      }

      head.append(title, actions);
      const grid = document.createElement("div");
      grid.className = "mobile-history-grid";
      const visible = mobileHistoryExpanded ? searchHistory : searchHistory.slice(0, 6);
      visible.forEach((item) => grid.append(createMobileHistoryChip(item, "")));
      card.append(head, grid);
      body.append(card);
    }

    // 卡片 2：快捷方式（最近打开 / 收藏置顶 双标签切换）
    const recentList = getRecentShortcuts({ limit: 8 });
    const pinnedList = getSortedShortcuts(shortcuts.filter((item) => item.pinned)).slice(0, 8);
    const activeTab = mobileShortcutTab === "recent" && !recentList.length && pinnedList.length ? "pinned" : mobileShortcutTab;
    const displayList = activeTab === "recent" ? recentList : pinnedList;

    const shortcutCard = document.createElement("section");
    shortcutCard.className = "mobile-search-card";

    const head = document.createElement("div");
    head.className = "mobile-search-card-head";

    const tabs = document.createElement("div");
    tabs.className = "mobile-search-tabs";

    const recentTab = document.createElement("button");
    recentTab.type = "button";
    recentTab.tabIndex = -1;
    recentTab.className = `mobile-search-tab${activeTab === "recent" ? " is-active" : ""}`;
    recentTab.textContent = "最近打开";
    recentTab.addEventListener("click", () => {
      mobileShortcutTab = "recent";
      renderMobileSearchBody();
    });

    const pinnedTab = document.createElement("button");
    pinnedTab.type = "button";
    pinnedTab.tabIndex = -1;
    pinnedTab.className = `mobile-search-tab${activeTab === "pinned" ? " is-active" : ""}`;
    pinnedTab.textContent = "收藏置顶";
    pinnedTab.addEventListener("click", () => {
      mobileShortcutTab = "pinned";
      renderMobileSearchBody();
    });

    tabs.append(recentTab, pinnedTab);
    const meta = document.createElement("span");
    meta.className = "mobile-search-card-meta";
    meta.textContent = displayList.length ? `${displayList.length} 项` : "";
    head.append(tabs, meta);
    shortcutCard.append(head);

    if (displayList.length) {
      const list = document.createElement("div");
      list.className = "mobile-shortcut-list";
      displayList.forEach((shortcut) => {
        list.append(
          createSearchShortcutButton(shortcut, "", {
            onSelect: (target) => {
              closeMobileSearch();
              openShortcutUrl(target);
            },
          }),
        );
      });
      shortcutCard.append(list);
    } else {
      const empty = document.createElement("div");
      empty.className = "mobile-search-empty";
      empty.textContent = activeTab === "recent" ? "打开过的快捷方式会显示在这里" : "长按首页卡片可将常用站点加入收藏置顶";
      shortcutCard.append(empty);
    }
    body.append(shortcutCard);
    window.requestAnimationFrame(syncMobileSearchScrollBlur);
    return;
  }

  // 有输入内容时：若检测到网址，优先置顶展示「一键加入收藏 + 直接访问」卡片
  const urlCandidate = parseSearchUrlCandidate(rawQuery);
  if (urlCandidate) {
    const urlCard = document.createElement("section");
    urlCard.className = "mobile-search-card";
    const cardBody = document.createElement("div");
    cardBody.className = "mobile-url-card-body";
    cardBody.append(createSearchUrlPromptElement(urlCandidate, { isMobile: true }));

    const visitBtn = document.createElement("button");
    visitBtn.type = "button";
    visitBtn.tabIndex = -1;
    visitBtn.className = "mobile-search-direct";
    visitBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>';
    const visitLabel = document.createElement("span");
    visitLabel.textContent = `直接访问：${urlCandidate.displayUrl}`;
    visitBtn.append(visitLabel);
    visitBtn.addEventListener("click", () => {
      elements.searchInput.value = rawQuery;
      syncSearchInputState();
      closeMobileSearch();
      runSearch(rawQuery);
    });
    cardBody.append(visitBtn);
    urlCard.append(cardBody);
    body.append(urlCard);
  }

  // 实时展示匹配到的快捷方式 + 相关历史 + 直达搜索
  const { items: matchedShortcuts, total } = getMatchingShortcuts(rawQuery, { limit: 8 });
  if (matchedShortcuts.length) {
    const card = document.createElement("section");
    card.className = "mobile-search-card";
    const head = document.createElement("div");
    head.className = "mobile-search-card-head";
    const title = document.createElement("h3");
    title.className = "mobile-search-card-title";
    title.textContent = "快捷方式";
    const meta = document.createElement("span");
    meta.className = "mobile-search-card-meta";
    meta.textContent = total > matchedShortcuts.length ? `前 ${matchedShortcuts.length} / ${total} 项` : `找到 ${total} 项`;
    head.append(title, meta);

    const list = document.createElement("div");
    list.className = "mobile-shortcut-list";
    matchedShortcuts.forEach((shortcut) => {
      list.append(
        createSearchShortcutButton(shortcut, rawQuery, {
          onSelect: (target) => {
            closeMobileSearch();
            openShortcutUrl(target);
          },
        }),
      );
    });
    card.append(head, list);
    body.append(card);
  }

  const matchedHistory = searchHistory.filter((item) => item.toLowerCase().includes(filter)).slice(0, 6);
  if (matchedHistory.length) {
    const card = document.createElement("section");
    card.className = "mobile-search-card";
    const head = document.createElement("div");
    head.className = "mobile-search-card-head";
    const title = document.createElement("h3");
    title.className = "mobile-search-card-title";
    title.textContent = "相关搜索历史";
    head.append(title);

    const grid = document.createElement("div");
    grid.className = "mobile-history-grid";
    matchedHistory.forEach((item) => grid.append(createMobileHistoryChip(item, rawQuery)));
    card.append(head, grid);
    body.append(card);
  }

  // 底部快捷动作：使用当前引擎搜索（网址已在顶部卡片提供直接访问与一键收藏）
  if (!urlCandidate) {
    const directCard = document.createElement("section");
    directCard.className = "mobile-search-card";
    const directBtn = document.createElement("button");
    directBtn.type = "button";
    directBtn.tabIndex = -1;
    directBtn.className = "mobile-search-direct";
    const engines = getEngines();
    const engine = engines.find((item) => item.id === elements.engineSelect.value) || engines[0];
    const isUrl = looksLikeUrl(rawQuery);
    directBtn.innerHTML = isUrl
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>';
    const directLabel = document.createElement("span");
    directLabel.textContent = isUrl ? `直接访问：${rawQuery}` : `用 ${engine.name} 搜索「${rawQuery}」`;
    directBtn.append(directLabel);
    directBtn.addEventListener("click", () => {
      elements.searchInput.value = rawQuery;
      syncSearchInputState();
      closeMobileSearch();
      runSearch(rawQuery);
    });
    directCard.append(directBtn);
    body.append(directCard);
  }
  window.requestAnimationFrame(syncMobileSearchScrollBlur);
}

function openMobileSearch({ focusInput = true } = {}) {
  const overlay = elements.mobileSearchOverlay;
  if (!overlay) return;
  closeEngineMenu();
  closeShortcutContextMenu();
  hideSearchHistory();

  mobileSearchOpen = true;
  mobileHistoryEditMode = false;
  mobileHistoryExpanded = false;
  mobileKeyboardOpen = false;
  mobileBaselineViewportWidth = window.innerWidth;
  mobileBaselineViewportHeight = Math.max(window.innerHeight, window.visualViewport?.height || 0);
  elements.mobileSearchInput.value = elements.searchInput.value;
  if (!elements.mobileEngineStrip?.children.length) {
    renderMobileEngineStrip();
  } else {
    syncMobileEngineStripActive();
  }
  renderMobileSearchBody();

  overlay.removeAttribute("inert");
  overlay.setAttribute("aria-hidden", "false");
  overlay.classList.add("is-open");
  // 强制同步样式刷新，确保 iOS Safari / 安卓 WebView 在同一点击手势内立刻接受 focus 并唤起键盘
  void overlay.offsetWidth;
  if (elements.mobileSearchBody) elements.mobileSearchBody.scrollTop = 0;
  syncMobileSearchViewport();

  if (focusInput) {
    elements.mobileSearchInput.focus({ preventScroll: true });
    const len = elements.mobileSearchInput.value.length;
    try {
      elements.mobileSearchInput.setSelectionRange(len, len);
    } catch {
      // 忽略不支持选区的输入类型
    }
  }
  window.requestAnimationFrame(syncMobileSearchViewport);
}

function closeMobileSearch() {
  const overlay = elements.mobileSearchOverlay;
  if (!overlay || !mobileSearchOpen) return;
  mobileSearchOpen = false;
  mobileHistoryEditMode = false;
  mobileKeyboardOpen = false;
  elements.searchInput.value = elements.mobileSearchInput.value;
  syncSearchInputState();
  if (document.activeElement === elements.mobileSearchInput) {
    elements.mobileSearchInput.blur();
  }
  overlay.classList.remove("is-open", "is-keyboard-open");
  overlay.setAttribute("aria-hidden", "true");
  overlay.setAttribute("inert", "");
  overlay.style.removeProperty("top");
  overlay.style.removeProperty("height");
  overlay.style.removeProperty("--mobile-top-blur");
  overlay.style.removeProperty("--mobile-bottom-blur");
}

function renderSearchHistory() {
  syncSearchInputState();
  const wasOpen = elements.searchHistory.classList.contains("is-open");
  elements.searchHistory.innerHTML = "";
  searchActiveIndex = -1;

  if (!searchPanelOpen || shouldUseCustomTouchLink()) {
    setSearchHistoryOpen(false);
    return;
  }

  const rawQuery = elements.searchInput.value.trim();
  const filter = rawQuery.toLowerCase();
  const urlCandidate = rawQuery ? parseSearchUrlCandidate(rawQuery) : null;

  let shortcutItems = [];
  let shortcutTotal = 0;
  if (rawQuery) {
    const result = getMatchingShortcuts(rawQuery, { limit: 6 });
    shortcutItems = result.items;
    shortcutTotal = result.total;
  } else {
    shortcutItems = getRecentShortcuts({ limit: 4 });
    shortcutTotal = shortcutItems.length;
  }

  const visibleHistory = searchHistory
    .filter((item) => item.toLowerCase().includes(filter))
    .slice(0, MAX_SEARCH_HISTORY);

  if (!urlCandidate && !shortcutItems.length && !visibleHistory.length) {
    searchPanelOpen = false;
    setSearchHistoryOpen(false);
    return;
  }

  let hasRenderedSection = false;

  if (urlCandidate) {
    hasRenderedSection = true;
    elements.searchHistory.append(createSearchUrlPromptElement(urlCandidate, { isMobile: false }));
  }

  if (shortcutItems.length) {
    const heading = document.createElement("div");
    heading.className = hasRenderedSection ? "search-panel-heading has-divider" : "search-panel-heading";
    hasRenderedSection = true;
    const title = document.createElement("span");
    title.textContent = "快捷方式";
    const meta = document.createElement("small");
    if (rawQuery) {
      meta.textContent =
        shortcutTotal > shortcutItems.length
          ? `显示前 ${shortcutItems.length} / ${shortcutTotal} 项`
          : `找到 ${shortcutTotal} 项`;
    } else {
      meta.textContent = "最近打开";
    }
    heading.append(title, meta);
    elements.searchHistory.append(heading);

    shortcutItems.forEach((shortcut) => {
      elements.searchHistory.append(
        createSearchShortcutButton(shortcut, rawQuery, {
          onSelect: (target) => {
            hideSearchHistory();
            if (shouldUseCustomTouchLink() && document.activeElement === elements.searchInput) {
              elements.searchInput.blur();
            }
            openShortcutUrl(target);
          },
        }),
      );
    });
  }

  if (visibleHistory.length) {
    if (hasRenderedSection) {
      const heading = document.createElement("div");
      heading.className = "search-panel-heading has-divider";
      const title = document.createElement("span");
      title.textContent = "搜索记录";
      heading.append(title);
      elements.searchHistory.append(heading);
    }

    visibleHistory.forEach((query) => {
      const item = document.createElement("div");
      const searchButton = document.createElement("button");
      const removeButton = document.createElement("button");

      item.className = "history-item";
      searchButton.type = "button";
      searchButton.tabIndex = -1;
      searchButton.className = "history-query";
      searchButton.dataset.searchOption = "history";
      searchButton.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5v4.8l3.2 1.8"></path></svg>';
      const queryText = document.createElement("span");
      queryText.className = "history-query-text";
      appendHighlightedText(queryText, query, rawQuery);
      searchButton.append(queryText);
      searchButton.addEventListener("mousedown", (event) => {
        if (lastSearchPanelPointerType === "mouse") {
          event.preventDefault();
        }
      });
      searchButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        elements.searchInput.value = query;
        syncSearchInputState();
        if (shouldUseCustomTouchLink() && document.activeElement === elements.searchInput) {
          elements.searchInput.blur();
        }
        runSearch(query);
      });

      removeButton.type = "button";
      removeButton.tabIndex = -1;
      removeButton.className = "history-remove";
      removeButton.textContent = "×";
      removeButton.setAttribute("aria-label", `删除搜索记录：${query}`);

      // 移动端点击叉号时在 touchend 拦截合成鼠标/点击事件并主动失焦，
      // 彻底防止虚拟键盘弹出，同时保持下拉列表展开以便连续清理记录。
      let touchOrigin = null;
      removeButton.addEventListener(
        "touchstart",
        (event) => {
          event.stopPropagation();
          lastSearchPanelPointerType = "touch";
          suppressSearchBlurUntil = Date.now() + 650;
          const touch = event.changedTouches?.[0];
          touchOrigin = touch ? { x: touch.clientX, y: touch.clientY } : null;
        },
        { passive: true },
      );
      removeButton.addEventListener(
        "touchend",
        (event) => {
          event.stopPropagation();
          const touch = event.changedTouches?.[0];
          const moved =
            touchOrigin && touch
              ? Math.hypot(touch.clientX - touchOrigin.x, touch.clientY - touchOrigin.y)
              : 0;
          touchOrigin = null;
          if (moved > 12) return;
          if (event.cancelable) event.preventDefault();
          suppressSearchBlurUntil = Date.now() + 650;
          lastTouchHistoryRemoveAt = Date.now();
          if (document.activeElement === elements.searchInput) {
            elements.searchInput.blur();
          }
          removeSearchHistory(query);
        },
        { passive: false },
      );
      removeButton.addEventListener("touchcancel", () => {
        touchOrigin = null;
      });
      removeButton.addEventListener("mousedown", (event) => {
        event.stopPropagation();
        if (lastSearchPanelPointerType === "mouse") {
          event.preventDefault();
        }
      });
      removeButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (Date.now() - lastTouchHistoryRemoveAt < 700) return;
        if (shouldUseCustomTouchLink()) {
          suppressSearchBlurUntil = Date.now() + 650;
          if (document.activeElement === elements.searchInput) {
            elements.searchInput.blur();
          }
        }
        removeSearchHistory(query);
      });

      item.append(searchButton, removeButton);
      elements.searchHistory.append(item);
    });
  }

  if (!wasOpen) {
    elements.searchHistory.scrollTop = 0;
    motion?.staggerDropdown(elements.searchHistory, ".search-shortcut-item, .history-item", 20, 8);
    void elements.searchHistory.offsetWidth;
  }
  setSearchHistoryOpen(true);
  updateSearchPanelMaxHeight();
  window.requestAnimationFrame(updateSearchPanelMaxHeight);
}

function hideSearchHistory() {
  window.clearTimeout(searchHistoryHideTimer);
  searchHistoryHideTimer = null;
  searchPanelOpen = false;
  setSearchHistoryOpen(false);
}

function cancelSearchHistoryHide() {
  window.clearTimeout(searchHistoryHideTimer);
  searchHistoryHideTimer = null;
}

function scheduleSearchHistoryHide() {
  cancelSearchHistoryHide();
  searchHistoryHideTimer = window.setTimeout(hideSearchHistory, 180);
}

function runSearch(query) {
  const value = query.trim();
  if (!value) return;

  hideSearchHistory();
  addSearchHistory(value);
  flushCloudData();

  const target = getSearchTarget();
  if (looksLikeUrl(value)) {
    window.open(normalizeUrl(value), target);
    return;
  }

  const engines = getEngines();
  const engine = engines.find((item) => item.id === elements.engineSelect.value) || engines[0];
  window.open(`${engine.url}${encodeURIComponent(value)}`, target);
}

function setSyncStatus(message, tone = "neutral") {
  elements.syncStatus.textContent = message;
  elements.syncStatus.dataset.tone = tone;
  elements.preferencesSyncState.textContent = tone === "danger" ? "同步待重试" : syncEnabled ? "同步已启用" : "仅本机";
  elements.preferencesSyncState.dataset.tone = tone;
}

function getSyncPayload() {
  return {
    shortcuts,
    widgets: legacyWidgets,
    searchHistory,
    siteName: loadSiteName(),
    defaultCategory: prefs.defaultCategory || "",
    searchTarget: getSearchTarget(),
    engines: customEngines,
  };
}

function flushCloudData() {
  const syncKey = localStorage.getItem(SYNC_KEY);
  if (!syncEnabled || !syncKey || isApplyingRemoteData) return;

  const url = `/api/sync/${encodeURIComponent(syncKey)}`;
  const body = JSON.stringify(getSyncPayload());
  const blob = new Blob([body], { type: "application/json" });

  if (navigator.sendBeacon?.(url, blob)) return;

  fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => undefined);
}

async function requestSync(method, syncKey, payload = null, creationPassword = "") {
  const headers = payload ? { "content-type": "application/json" } : {};
  if (creationPassword) headers["X-Sync-Create-Password"] = creationPassword;
  const response = await fetch(`/api/sync/${encodeURIComponent(syncKey)}`, {
    method,
    headers,
    cache: "no-store",
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const messages = {
      D1_NOT_CONFIGURED: "云端同步还没配置好，先用本机保存也没问题。",
      SYNC_CREATION_NOT_CONFIGURED: "云端尚未设置创建密码，请联系站长。已有同步码仍可使用。",
      SYNC_CREATION_PASSWORD_REQUIRED: "创建新同步码需要填写创建密码。",
      INVALID_SYNC_CREATION_PASSWORD: "创建密码不正确，请再试一次。",
      SYNC_KEY_EXISTS: "这个同步码刚被创建，请点击「拉取云端」连接。",
      SYNC_KEY_NOT_FOUND: "这个同步码已不存在，请重新连接；创建新码需要密码。",
    };
    const message = messages[data.error] || "这次没连上云端，稍后再试一次。";
    throw new Error(message);
  }
  return data;
}

function applyRemotePayload(payload) {
  if (!payload || !Array.isArray(payload.shortcuts)) return;

  isApplyingRemoteData = true;
  shortcuts = payload.shortcuts.map((item, index) => normalizeShortcut(item, index)).filter((item) => item.url);
  if (Array.isArray(payload.widgets)) {
    legacyWidgets = payload.widgets;
    localStorage.setItem(LEGACY_WIDGETS_KEY, JSON.stringify(legacyWidgets));
  }
  searchHistory = Array.isArray(payload.searchHistory)
    ? payload.searchHistory.filter((item) => typeof item === "string" && item.trim()).slice(0, MAX_SEARCH_HISTORY)
    : searchHistory;
  if (typeof payload.siteName === "string" && payload.siteName.trim()) {
    applySiteName(payload.siteName);
  }
  if (Array.isArray(payload.engines)) {
    customEngines = payload.engines
      .map(normalizeEngine)
      .filter((item) => item.name && item.url)
      .slice(0, 20);
    localStorage.setItem(CUSTOM_ENGINE_KEY, JSON.stringify(customEngines));
  }
  if (typeof payload.defaultCategory === "string") {
    prefs = { ...prefs, defaultCategory: payload.defaultCategory.slice(0, 16) };
    selectedCategory = resolveDefaultCategory(prefs.defaultCategory);
  }
  if (payload.searchTarget === "_blank" || payload.searchTarget === "_self") {
    prefs = { ...prefs, searchTarget: payload.searchTarget };
  }
  localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  renderSearchTarget();
  saveShortcuts();
  saveSearchHistory({ sync: false });
  isApplyingRemoteData = false;

  renderShortcutArea();
  renderSearchHistory();
}

async function pushCloudData(statusMessage = "已同步到云端。") {
  const syncKey = localStorage.getItem(SYNC_KEY);
  if (!syncEnabled || !syncKey || isApplyingRemoteData) return;

  try {
    await requestSync("PUT", syncKey, getSyncPayload());
    setSyncStatus(statusMessage, "ok");
  } catch (error) {
    setSyncStatus(error.message, "danger");
  }
}

function scheduleCloudSave() {
  if (!syncEnabled || isApplyingRemoteData) return;
  window.clearTimeout(syncSaveTimer);
  syncSaveTimer = window.setTimeout(() => {
    pushCloudData();
  }, 450);
}

async function pullCloudData({ createIfMissing = false } = {}) {
  if (syncRequestPending) return;
  const syncKey = elements.syncKeyInput.value.trim();
  if (syncKey.length < 4) {
    setSyncStatus("同步码至少 4 个字符，长一点会更安全。", "neutral");
    return;
  }

  window.clearTimeout(syncSaveTimer);
  syncEnabled = false;
  syncRequestPending = true;
  elements.syncKeyInput.value = syncKey;
  elements.syncEnableButton.textContent = "正在连接…";
  elements.syncEnableButton.disabled = true;
  elements.syncPullButton.disabled = true;
  elements.syncKeyInput.disabled = true;
  setSyncStatus("小新正在连云端…", "neutral");

  try {
    const data = await requestSync("GET", syncKey);
    if (data.exists) {
      applyRemotePayload(data.payload);
      localStorage.setItem(SYNC_KEY, syncKey);
      syncEnabled = true;
      setSyncStatus(`已拉取云端数据：${data.updatedAt || "刚刚更新"}`, "ok");
      return;
    }

    if (createIfMissing) {
      const password = elements.syncCreatePassword.value;
      if (!password) {
        setSyncStatus("这是新的同步码，请先填写创建密码。", "neutral");
        elements.syncCreatePassword.focus();
        return;
      }
      await requestSync("PUT", syncKey, getSyncPayload(), password);
      localStorage.setItem(SYNC_KEY, syncKey);
      syncEnabled = true;
      setSyncStatus("已验证密码，并用本机数据创建新同步码。", "ok");
    } else {
      setSyncStatus("未找到这个同步码。创建新码请填写创建密码，再点「启用同步」。", "neutral");
    }
  } catch (error) {
    syncEnabled = false;
    setSyncStatus(error.message, "danger");
  } finally {
    elements.syncCreatePassword.value = "";
    syncRequestPending = false;
    elements.syncEnableButton.textContent = syncEnabled ? "同步已启用" : "启用同步";
    elements.syncEnableButton.disabled = false;
    elements.syncPullButton.disabled = false;
    elements.syncKeyInput.disabled = false;
  }
}

function initSync() {
  const savedSyncKey = localStorage.getItem(SYNC_KEY) || "";
  elements.syncKeyInput.value = savedSyncKey;
  if (!savedSyncKey) return;

  pullCloudData();
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function looksLikeUrl(value) {
  return /^https?:\/\//i.test(value) || /^[\w-]+(\.[\w-]+)+/.test(value);
}

function isValidUrlHostname(hostname) {
  if (!hostname) return false;
  const host = hostname.toLowerCase();
  if (host === "localhost") return true;
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    return host.split(".").every((part) => Number(part) >= 0 && Number(part) <= 255);
  }
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(?:[a-z]{2,24}|xn--[a-z0-9-]{2,})$/i.test(host);
}

function parseSearchUrlCandidate(rawQuery) {
  const trimmed = String(rawQuery || "").trim();
  if (!trimmed || /\s/.test(trimmed) || !looksLikeUrl(trimmed)) return null;
  // 先校验原始主机段，避免 WHATWG URL 将 "1.5"、"3.14" 等小数误展开为 IPv4（如 1.0.0.5）
  const rawAuthority = trimmed.replace(/^https?:\/\//i, "").split(/[/?#]/)[0];
  const rawHost = rawAuthority.replace(/^[^@]+@/, "").replace(/:\d+$/, "");
  if (!isValidUrlHostname(rawHost)) return null;
  const normalized = normalizeUrl(trimmed);
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!isValidUrlHostname(parsed.hostname)) return null;
    const name = getNameFromUrl(normalized) || getHostname(normalized);
    return {
      url: normalized,
      displayUrl: getDisplayUrl(normalized),
      name: name.slice(0, 24),
      color: getColorFromUrl(normalized),
    };
  } catch {
    return null;
  }
}

function getComparableUrlKey(url) {
  try {
    const parsed = new URL(normalizeUrl(url));
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const port = parsed.port && !((parsed.protocol === "http:" && parsed.port === "80") || (parsed.protocol === "https:" && parsed.port === "443"))
      ? `:${parsed.port}`
      : "";
    const pathname = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
    return `${host}${port}${pathname}${parsed.search}`;
  } catch {
    return String(url || "").trim().toLowerCase();
  }
}

function findShortcutByUrl(url) {
  const targetKey = getComparableUrlKey(url);
  if (!targetKey) return null;
  return shortcuts.find((item) => getComparableUrlKey(item.url) === targetKey) || null;
}

function getQuickBookmarkCategory() {
  if (selectedCategory && !isVirtualCategory(selectedCategory)) return selectedCategory;
  return prefs.defaultCategory && !isVirtualCategory(prefs.defaultCategory)
    ? prefs.defaultCategory
    : DEFAULT_CATEGORY;
}

async function enrichQuickAddedShortcut(shortcutId, url, initialName, initialColor) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 6500);
  try {
    const response = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`, {
      signal: controller.signal,
    });
    if (!response.ok) return;
    const metadata = await response.json().catch(() => null);
    if (!metadata) return;

    const target = shortcuts.find((item) => item.id === shortcutId);
    if (!target) return;

    let updated = false;
    if (metadata.title && target.name === initialName) {
      target.name = String(metadata.title).trim().slice(0, 24) || target.name;
      updated = true;
    }
    if (isHexColor(metadata.color) && target.color === initialColor) {
      target.color = metadata.color;
      updated = true;
    }
    if (metadata.icon && !target.icon) {
      target.icon = String(metadata.icon).slice(0, 500);
      updated = true;
    }

    if (updated) {
      saveShortcuts();
      renderShortcutArea();
    }
  } catch {
    // 静默忽略后台识别失败，保留已创建的快捷方式
  } finally {
    window.clearTimeout(timeout);
  }
}

function openDialogWithUrl(rawUrl, source = null) {
  const normalized = normalizeUrl(rawUrl);
  closeMobileSearch();
  hideSearchHistory();
  openDialog(null, source);
  elements.urlInput.value = normalized;
  autofillShortcutFromUrl({ forceColor: true });
  lookupShortcutMetadata({ silent: false });
}

function quickBookmarkUrlFromSearch(rawQuery) {
  const candidate = parseSearchUrlCandidate(rawQuery);
  if (!candidate) return null;

  const existing = findShortcutByUrl(candidate.url);
  if (existing) {
    if (existing.pinned) return existing;
    const prevOrder = existing.order;
    existing.pinned = true;
    existing.order = getTopShortcutOrder();
    saveShortcuts();
    renderShortcutArea();
    showActionToast(`已将「${existing.name}」加入收藏置顶`, {
      secondary: {
        label: "编辑",
        onClick: () => {
          closeMobileSearch();
          hideSearchHistory();
          openDialog(existing.id);
        },
      },
      undo: () => {
        const target = shortcuts.find((item) => item.id === existing.id);
        if (!target) return;
        target.pinned = false;
        target.order = prevOrder;
        saveShortcuts();
        renderShortcutArea();
      },
    });
    return existing;
  }

  const category = getQuickBookmarkCategory();
  const newShortcut = {
    id: createId(),
    name: candidate.name,
    url: candidate.url,
    category,
    color: candidate.color,
    pinned: true,
    icon: "",
    order: getTopShortcutOrder(),
    visits: 0,
    lastVisited: "",
  };
  shortcuts = [newShortcut, ...shortcuts];
  saveShortcuts();
  renderShortcutArea();
  enrichQuickAddedShortcut(newShortcut.id, newShortcut.url, newShortcut.name, newShortcut.color);

  showActionToast(`已将「${newShortcut.name}」加入「${category}」并收藏`, {
    secondary: {
      label: "编辑",
      onClick: () => {
        closeMobileSearch();
        hideSearchHistory();
        openDialog(newShortcut.id);
      },
    },
    undo: () => {
      shortcuts = shortcuts.filter((item) => item.id !== newShortcut.id);
      saveShortcuts();
      renderShortcutArea();
    },
  });
  return newShortcut;
}

function createSearchUrlPromptElement(candidate, { isMobile = false } = {}) {
  const existing = findShortcutByUrl(candidate.url);
  const isSaved = Boolean(existing?.pinned);
  const targetCategory = getQuickBookmarkCategory();

  const row = document.createElement("div");
  row.className = `search-url-prompt${isSaved ? " is-saved" : ""}`;

  const icon = document.createElement("span");
  icon.className = "search-shortcut-icon";
  applyShortcutIcon(icon, existing || { name: candidate.name, url: candidate.url, color: candidate.color, icon: "" });

  const copy = document.createElement("div");
  copy.className = "search-url-prompt-copy";
  const title = document.createElement("strong");
  title.textContent = existing ? existing.name : candidate.name;
  const sub = document.createElement("small");
  if (!existing) {
    sub.textContent = `${candidate.displayUrl} · 加入「${targetCategory}」`;
  } else if (!existing.pinned) {
    sub.textContent = `已在「${existing.category || DEFAULT_CATEGORY}」· 点击置顶收藏`;
  } else {
    sub.textContent = `已收藏置顶 · ${existing.category || DEFAULT_CATEGORY}`;
  }
  copy.append(title, sub);

  const actions = document.createElement("div");
  actions.className = "search-url-prompt-actions";

  if (!isSaved) {
    const bookmarkBtn = document.createElement("button");
    bookmarkBtn.type = "button";
    bookmarkBtn.tabIndex = -1;
    bookmarkBtn.className = "search-url-bookmark-btn";
    bookmarkBtn.dataset.searchOption = "bookmark";
    bookmarkBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.8 9.2l6.2.9-4.5 4.4 1.1 6.2L12 17.8l-5.6 2.9 1.1-6.2L3 10.1l6.2-.9L12 3.5z" /></svg>';
    const label = document.createElement("span");
    label.textContent = existing ? "收藏置顶" : "加入收藏";
    bookmarkBtn.append(label);
    bookmarkBtn.addEventListener("mousedown", (event) => {
      if (!isMobile && lastSearchPanelPointerType === "mouse") {
        event.preventDefault();
      }
    });
    bookmarkBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      quickBookmarkUrlFromSearch(candidate.url);
    });
    actions.append(bookmarkBtn);
  } else {
    const badge = document.createElement("span");
    badge.className = "search-url-saved-badge";
    badge.textContent = "✓ 已收藏";
    actions.append(badge);
  }

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.tabIndex = -1;
  editBtn.className = "search-url-edit-btn";
  editBtn.setAttribute("aria-label", existing ? "编辑快捷方式" : "自定义名称与分组后收藏");
  editBtn.title = existing ? "编辑快捷方式" : "自定义名称与分组";
  editBtn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>';
  editBtn.addEventListener("mousedown", (event) => {
    if (!isMobile && lastSearchPanelPointerType === "mouse") {
      event.preventDefault();
    }
  });
  editBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (existing) {
      closeMobileSearch();
      hideSearchHistory();
      openDialog(existing.id, editBtn);
    } else {
      openDialogWithUrl(candidate.url, editBtn);
    }
  });
  actions.append(editBtn);

  row.append(icon, copy, actions);
  return row;
}

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getNameFromUrl(value) {
  try {
    const host = new URL(normalizeUrl(value)).hostname.replace(/^www\./, "");
    const name = host.split(".")[0] || host;
    return name
      .split(/[-_]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ")
      .slice(0, 24);
  } catch {
    return "";
  }
}

function getColorFromUrl(value) {
  const host = getHostname(normalizeUrl(value));
  const palette = ["#e8442e", "#2775d1", "#2e9f6f", "#f38020", "#7c4dff", "#d81b60", "#008373"];
  const total = Array.from(host).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palette[total % palette.length];
}

function isHexColor(value) {
  return /^#[0-9a-f]{6}$/i.test(value);
}

function setShortcutMetaStatus(message = "", tone = "neutral") {
  elements.shortcutMetaStatus.textContent = message;
  elements.shortcutMetaStatus.dataset.tone = tone;
}

function getSortedShortcuts(list) {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return (Number(a.order) || 0) - (Number(b.order) || 0);
  });
}

function getFrequentScore(shortcut, now = Date.now()) {
  const visits = Math.max(0, Number(shortcut.visits) || 0);
  const visitedAt = shortcut.lastVisited ? Date.parse(shortcut.lastVisited) : NaN;
  if (visits <= 0 && !Number.isFinite(visitedAt)) return -1;

  // 频次主权重（线性 + 对数平滑）+ 最近打开衰减加成（半衰期约 7 天）
  const freqScore = visits * 10 + Math.log2(visits + 1) * 18;
  let recencyBonus = 0;
  if (Number.isFinite(visitedAt)) {
    const ageHours = Math.max(0, (now - visitedAt) / 3600000);
    recencyBonus = 26 / (1 + ageHours / 168);
  }
  return freqScore + recencyBonus;
}

function getFrequentShortcuts({ limit = MAX_FREQUENT_SHORTCUTS } = {}) {
  const now = Date.now();
  const visited = [];
  const unvisited = [];

  shortcuts.forEach((shortcut) => {
    const score = getFrequentScore(shortcut, now);
    if (score >= 0) {
      visited.push({
        shortcut,
        score,
        visits: Math.max(0, Number(shortcut.visits) || 0),
        visitedAt: shortcut.lastVisited ? Date.parse(shortcut.lastVisited) || 0 : 0,
      });
    } else {
      unvisited.push(shortcut);
    }
  });

  visited.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.visits !== a.visits) return b.visits - a.visits;
    if (b.visitedAt !== a.visitedAt) return b.visitedAt - a.visitedAt;
    return (Number(a.shortcut.order) || 0) - (Number(b.shortcut.order) || 0);
  });

  const topVisited = visited.map((entry) => entry.shortcut);
  if (topVisited.length >= limit || !unvisited.length) {
    return topVisited.slice(0, limit);
  }

  // 访问记录尚不足一页时，用默认排序的剩余快捷方式平滑补位，保证首页不空旷
  const fallback = getSortedShortcuts(unvisited).slice(0, limit - topVisited.length);
  return [...topVisited, ...fallback];
}

function getVisibleShortcuts() {
  if (selectedCategory === FREQUENT_CATEGORY) {
    return getFrequentShortcuts();
  }
  const visible =
    selectedCategory === ALL_CATEGORY
      ? shortcuts
      : shortcuts.filter((shortcut) => shortcut.category === selectedCategory);
  return getSortedShortcuts(visible);
}

function getTopShortcutOrder() {
  const orders = shortcuts.map((shortcut) => Number(shortcut.order)).filter(Number.isFinite);
  return orders.length ? Math.min(...orders) - 1 : 0;
}

async function fetchShortcutMetadata(value, { silent = false } = {}) {
  const trimmed = value.trim();
  if (!trimmed || !looksLikeUrl(trimmed)) return null;

  metadataLookupController?.abort();
  metadataLookupController = new AbortController();
  const timeout = window.setTimeout(() => metadataLookupController.abort(), 9000);

  if (!silent) {
    setShortcutMetaStatus("正在识别网站信息...", "neutral");
    elements.metadataButton.disabled = true;
  }

  try {
    const url = normalizeUrl(trimmed);
    const response = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`, {
      signal: metadataLookupController.signal,
    });
    const metadata = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(metadata.error || "METADATA_FAILED");
    return metadata;
  } catch (error) {
    if (error.name !== "AbortError" && !silent) {
      setShortcutMetaStatus("暂时没识别到网站信息，已保留手动填写。", "danger");
    }
    return null;
  } finally {
    window.clearTimeout(timeout);
    if (!silent) elements.metadataButton.disabled = false;
  }
}

function applyShortcutMetadata(metadata, { force = false } = {}) {
  if (!metadata) return false;
  let applied = false;

  if (metadata.title && (force || !elements.nameInput.value.trim())) {
    elements.nameInput.value = String(metadata.title).slice(0, 24);
    applied = true;
  }

  if (isHexColor(metadata.color) && (force || elements.colorInput.value === "#e8442e")) {
    elements.colorInput.value = metadata.color;
    applied = true;
  }

  if (metadata.icon) {
    currentShortcutIconUrl = metadata.icon;
    applied = true;
  }

  return applied;
}

async function lookupShortcutMetadata({ force = false, silent = false } = {}) {
  const value = elements.urlInput.value.trim();
  if (!value || !looksLikeUrl(value)) return;

  const metadata = await fetchShortcutMetadata(value, { silent });
  const applied = applyShortcutMetadata(metadata, { force });
  if (!silent) {
    setShortcutMetaStatus(applied ? "已识别网站标题、图标和配色。" : "没有找到更多信息，可继续手动填写。", applied ? "ok" : "neutral");
  }
}

function scheduleShortcutMetadataLookup() {
  window.clearTimeout(metadataLookupTimer);
  metadataLookupTimer = window.setTimeout(() => {
    lookupShortcutMetadata({ silent: true });
  }, 650);
}

function getShortcutIconUrls(value) {
  try {
    const url = new URL(normalizeUrl(value));
    const host = url.hostname;
    const cleanHost = host.replace(/^www\./, "");
    const cachedHosts = [...new Set([host, cleanHost])];

    return [
      `${url.origin}/favicon.ico`,
      ...cachedHosts.map((domain) => `https://icons.duckduckgo.com/ip3/${domain}.ico`),
    ];
  } catch {
    return [];
  }
}

function applyShortcutIcon(icon, shortcut) {
  const preferredIcon = typeof shortcut.icon === "string" ? shortcut.icon.trim() : "";
  const candidates = [...new Set([preferredIcon, ...getShortcutIconUrls(shortcut.url)].filter(Boolean))];
  let candidateIndex = 0;

  icon.classList.remove("has-favicon");
  icon.innerHTML = "";
  const fallback = document.createElement("span");
  fallback.className = "shortcut-fallback";
  fallback.textContent = getInitials(shortcut.name);
  icon.append(fallback);
  icon.style.background = shortcut.color;

  if (!candidates.length) return;

  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  image.decoding = "async";
  image.loading = "eager";
  image.referrerPolicy = "no-referrer";
  image.style.visibility = "hidden";
  icon.append(image);

  const tryNextIcon = () => {
    if (candidateIndex >= candidates.length) {
      image.remove();
      return;
    }
    image.src = candidates[candidateIndex];
    candidateIndex += 1;
  };

  image.onload = () => {
    if (!image.naturalWidth || !image.naturalHeight) {
      tryNextIcon();
      return;
    }

    icon.classList.add("has-favicon");
    fallback.hidden = true;
    image.style.visibility = "";
  };
  image.onerror = tryNextIcon;
  tryNextIcon();
}

function hideActionToast() {
  window.clearTimeout(toastTimer);
  toastTimer = null;
  toastUndoHandler = null;
  toastSecondaryHandler = null;
  if (!elements.actionToast) return;
  elements.actionToast.classList.remove("is-open");
  elements.actionToast.setAttribute("aria-hidden", "true");
}

function showActionToast(message, { undo = null, secondary = null, duration = 2600 } = {}) {
  if (!elements.actionToast || !elements.actionToastMessage) return;
  window.clearTimeout(toastTimer);
  elements.actionToastMessage.textContent = message;
  toastUndoHandler = typeof undo === "function" ? undo : null;
  toastSecondaryHandler = typeof secondary?.onClick === "function" ? secondary.onClick : null;
  if (elements.actionToastSecondary) {
    elements.actionToastSecondary.textContent = secondary?.label || "";
    elements.actionToastSecondary.hidden = !toastSecondaryHandler;
  }
  if (elements.actionToastUndo) {
    elements.actionToastUndo.hidden = !toastUndoHandler;
  }
  elements.actionToast.setAttribute("aria-hidden", "false");
  elements.actionToast.classList.add("is-open");
  const hold = toastUndoHandler || toastSecondaryHandler ? Math.max(duration, 4400) : duration;
  toastTimer = window.setTimeout(hideActionToast, hold);
}

function syncShortcutCategoryChipsActive() {
  const container = elements.categoryChips;
  if (!container) return;
  const current = (elements.categoryInput?.value || "").trim();
  container.querySelectorAll(".shortcut-category-chip").forEach((chip) => {
    const active = chip.dataset.category === current;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-selected", String(active));
  });
}

function updateCategorySuggestions() {
  const container = elements.categoryChips;
  if (!container) return;
  const categories = [...new Set(shortcuts.map((item) => item.category).filter(Boolean))];
  container.innerHTML = "";
  categories.forEach((category) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "shortcut-category-chip";
    chip.dataset.category = category;
    chip.setAttribute("role", "option");
    chip.textContent = category;
    chip.addEventListener("click", () => {
      elements.categoryInput.value = category;
      syncShortcutCategoryChipsActive();
    });
    container.append(chip);
  });
  syncShortcutCategoryChipsActive();
}

function autofillShortcutFromUrl({ forceColor = false } = {}) {
  const url = elements.urlInput.value.trim();
  if (!url) return;

  if (!elements.nameInput.value.trim()) {
    elements.nameInput.value = getNameFromUrl(url);
  }

  if (forceColor || elements.colorInput.value === "#e8442e") {
    elements.colorInput.value = getColorFromUrl(url);
  }
}

function getInitials(name) {
  const clean = name.trim();
  if (!clean) return "?";
  const asciiWords = clean.match(/[a-z0-9]+/gi);
  if (asciiWords?.length) {
    return asciiWords.slice(0, 2).map((word) => word[0]).join("");
  }
  return Array.from(clean).slice(0, 2).join("");
}

let clockTimer = null;
let lastClockKey = "";

function updateClock() {
  const now = new Date();
  const timeText = now.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  // 界面只显示到分钟，同一分钟内不再重复格式化日期 / 写 DOM
  const clockKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()} ${timeText}`;
  if (clockKey === lastClockKey) return;
  lastClockKey = clockKey;

  const dateText = now.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const weekText = now.toLocaleDateString("zh-CN", { weekday: "long" });
  elements.stageTimeText.textContent = timeText;
  elements.dateText.textContent = `${dateText} ${weekText}`;
}

/* 对齐到整分钟再更新，代替原本每秒触发一次的 setInterval */
function scheduleClock() {
  window.clearTimeout(clockTimer);
  updateClock();
  const now = new Date();
  const delay = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 60;
  clockTimer = window.setTimeout(scheduleClock, delay);
}

/* ---------- 站名（浏览器标签页标题） ---------- */

function loadSiteName() {
  const saved = (localStorage.getItem(SITE_NAME_KEY) || "").trim();
  return saved || DEFAULT_SITE_NAME;
}

function applySiteName(name) {
  const value = (name || "").trim().slice(0, MAX_SITE_NAME) || DEFAULT_SITE_NAME;
  document.title = value;
  if (elements.siteNameText) elements.siteNameText.textContent = value;
  localStorage.setItem(SITE_NAME_KEY, value);
}

function openSiteNameDialog() {
  if (!elements.siteNameDialog) return;
  elements.siteNameInput.value = loadSiteName();
  openSurface(elements.siteNameDialog);
  elements.siteNameInput.focus();
  elements.siteNameInput.select();
}

function closeSiteNameDialog() {
  closeSurface(elements.siteNameDialog);
}

function saveSiteNameFromDialog(event) {
  event.preventDefault();
  applySiteName(elements.siteNameInput.value);
  closeSiteNameDialog();
  scheduleCloudSave();
}

/* ---------- 偏好设置：默认分组 ---------- */

function renderDefaultCategoryOptions() {
  const select = elements.defaultCategorySelect;
  if (!select) return;

  const categories = [...new Set(shortcuts.map((item) => item.category).filter(Boolean))];
  const current = prefs.defaultCategory || "";

  select.innerHTML = "";

  const frequentOption = document.createElement("option");
  frequentOption.value = "";
  frequentOption.textContent = "★ 常用（按点击频率自动推荐）";
  select.append(frequentOption);

  const allOption = document.createElement("option");
  allOption.value = ALL_CATEGORY;
  allOption.textContent = "全部（不筛选）";
  select.append(allOption);

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.append(option);
  });

  select.value = current === ALL_CATEGORY || categories.includes(current) ? current : "";
}

function setDefaultCategory(value) {
  const category = String(value || "").slice(0, 16);
  prefs = { ...prefs, defaultCategory: category };
  savePrefs();
  selectedCategory = resolveDefaultCategory(category);
  renderShortcutArea();
}

/* ---------- 搜索结果打开方式 ---------- */

function renderSearchTarget() {
  elements.searchTargetSelect.value = getSearchTarget();
}

function openSettingsDialog() {
  closeEngineMenu();
  openSurface(elements.settingsDialog);
  elements.settingsButton.setAttribute("aria-expanded", "true");
}

/* ---------- 自定义搜索引擎 ---------- */

function createEngineRow(engine = {}) {
  const row = document.createElement("div");
  row.className = "engine-row";
  row.dataset.id = engine.id || "";

  const name = document.createElement("input");
  name.type = "text";
  name.className = "engine-row-name";
  name.maxLength = 20;
  name.placeholder = "名称，如 知乎";
  name.value = engine.name || "";

  const mark = document.createElement("input");
  mark.type = "text";
  mark.className = "engine-row-mark";
  mark.maxLength = 4;
  mark.placeholder = "图标";
  mark.value = engine.mark || "";

  const url = document.createElement("input");
  url.type = "text";
  url.inputMode = "url";
  url.className = "engine-row-url";
  url.placeholder = "https://example.com/search?q=";
  url.value = engine.url || "";

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "engine-row-remove";
  remove.setAttribute("aria-label", "删除这个搜索引擎");
  remove.textContent = "×";
  remove.addEventListener("click", () => row.remove());

  row.append(name, mark, url, remove);
  return row;
}

function openEngineDialog() {
  if (!elements.engineDialog) return;

  elements.engineRows.innerHTML = "";
  const list = customEngines.length ? customEngines : [{}];
  list.forEach((engine) => elements.engineRows.append(createEngineRow(engine)));
  openSurface(elements.engineDialog);
}

function closeEngineDialog() {
  closeSurface(elements.engineDialog);
}

function saveEnginesFromDialog(event) {
  event.preventDefault();

  const next = [];
  for (const row of elements.engineRows.querySelectorAll(".engine-row")) {
    const name = row.querySelector(".engine-row-name").value.trim();
    const mark = row.querySelector(".engine-row-mark").value.trim();
    const url = row.querySelector(".engine-row-url").value.trim();
    if (!name && !url) continue;
    if (!name || !url) {
      window.alert("每个搜索引擎都要填名称和搜索地址。");
      return;
    }
    if (!/^https?:\/\//i.test(url)) {
      window.alert("搜索地址要以 http:// 或 https:// 开头。");
      return;
    }
    next.push(normalizeEngine({ id: row.dataset.id || undefined, name, mark, url }, next.length));
  }

  customEngines = next.slice(0, 20);
  saveCustomEngines();
  renderEngines();
  closeEngineDialog();
}

function renderEngines() {
  elements.engineSelect.innerHTML = "";
  elements.engineMenu.innerHTML = "";

  const engines = getEngines();
  const savedEngine = localStorage.getItem(ENGINE_KEY) || engines[0].id;
  engines.forEach((engine) => {
    const option = document.createElement("option");
    option.value = engine.id;
    option.textContent = engine.name;
    elements.engineSelect.append(option);

    const menuButton = document.createElement("button");
    menuButton.type = "button";
    menuButton.className = `engine-option engine-${engine.id}`;
    menuButton.dataset.engine = engine.id;
    menuButton.setAttribute("role", "option");
    menuButton.innerHTML = `
      <span class="engine-mark">${engine.mark}</span>
      <span class="engine-option-copy">
        <strong>${engine.name}</strong>
        <small>${engine.url.replace(/^https?:\/\//, "").split("/")[0]}</small>
      </span>
    `;
    menuButton.addEventListener("click", () => {
      setEngine(engine.id);
      closeEngineMenu();
      elements.engineSelectButton.focus();
    });
    elements.engineMenu.append(menuButton);
  });

  motion?.staggerDropdown(elements.engineMenu, ".engine-option", 24, 7);
  renderMobileEngineStrip();
  setEngine(savedEngine);
}

function closeEngineMenu() {
  elements.searchZone.classList.remove("is-menu-open");
  elements.engineSelectWrap.classList.remove("is-open");
  elements.engineSelectButton.setAttribute("aria-expanded", "false");
}

function openEngineMenu() {
  hideSearchHistory();
  motion?.staggerDropdown(elements.engineMenu, ".engine-option", 24, 7);
  elements.searchZone.classList.add("is-menu-open");
  elements.engineSelectWrap.classList.add("is-open");
  elements.engineSelectButton.setAttribute("aria-expanded", "true");
}

function toggleEngineMenu() {
  if (elements.engineSelectWrap.classList.contains("is-open")) {
    closeEngineMenu();
  } else {
    openEngineMenu();
  }
}

function focusActiveEngineOption() {
  const activeOption = elements.engineMenu.querySelector(".engine-option.is-active");
  activeOption?.focus();
}

function setEngine(engineId) {
  const engines = getEngines();
  const fallback = engines[0].id;
  const nextId = engines.some((engine) => engine.id === engineId) ? engineId : fallback;
  const currentEngine = engines.find((engine) => engine.id === nextId) || engines[0];

  elements.engineSelect.value = nextId;
  elements.engineSelectedMark.textContent = currentEngine.mark;
  elements.engineSelectedName.textContent = currentEngine.name;
  elements.engineSelectButton.className = `engine-select-button engine-${nextId}`;
  document.documentElement.dataset.engine = nextId;
  localStorage.setItem(ENGINE_KEY, nextId);

  elements.engineMenu.querySelectorAll(".engine-option").forEach((button) => {
    const isActive = button.dataset.engine === nextId;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
  syncMobileEngineStripActive();
}

function pulseCategoryTab(category) {
  const tab = Array.from(elements.categoryTabs.querySelectorAll("button")).find(
    (btn) => btn.dataset.category === category,
  );
  if (!tab) return;
  tab.classList.remove("is-drop-accepted");
  void tab.offsetWidth;
  tab.classList.add("is-drop-accepted");
  window.setTimeout(() => tab.classList.remove("is-drop-accepted"), 460);
}

function renderCategories() {
  const categories = [
    FREQUENT_CATEGORY,
    ALL_CATEGORY,
    ...new Set(shortcuts.map((item) => item.category).filter(Boolean)),
  ];
  if (!categories.includes(selectedCategory)) selectedCategory = FREQUENT_CATEGORY;
  const touchMode = shouldUseCustomTouchLink();

  updateCategorySuggestions();
  elements.categoryTabs.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.category = category;
    if (category === FREQUENT_CATEGORY) {
      button.classList.add("tab-frequent");
      button.innerHTML =
        '<svg class="tab-frequent-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.8 9.2l6.2.9-4.5 4.4 1.1 6.2L12 17.8l-5.6 2.9 1.1-6.2L3 10.1l6.2-.9L12 3.5z" /></svg><span>常用</span>';
      button.title = "按点击频率与最近打开自动推荐（越常用越靠前）";
    } else {
      button.textContent = category;
    }
    if (!isVirtualCategory(category)) {
      button.draggable = !touchMode;
      button.title = "右键编辑名称 · 拖拽可调整顺序或拖入快捷方式";
      button.addEventListener("dragstart", (event) => {
        if (shouldUseCustomTouchLink()) {
          event.preventDefault();
          return;
        }
        draggedCategoryName = category;
        draggedShortcutId = null;
        button.classList.add("is-dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", `category:${category}`);
      });
      button.addEventListener("dragover", (event) => {
        if (draggedShortcutId) {
          const dragged = shortcuts.find((item) => item.id === draggedShortcutId);
          if (!dragged || (dragged.category || DEFAULT_CATEGORY) === category) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          elements.categoryTabs.querySelectorAll("button.is-drop-target").forEach((node) => {
            if (node !== button) node.classList.remove("is-drop-target");
          });
          button.classList.add("is-drop-target");
          return;
        }
        if (draggedCategoryName && draggedCategoryName !== category) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          const rect = button.getBoundingClientRect();
          const placeAfter = event.clientX > rect.left + rect.width / 2;
          elements.categoryTabs.querySelectorAll("button.is-drop-before, button.is-drop-after").forEach((node) => {
            if (node !== button) node.classList.remove("is-drop-before", "is-drop-after");
          });
          button.classList.toggle("is-drop-before", !placeAfter);
          button.classList.toggle("is-drop-after", placeAfter);
        }
      });
      button.addEventListener("dragleave", (event) => {
        if (event.relatedTarget instanceof Node && button.contains(event.relatedTarget)) return;
        button.classList.remove("is-drop-target", "is-drop-before", "is-drop-after");
      });
      button.addEventListener("drop", (event) => {
        if (draggedShortcutId) {
          event.preventDefault();
          event.stopPropagation();
          const id = draggedShortcutId;
          draggedShortcutId = null;
          cleanupShortcutDragState();
          moveShortcutToCategory(id, category);
          return;
        }
        if (draggedCategoryName && draggedCategoryName !== category) {
          event.preventDefault();
          event.stopPropagation();
          const rect = button.getBoundingClientRect();
          const placeAfter = event.clientX > rect.left + rect.width / 2;
          const sourceCategory = draggedCategoryName;
          draggedCategoryName = null;
          cleanupShortcutDragState();
          reorderCategory(sourceCategory, category, placeAfter);
        }
      });
      button.addEventListener("dragend", () => {
        draggedCategoryName = null;
        cleanupShortcutDragState();
      });
    }
    button.classList.toggle("is-active", category === selectedCategory);
    button.addEventListener("click", () => {
      setCategory(category);
    });
    elements.categoryTabs.append(button);
  });
  motion?.refreshStickyNav();
}

/* ---------- 分类重命名（桌面右键 / 移动端长按） ---------- */

function getCategoryShortcutCount(category) {
  return shortcuts.filter((item) => (item.category || DEFAULT_CATEGORY) === category).length;
}

function getExistingCategories() {
  return [...new Set(shortcuts.map((item) => item.category).filter(Boolean))];
}

function setCategoryRenameHint(text, tone = "") {
  if (!elements.categoryRenameHint) return;
  elements.categoryRenameHint.textContent = text;
  if (tone) {
    elements.categoryRenameHint.dataset.tone = tone;
  } else {
    delete elements.categoryRenameHint.dataset.tone;
  }
}

function updateCategoryRenameHint() {
  if (!elements.categoryRenameInput || !elements.saveCategoryRenameButton) return;
  const nextName = elements.categoryRenameInput.value.trim().slice(0, 16);
  const count = getCategoryShortcutCount(editingCategoryName);

  if (!nextName) {
    setCategoryRenameHint("请输入新的分类名称（最多 16 个字）。");
    elements.saveCategoryRenameButton.textContent = "保存";
    elements.saveCategoryRenameButton.disabled = true;
    return;
  }
  if (isVirtualCategory(nextName)) {
    setCategoryRenameHint(`「${ALL_CATEGORY}」为系统保留名称，请换一个名称。`, "danger");
    elements.saveCategoryRenameButton.textContent = "保存";
    elements.saveCategoryRenameButton.disabled = true;
    return;
  }
  if (nextName !== editingCategoryName && getExistingCategories().includes(nextName)) {
    setCategoryRenameHint(`分类「${nextName}」已存在，保存后会将当前 ${count} 个快捷方式合并到「${nextName}」。`, "warn");
    elements.saveCategoryRenameButton.textContent = "合并并保存";
    elements.saveCategoryRenameButton.disabled = false;
    return;
  }
  setCategoryRenameHint(`当前分类包含 ${count} 个快捷方式，重命名后会同步更新到云端（如已开启同步）。`);
  elements.saveCategoryRenameButton.textContent = "保存";
  elements.saveCategoryRenameButton.disabled = false;
}

function openCategoryRenameDialog(category, source = null, { isTouch = false } = {}) {
  if (!elements.categoryRenameDialog || !category || isVirtualCategory(category)) return;
  closeEngineMenu();
  hideSearchHistory();
  closeShortcutContextMenu();

  editingCategoryName = category;
  elements.categoryRenameInput.value = category;
  updateCategoryRenameHint();
  openSurface(elements.categoryRenameDialog, source || document.activeElement);

  elements.categoryRenameInput.focus({ preventScroll: true });
  if (!isTouch) {
    elements.categoryRenameInput.select();
  } else {
    const len = elements.categoryRenameInput.value.length;
    try {
      elements.categoryRenameInput.setSelectionRange(len, len);
    } catch {
      // 忽略不支持选区的输入类型
    }
  }
}

function closeCategoryRenameDialog() {
  closeSurface(elements.categoryRenameDialog);
}

function renameCategory(oldName, nextName) {
  const target = String(nextName || "").trim().slice(0, 16);
  if (!oldName || isVirtualCategory(oldName) || !target || isVirtualCategory(target) || target === oldName) {
    return false;
  }

  let changed = false;
  shortcuts.forEach((shortcut) => {
    if ((shortcut.category || DEFAULT_CATEGORY) === oldName) {
      shortcut.category = target;
      changed = true;
    }
  });

  if (selectedCategory === oldName) {
    selectedCategory = target;
  }
  if (prefs.defaultCategory === oldName) {
    prefs = { ...prefs, defaultCategory: target };
    savePrefs();
  }
  if (changed) {
    saveShortcuts();
  }

  renderShortcutArea();
  if (selectedCategory === target) {
    motion?.centerActiveTab();
  }
  return changed;
}

function saveCategoryRenameFromDialog(event) {
  event.preventDefault();
  const nextName = elements.categoryRenameInput.value.trim().slice(0, 16);
  if (!nextName) {
    setCategoryRenameHint("分类名称不能为空。", "danger");
    elements.categoryRenameInput.focus({ preventScroll: true });
    return;
  }
  if (isVirtualCategory(nextName)) {
    setCategoryRenameHint(`「${ALL_CATEGORY}」为系统保留名称，请换一个名称。`, "danger");
    elements.categoryRenameInput.focus({ preventScroll: true });
    return;
  }

  const prevName = editingCategoryName;
  if (nextName !== prevName) {
    renameCategory(prevName, nextName);
    const updatedTab = Array.from(elements.categoryTabs.querySelectorAll("button")).find(
      (btn) => btn.dataset.category === nextName,
    );
    const scene = dialogScenes.get(elements.categoryRenameDialog);
    if (scene && updatedTab) {
      scene.source = updatedTab;
      scene.opener = updatedTab;
    }
  }
  closeCategoryRenameDialog();
}

function updateCategoryTabs() {
  elements.categoryTabs.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.category === selectedCategory);
  });
}

function setCategory(category) {
  if (selectedCategory === category) return;
  selectedCategory = category;
  updateCategoryTabs();
  renderShortcuts({ animate: true });
  motion?.centerActiveTab();
  motion?.scrollToShortcutsIfStuck();
}

function updateVisibleShortcutOrder(orderedShortcuts) {
  orderedShortcuts.forEach((shortcut, index) => {
    shortcut.order = index;
  });
}

function moveShortcutInView(draggedId, targetId = null) {
  if (!draggedId || draggedId === targetId || selectedCategory === FREQUENT_CATEGORY) return;

  const ordered = getVisibleShortcuts();
  const fromIndex = ordered.findIndex((shortcut) => shortcut.id === draggedId);
  if (fromIndex < 0) return;

  const [dragged] = ordered.splice(fromIndex, 1);
  const targetIndex = targetId ? ordered.findIndex((shortcut) => shortcut.id === targetId) : -1;
  if (targetIndex < 0) {
    ordered.push(dragged);
  } else {
    const target = ordered[targetIndex];
    dragged.pinned = Boolean(target.pinned);
    ordered.splice(targetIndex, 0, dragged);
  }

  updateVisibleShortcutOrder(ordered);
  saveShortcuts();
  renderShortcutArea();
}

function toggleShortcutPin(id) {
  const shortcut = shortcuts.find((item) => item.id === id);
  if (!shortcut) return;

  shortcut.pinned = !shortcut.pinned;
  shortcut.order = getTopShortcutOrder();
  saveShortcuts();
  renderShortcutArea();
}

function moveShortcutToCategory(shortcutId, targetCategory) {
  const shortcut = shortcuts.find((item) => item.id === shortcutId);
  if (!shortcut || !targetCategory || isVirtualCategory(targetCategory)) return false;

  const prevCategory = shortcut.category || DEFAULT_CATEGORY;
  if (prevCategory === targetCategory) return false;

  const prevOrder = shortcut.order;
  const prevSelectedCategory = selectedCategory;

  shortcut.category = targetCategory;
  shortcut.order = getTopShortcutOrder();

  if (selectedCategory === prevCategory) {
    const hasRemaining = shortcuts.some((item) => (item.category || DEFAULT_CATEGORY) === prevCategory);
    if (!hasRemaining) {
      selectedCategory = targetCategory;
    }
  }

  saveShortcuts();
  renderCategories();
  renderShortcuts({ animate: true });
  renderDefaultCategoryOptions();
  if (searchPanelOpen) renderSearchHistory();
  if (mobileSearchOpen) renderMobileSearchBody();
  pulseCategoryTab(targetCategory);

  showActionToast(`已将「${shortcut.name}」移至「${targetCategory}」`, {
    undo: () => {
      const target = shortcuts.find((item) => item.id === shortcutId);
      if (!target) return;
      target.category = prevCategory;
      target.order = prevOrder;
      selectedCategory = prevSelectedCategory;
      saveShortcuts();
      renderCategories();
      renderShortcuts({ animate: true });
      renderDefaultCategoryOptions();
      if (searchPanelOpen) renderSearchHistory();
      if (mobileSearchOpen) renderMobileSearchBody();
      pulseCategoryTab(prevCategory);
    },
  });
  return true;
}

function reorderCategory(draggedCategory, targetCategory, placeAfter = false) {
  if (
    !draggedCategory ||
    !targetCategory ||
    draggedCategory === targetCategory ||
    isVirtualCategory(draggedCategory) ||
    isVirtualCategory(targetCategory)
  ) {
    return false;
  }

  const prevOrder = getExistingCategories();
  const nextOrder = [...prevOrder];
  const fromIdx = nextOrder.indexOf(draggedCategory);
  if (fromIdx < 0) return false;
  nextOrder.splice(fromIdx, 1);

  const targetIdx = nextOrder.indexOf(targetCategory);
  if (targetIdx < 0) return false;
  nextOrder.splice(placeAfter ? targetIdx + 1 : targetIdx, 0, draggedCategory);

  if (nextOrder.join("\0") === prevOrder.join("\0")) return false;

  const prevShortcutsOrder = [...shortcuts];
  const grouped = new Map(nextOrder.map((cat) => [cat, []]));
  const rest = [];
  shortcuts.forEach((item) => {
    const bucket = grouped.get(item.category);
    if (bucket) bucket.push(item);
    else rest.push(item);
  });
  shortcuts = [...nextOrder.flatMap((cat) => grouped.get(cat)), ...rest];

  saveShortcuts();
  renderCategories();
  renderDefaultCategoryOptions();
  pulseCategoryTab(draggedCategory);
  showActionToast(`已调整「${draggedCategory}」分类顺序`, {
    undo: () => {
      shortcuts = prevShortcutsOrder;
      saveShortcuts();
      renderCategories();
      renderDefaultCategoryOptions();
      pulseCategoryTab(draggedCategory);
    },
  });
  return true;
}

function cleanupShortcutDragState() {
  elements.shortcutGrid.querySelectorAll(".is-dragging, .is-drop-target").forEach((node) => {
    node.classList.remove("is-dragging", "is-drop-target");
  });
  elements.categoryTabs?.querySelectorAll("button").forEach((node) => {
    node.classList.remove("is-dragging", "is-drop-target", "is-drop-before", "is-drop-after");
  });
  elements.shortcutGrid.classList.remove("is-drag-over");
  elements.toolbar?.classList.remove("is-shortcut-dragging");
}

function getDisplayUrl(url) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/+$/, "");
    return `${host}${path}`;
  } catch {
    return url;
  }
}

function renderShortcuts({ animate = false, reveal = false } = {}) {
  closeShortcutContextMenu();
  const previous = animate && canAnimateScene() ? readShortcutScene() : null;
  // 快速切换时先记录当前视觉位置，再取消旧动画，避免过期动画跳回。
  sceneAnimations.forEach((animation) => {
    if (!animation.effect?.target?.closest("dialog")) animation.cancel();
  });
  const visibleShortcuts = getVisibleShortcuts();

  elements.shortcutGrid.innerHTML = "";
  visibleShortcuts.forEach((shortcut) => {
    const node = elements.template.content.firstElementChild.cloneNode(true);
    const link = node.querySelector(".shortcut-link");
    const icon = node.querySelector(".shortcut-icon");
    const title = node.querySelector("strong");
    const host = node.querySelector("small");
    const pinButton = node.querySelector(".pin-shortcut");
    const editButton = node.querySelector(".edit-shortcut");

    node.dataset.shortcutId = shortcut.id;
    node.draggable = !shouldUseCustomTouchLink();
    node.classList.toggle("is-pinned", Boolean(shortcut.pinned));
    syncShortcutLinkMode(link, shortcut.url);
    link.title = `${shortcut.name}\n${shortcut.url}`;
    link.draggable = false;
    link.addEventListener("click", (event) => {
      if (!link.hasAttribute("href")) {
        event.preventDefault();
        openShortcutUrl(shortcut);
        return;
      }
      recordShortcutVisit(shortcut);
    });
    link.addEventListener("keydown", (event) => {
      if (link.hasAttribute("href")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openShortcutUrl(shortcut);
      }
    });
    applyShortcutIcon(icon, shortcut);
    title.textContent = shortcut.name;
    host.textContent = getDisplayUrl(shortcut.url);
    pinButton.textContent = shortcut.pinned ? "\u2605" : "\u2606";
    pinButton.setAttribute("aria-pressed", String(Boolean(shortcut.pinned)));
    pinButton.title = shortcut.pinned ? "取消置顶" : "置顶";
    pinButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (shouldUseCustomTouchLink()) return;
      toggleShortcutPin(shortcut.id);
    });
    editButton.addEventListener("click", (event) => {
      if (shouldUseCustomTouchLink()) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      openDialog(shortcut.id);
    });
    if (shouldUseCustomTouchLink()) {
      pinButton.tabIndex = -1;
      editButton.tabIndex = -1;
      pinButton.setAttribute("aria-hidden", "true");
      editButton.setAttribute("aria-hidden", "true");
    }
    node.addEventListener("dragstart", (event) => {
      draggedShortcutId = shortcut.id;
      draggedCategoryName = null;
      node.classList.add("is-dragging");
      elements.toolbar?.classList.add("is-shortcut-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", shortcut.id);
    });
    node.addEventListener("dragover", (event) => {
      if (!draggedShortcutId || draggedShortcutId === shortcut.id || selectedCategory === FREQUENT_CATEGORY) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      node.classList.add("is-drop-target");
    });
    node.addEventListener("dragleave", () => {
      node.classList.remove("is-drop-target");
    });
    node.addEventListener("drop", (event) => {
      if (!draggedShortcutId || selectedCategory === FREQUENT_CATEGORY) return;
      event.preventDefault();
      node.classList.remove("is-drop-target");
      moveShortcutInView(draggedShortcutId, shortcut.id);
      draggedShortcutId = null;
    });
    node.addEventListener("dragend", () => {
      draggedShortcutId = null;
      cleanupShortcutDragState();
    });

    elements.shortcutGrid.append(node);
  });

  if (previous) animateShortcutScene(previous);
  if (reveal) motion?.observeRevealGroup(elements.shortcutGrid.querySelectorAll(".shortcut-card"));
  motion?.invalidateSpotlight();
}

function render() {
  renderCategories();
  renderShortcuts({ reveal: true });
  renderDefaultCategoryOptions();
}

function renderShortcutArea() {
  renderCategories();
  renderShortcuts();
  renderDefaultCategoryOptions();
  if (searchPanelOpen) renderSearchHistory();
  if (mobileSearchOpen) renderMobileSearchBody();
}

function openDialog(id = null, source = null) {
  editingId = id;
  const shortcut = shortcuts.find((item) => item.id === id);
  currentShortcutIconUrl = shortcut?.icon || "";
  setShortcutMetaStatus("");

  elements.dialogTitle.textContent = shortcut ? "编辑快捷方式" : "添加快捷方式";
  elements.nameInput.value = shortcut?.name || "";
  elements.urlInput.value = shortcut?.url || "";
  elements.categoryInput.value = shortcut?.category || (isVirtualCategory(selectedCategory) ? "" : selectedCategory);
  elements.colorInput.value = shortcut?.color || "#e8442e";
  elements.deleteButton.hidden = !shortcut;
  updateCategorySuggestions();
  openSurface(elements.dialog, source || document.activeElement);
  elements.urlInput.focus();
}

function closeDialog() {
  metadataLookupController?.abort();
  window.clearTimeout(metadataLookupTimer);
  closeSurface(elements.dialog);
}

function saveFromDialog(event) {
  event.preventDefault();
  autofillShortcutFromUrl();
  const existing = shortcuts.find((shortcut) => shortcut.id === editingId);
  const rawCategory = elements.categoryInput.value.trim().slice(0, 16);
  const data = {
    name: elements.nameInput.value.trim() || getNameFromUrl(elements.urlInput.value) || "新快捷方式",
    url: normalizeUrl(elements.urlInput.value),
    category: !rawCategory || isVirtualCategory(rawCategory) ? DEFAULT_CATEGORY : rawCategory,
    color: elements.colorInput.value,
    pinned: existing?.pinned || false,
    icon: currentShortcutIconUrl,
    order: existing?.order ?? getTopShortcutOrder(),
  };

  if (editingId) {
    shortcuts = shortcuts.map((shortcut) => (shortcut.id === editingId ? { ...shortcut, ...data } : shortcut));
  } else {
    shortcuts = [{ id: createId(), ...data }, ...shortcuts];
  }

  saveShortcuts();
  selectedCategory = data.category;
  closeDialog();
  renderShortcutArea();
}

function deleteShortcutById(id, { onBeforeRender = null } = {}) {
  if (!id) return false;
  const shortcut = shortcuts.find((item) => item.id === id);
  if (!shortcut) return false;
  const message = `确定删除「${shortcut.name}」这个快捷方式吗？`;
  if (!window.confirm(message)) return false;
  shortcuts = shortcuts.filter((item) => item.id !== id);
  saveShortcuts();
  onBeforeRender?.();
  renderShortcutArea();
  return true;
}

function deleteEditingShortcut() {
  deleteShortcutById(editingId, { onBeforeRender: closeDialog });
}

function applyDarkMode(enabled) {
  document.documentElement.dataset.theme = enabled ? "dark" : "";
  localStorage.setItem(DARK_MODE_KEY, enabled ? "1" : "0");
  elements.darkToggleButton.textContent = enabled ? "明" : "暗";
  elements.darkToggleButton.setAttribute("aria-pressed", String(enabled));
}

function initDarkMode() {
  const saved = localStorage.getItem(DARK_MODE_KEY);
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  applyDarkMode(saved === null ? Boolean(prefersDark) : saved === "1");
}

function toggleDarkMode() {
  applyDarkMode(document.documentElement.dataset.theme !== "dark");
}

function submitSearch(event) {
  event.preventDefault();
  if (searchPanelOpen && searchActiveIndex >= 0) {
    const options = elements.searchHistory.querySelectorAll("[data-search-option]");
    const active = options[searchActiveIndex];
    if (active) {
      active.click();
      return;
    }
  }
  runSearch(elements.searchInput.value);
}

function exportShortcuts() {
  const blob = new Blob([JSON.stringify(shortcuts, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "shortcuts.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importShortcuts(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed)) throw new Error("Invalid shortcuts file");
      shortcuts = parsed
        .filter((item) => item.name && item.url)
        .map((item, index) => normalizeShortcut(item, index));
      saveShortcuts();
      selectedCategory = ALL_CATEGORY;
      renderShortcutArea();
      if (elements.settingsDialog?.open) closeSurface(elements.settingsDialog);
    } catch {
      alert("导入失败，请选择正确的 JSON 文件。");
    } finally {
      elements.importInput.value = "";
    }
  });
  reader.readAsText(file);
}

elements.searchForm.addEventListener("submit", submitSearch);
elements.engineSelect.addEventListener("change", (event) => setEngine(event.target.value));
elements.engineSelectButton.addEventListener("click", toggleEngineMenu);
elements.engineSelectButton.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown") return;
  event.preventDefault();
  openEngineMenu();
  focusActiveEngineOption();
});
elements.engineMenu.addEventListener("keydown", (event) => {
  const options = Array.from(elements.engineMenu.querySelectorAll(".engine-option"));
  const currentIndex = options.indexOf(document.activeElement);
  if (event.key === "Escape") {
    event.preventDefault();
    closeEngineMenu();
    elements.engineSelectButton.focus();
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = currentIndex < 0 ? 0 : (currentIndex + step + options.length) % options.length;
    options[nextIndex]?.focus();
  }
  if (event.key === "Home") {
    event.preventDefault();
    options[0]?.focus();
  }
  if (event.key === "End") {
    event.preventDefault();
    options[options.length - 1]?.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!elements.engineSelectWrap.contains(event.target)) closeEngineMenu();
});
elements.addButton.addEventListener("click", () => openDialog());
elements.closeDialogButton.addEventListener("click", closeDialog);
elements.cancelDialogButton.addEventListener("click", closeDialog);
elements.urlInput.addEventListener("blur", () => {
  autofillShortcutFromUrl();
  lookupShortcutMetadata({ silent: true });
});
elements.urlInput.addEventListener("input", () => {
  const value = elements.urlInput.value.trim();
  currentShortcutIconUrl = "";
  setShortcutMetaStatus("");
  if (!elements.nameInput.value.trim() && looksLikeUrl(value)) autofillShortcutFromUrl();
  if (looksLikeUrl(value)) scheduleShortcutMetadataLookup();
});
elements.metadataButton.addEventListener("click", () => lookupShortcutMetadata({ force: true }));
elements.autoColorButton.addEventListener("click", () => autofillShortcutFromUrl({ forceColor: true }));
elements.shortcutForm.addEventListener("submit", saveFromDialog);
elements.deleteButton.addEventListener("click", deleteEditingShortcut);
elements.exportButton.addEventListener("click", exportShortcuts);
elements.importInput.addEventListener("change", importShortcuts);
elements.searchInputWrap.addEventListener(
  "pointerdown",
  (event) => {
    lastSearchPanelPointerType = event.pointerType || "mouse";
  },
  true,
);
elements.searchInput.addEventListener("pointerdown", () => {
  if (shouldUseCustomTouchLink()) return;
  closeEngineMenu();
  searchPanelOpen = true;
});
elements.searchInput.addEventListener("focus", () => {
  if (shouldUseCustomTouchLink()) return;
  closeEngineMenu();
  searchPanelOpen = true;
  renderSearchHistory();
});
elements.searchInput.addEventListener("click", () => {
  if (shouldUseCustomTouchLink()) {
    openMobileSearch({ focusInput: true });
    return;
  }
  closeEngineMenu();
  searchPanelOpen = true;
  renderSearchHistory();
});
elements.stickySearchButton?.addEventListener(
  "click",
  (event) => {
    if (!shouldUseCustomTouchLink()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openMobileSearch({ focusInput: true });
  },
  true,
);
elements.mobileSearchBack?.addEventListener("click", closeMobileSearch);
elements.mobileSearchBody?.addEventListener("scroll", syncMobileSearchScrollBlur, { passive: true });
elements.mobileEngineStrip?.addEventListener("mousedown", (event) => {
  event.preventDefault();
  event.stopPropagation();
});
elements.mobileSearchInput?.addEventListener("input", () => {
  elements.searchInput.value = elements.mobileSearchInput.value;
  syncSearchInputState();
  renderMobileSearchBody();
});
elements.mobileSearchClear?.addEventListener("click", (event) => {
  event.preventDefault();
  elements.mobileSearchInput.value = "";
  elements.searchInput.value = "";
  syncSearchInputState();
  renderMobileSearchBody();
  elements.mobileSearchInput.focus({ preventScroll: true });
});
elements.mobileSearchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = elements.mobileSearchInput.value.trim();
  if (!value) return;
  elements.searchInput.value = value;
  syncSearchInputState();
  closeMobileSearch();
  runSearch(value);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileSearchOpen) {
    event.preventDefault();
    closeMobileSearch();
  }
});
elements.searchInput.addEventListener("input", () => {
  closeEngineMenu();
  searchPanelOpen = true;
  renderSearchHistory();
});
elements.searchInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    if (!searchPanelOpen) {
      searchPanelOpen = true;
      renderSearchHistory();
    }
    const options = Array.from(elements.searchHistory.querySelectorAll("[data-search-option]"));
    if (!options.length) return;
    event.preventDefault();
    if (event.key === "ArrowDown") {
      searchActiveIndex = searchActiveIndex < options.length - 1 ? searchActiveIndex + 1 : 0;
    } else {
      searchActiveIndex = searchActiveIndex > 0 ? searchActiveIndex - 1 : options.length - 1;
    }
    updateSearchOptionHighlight();
    return;
  }
  if (event.key === "Escape") {
    if (searchPanelOpen) {
      event.preventDefault();
      hideSearchHistory();
    } else if (elements.searchInput.value) {
      event.preventDefault();
      elements.searchInput.value = "";
      syncSearchInputState();
    }
  }
});
elements.searchInput.addEventListener("blur", (event) => {
  if (Date.now() < suppressSearchBlurUntil || shouldUseCustomTouchLink()) return;
  if (event.relatedTarget instanceof Node && elements.searchInputWrap.contains(event.relatedTarget)) return;
  scheduleSearchHistoryHide();
});
elements.searchClearButton?.addEventListener("mousedown", (event) => {
  if (lastSearchPanelPointerType === "mouse") event.preventDefault();
});
elements.searchClearButton?.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  const isTouch = shouldUseCustomTouchLink() || lastSearchPanelPointerType !== "mouse";
  const wasFocused = document.activeElement === elements.searchInput;
  elements.searchInput.value = "";
  syncSearchInputState();
  if (searchPanelOpen) renderSearchHistory();
  if (wasFocused && !isTouch) {
    elements.searchInput.focus();
  }
});
document.addEventListener(
  "pointerdown",
  (event) => {
    if (!searchPanelOpen) return;
    if (event.target instanceof Node && elements.searchInputWrap.contains(event.target)) return;
    hideSearchHistory();
  },
  true,
);
window.addEventListener("resize", () => {
  updateSearchPanelMaxHeight();
  syncMobileSearchViewport();
}, { passive: true });
window.addEventListener("scroll", updateSearchPanelMaxHeight, { passive: true });
window.visualViewport?.addEventListener("resize", () => {
  updateSearchPanelMaxHeight();
  syncMobileSearchViewport();
}, { passive: true });
window.visualViewport?.addEventListener("scroll", () => {
  updateSearchPanelMaxHeight();
  syncMobileSearchViewport();
}, { passive: true });
elements.darkToggleButton.addEventListener("click", toggleDarkMode);
elements.shortcutGrid.addEventListener("dragover", (event) => {
  if (!draggedShortcutId || selectedCategory === FREQUENT_CATEGORY) return;
  event.preventDefault();
  elements.shortcutGrid.classList.add("is-drag-over");
});
elements.shortcutGrid.addEventListener("dragleave", (event) => {
  if (!elements.shortcutGrid.contains(event.relatedTarget)) {
    elements.shortcutGrid.classList.remove("is-drag-over");
  }
});
elements.shortcutGrid.addEventListener("drop", (event) => {
  if (!draggedShortcutId || selectedCategory === FREQUENT_CATEGORY || event.target.closest(".shortcut-card")) return;
  event.preventDefault();
  moveShortcutInView(draggedShortcutId);
  draggedShortcutId = null;
  cleanupShortcutDragState();
});
elements.categoryTabs?.addEventListener("dragover", (event) => {
  if (!draggedShortcutId && !draggedCategoryName) return;
  const rect = elements.categoryTabs.getBoundingClientRect();
  const edgeZone = 44;
  if (event.clientX < rect.left + edgeZone) {
    elements.categoryTabs.scrollLeft -= 12;
  } else if (event.clientX > rect.right - edgeZone) {
    elements.categoryTabs.scrollLeft += 12;
  }
});
elements.categoryInput?.addEventListener("input", syncShortcutCategoryChipsActive);
elements.actionToastSecondary?.addEventListener("click", () => {
  const handler = toastSecondaryHandler;
  hideActionToast();
  handler?.();
});
elements.actionToastUndo?.addEventListener("click", () => {
  const handler = toastUndoHandler;
  hideActionToast();
  handler?.();
});
elements.syncEnableButton.addEventListener("click", () => pullCloudData({ createIfMissing: true }));
elements.syncPullButton.addEventListener("click", () => pullCloudData());
elements.syncKeyVisibleToggle.addEventListener("change", () => {
  elements.syncKeyInput.type = elements.syncKeyVisibleToggle.checked ? "text" : "password";
});
elements.siteNameButton.addEventListener("click", openSiteNameDialog);
elements.siteNameForm.addEventListener("submit", saveSiteNameFromDialog);
elements.closeSiteNameDialogButton.addEventListener("click", closeSiteNameDialog);
elements.cancelSiteNameDialogButton.addEventListener("click", closeSiteNameDialog);
elements.resetSiteNameButton.addEventListener("click", () => {
  elements.siteNameInput.value = DEFAULT_SITE_NAME;
  elements.siteNameInput.focus();
});
elements.categoryRenameForm?.addEventListener("submit", saveCategoryRenameFromDialog);
elements.categoryRenameInput?.addEventListener("input", updateCategoryRenameHint);
elements.closeCategoryRenameDialogButton?.addEventListener("click", closeCategoryRenameDialog);
elements.cancelCategoryRenameDialogButton?.addEventListener("click", closeCategoryRenameDialog);
elements.categoryRenameDialog?.addEventListener("close", () => {
  editingCategoryName = "";
});
elements.defaultCategorySelect.addEventListener("change", (event) => {
  setDefaultCategory(event.target.value);
});
elements.searchTargetSelect.addEventListener("change", (event) => setSearchTarget(event.target.value));
elements.settingsButton.addEventListener("click", openSettingsDialog);
elements.closeSettingsDialogButton.addEventListener("click", () => closeSurface(elements.settingsDialog));
elements.manageEnginesButton.addEventListener("click", openEngineDialog);
elements.engineForm.addEventListener("submit", saveEnginesFromDialog);
elements.addEngineRowButton.addEventListener("click", () => {
  elements.engineRows.append(createEngineRow());
});
elements.closeEngineDialogButton.addEventListener("click", closeEngineDialog);
elements.cancelEngineDialogButton.addEventListener("click", closeEngineDialog);

/* ---------- 快捷方式操作菜单（桌面右键 / 移动端长按） ---------- */

async function copyTextToClipboard(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // 回退到临时 textarea 复制
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.append(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  textarea.remove();
  return ok;
}

function cancelLongPress() {
  window.clearTimeout(longPressTimer);
  window.clearTimeout(longPressVisualTimer);
  longPressTimer = null;
  longPressVisualTimer = null;
  if (longPressState?.card) {
    longPressState.card.classList.remove("is-long-pressing");
  }
  longPressState = null;
}

function cancelCategoryLongPress() {
  window.clearTimeout(categoryLongPressTimer);
  window.clearTimeout(categoryLongPressVisualTimer);
  categoryLongPressTimer = null;
  categoryLongPressVisualTimer = null;
  if (categoryLongPressState?.button) {
    categoryLongPressState.button.classList.remove("is-long-pressing");
  }
  categoryLongPressState = null;
}

function armTouchLongPressReleaseGuard(pointerId = null) {
  lastLongPressAt = Date.now();
  activeLongPressPointerId = pointerId;
  awaitingLongPressRelease = pointerId !== null;
  suppressNextTouchEnd = true;
  suppressNextShortcutClickUntil = Date.now() + 1200;
  backdropPointerDown = false;
}

function isShortcutContextMenuOpen() {
  return Boolean(elements.shortcutContextMenu?.classList.contains("is-open"));
}

function closeShortcutContextMenu({ restoreFocus = false } = {}) {
  const menu = elements.shortcutContextMenu;
  if (!menu) return;
  const prevCard = contextCardNode;
  window.clearTimeout(contextCopyTimer);
  contextCopyTimer = null;
  backdropPointerDown = false;
  menu.classList.remove("is-open");
  menu.setAttribute("aria-hidden", "true");
  menu.setAttribute("inert", "");
  elements.shortcutMenuBackdrop?.classList.remove("is-open");
  prevCard?.classList.remove("is-context-active");
  contextShortcutId = null;
  contextCardNode = null;
  if (restoreFocus && prevCard?.isConnected) {
    prevCard.querySelector(".shortcut-link")?.focus({ preventScroll: true });
  }
}

function openShortcutContextMenu(shortcutId, { x = 0, y = 0, mode = "context", card = null } = {}) {
  const menu = elements.shortcutContextMenu;
  const shortcut = shortcuts.find((item) => item.id === shortcutId);
  if (!menu || !shortcut) return;

  closeEngineMenu();
  hideSearchHistory();
  window.clearTimeout(contextCopyTimer);
  contextCopyTimer = null;
  backdropPointerDown = false;

  contextCardNode?.classList.remove("is-context-active");
  contextShortcutId = shortcut.id;
  contextCardNode = card || elements.shortcutGrid.querySelector(`[data-shortcut-id="${CSS.escape(shortcut.id)}"]`);
  contextCardNode?.classList.add("is-context-active");

  elements.shortcutMenuName.textContent = shortcut.name;
  elements.shortcutMenuCategory.textContent = shortcut.category || DEFAULT_CATEGORY;
  elements.shortcutMenuUrl.textContent = shortcut.url;
  elements.shortcutMenuUrl.title = shortcut.url;
  elements.shortcutMenuCopyButton.textContent = "复制";
  elements.shortcutMenuCopyButton.classList.remove("is-copied");
  elements.shortcutMenuPinLabel.textContent = shortcut.pinned ? "取消收藏" : "收藏置顶";
  elements.shortcutMenuPinButton.classList.toggle("is-pinned", Boolean(shortcut.pinned));

  const useSheet = mode === "sheet" || compactMotion.matches;
  menu.classList.remove("is-open");
  menu.classList.toggle("is-sheet", useSheet);
  elements.shortcutMenuBackdrop?.classList.toggle("is-open", useSheet);
  menu.removeAttribute("inert");
  menu.setAttribute("aria-hidden", "false");

  if (!useSheet) {
    const pad = 12;
    const width = menu.offsetWidth || 312;
    const height = menu.offsetHeight || 308;
    const flipX = x + width + pad > window.innerWidth;
    const flipY = y + height + pad > window.innerHeight;
    const left = Math.max(pad, Math.min(flipX ? x - width : x, window.innerWidth - width - pad));
    const top = Math.max(pad, Math.min(flipY ? y - height : y, window.innerHeight - height - pad));
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.setProperty("--menu-origin", `${flipY ? "bottom" : "top"} ${flipX ? "right" : "left"}`);
  } else {
    menu.style.removeProperty("left");
    menu.style.removeProperty("top");
    menu.style.removeProperty("--menu-origin");
  }

  void menu.offsetWidth;
  menu.classList.add("is-open");
}

function initShortcutContextMenu() {
  const menu = elements.shortcutContextMenu;
  if (!menu) return;

  // 捕获阶段优先拦截卡片上的原生 contextmenu（覆盖桌面右键与安卓/移动端浏览器长按菜单）
  document.addEventListener(
    "contextmenu",
    (event) => {
      // 长按刚唤起底部弹层后，移动端浏览器常在 500ms 左右延迟补发原生 contextmenu
      //（此时手指下方已是遮罩层或弹层本身）；必须直接拦截，避免误判定为“在外部右键”而立刻收起弹层。
      if (awaitingLongPressRelease || Date.now() - lastLongPressAt < 900) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      if (isShortcutContextMenuOpen() && menu.classList.contains("is-sheet")) {
        if (target && (target === elements.shortcutMenuBackdrop || (menu.contains(target) && !target.closest(".shortcut-menu-url")))) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }

      const categoryTab = target ? target.closest("button[data-category]") : null;
      if (categoryTab && elements.categoryTabs?.contains(categoryTab)) {
        const category = categoryTab.dataset.category;
        if (category && !isVirtualCategory(category)) {
          event.preventDefault();
          event.stopPropagation();
          const activePointerId = categoryLongPressState?.pointerId ?? longPressState?.pointerId ?? null;
          cancelLongPress();
          cancelCategoryLongPress();
          const isTouchInput =
            event.pointerType === "touch" ||
            event.pointerType === "pen" ||
            Boolean(event.sourceCapabilities?.firesTouchEvents) ||
            activePointerId !== null ||
            touchPrimary.matches;
          if (isTouchInput) {
            armTouchLongPressReleaseGuard(activePointerId);
          }
          openCategoryRenameDialog(category, categoryTab, { isTouch: isTouchInput });
          return;
        }
        if (touchPrimary.matches) {
          event.preventDefault();
          event.stopPropagation();
        }
        if (isShortcutContextMenuOpen()) closeShortcutContextMenu();
        return;
      }

      const card = target ? target.closest(".shortcut-card") : null;
      if (!card || !elements.shortcutGrid.contains(card)) {
        if (isShortcutContextMenuOpen()) closeShortcutContextMenu();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      const activePointerId = longPressState?.pointerId ?? null;
      cancelLongPress();
      const isTouchInput =
        event.pointerType === "touch" ||
        event.pointerType === "pen" ||
        Boolean(event.sourceCapabilities?.firesTouchEvents) ||
        activePointerId !== null ||
        touchPrimary.matches;
      const useSheetMode = isTouchInput || shouldUseCustomTouchLink();
      if (isTouchInput) {
        armTouchLongPressReleaseGuard(activePointerId);
      }
      openShortcutContextMenu(card.dataset.shortcutId, {
        x: event.clientX,
        y: event.clientY,
        mode: useSheetMode ? "sheet" : "context",
        card,
      });
    },
    true,
  );

  // 阻止长按在卡片内部触发文本选中或移动端拖拽
  elements.shortcutGrid.addEventListener("selectstart", (event) => {
    if (event.target instanceof Element && event.target.closest(".shortcut-card")) {
      event.preventDefault();
    }
  });
  elements.shortcutGrid.addEventListener("dragstart", (event) => {
    if (shouldUseCustomTouchLink()) {
      event.preventDefault();
    }
  }, true);

  // 移动端长按手势（仅 touch / pen，不影响桌面拖拽排序）
  elements.shortcutGrid.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.pointerType === "mouse") return;
      if (event.target instanceof Element && event.target.closest(".pin-shortcut, .edit-shortcut")) return;
      const card = event.target instanceof Element ? event.target.closest(".shortcut-card") : null;
      if (!card) return;

      // 混合触屏笔记本首次用手指按住时，立即剥离 href 防止浏览器弹出原生链接菜单
      const link = card.querySelector(".shortcut-link");
      if (link?.hasAttribute("href")) {
        link.removeAttribute("href");
        link.setAttribute("role", "link");
        link.tabIndex = 0;
      }

      cancelLongPress();
      const state = {
        card,
        id: card.dataset.shortcutId,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
      };
      longPressState = state;

      longPressVisualTimer = window.setTimeout(() => {
        if (longPressState === state) state.card.classList.add("is-long-pressing");
      }, 110);

      longPressTimer = window.setTimeout(() => {
        if (longPressState !== state) return;
        cancelLongPress();
        window.getSelection?.()?.removeAllRanges?.();
        armTouchLongPressReleaseGuard(state.pointerId);
        navigator.vibrate?.(12);
        openShortcutContextMenu(state.id, {
          x: state.startX,
          y: state.startY,
          mode: "sheet",
          card: state.card,
        });
      }, 400);
    },
    { passive: true },
  );

  elements.shortcutGrid.addEventListener(
    "pointermove",
    (event) => {
      if (!longPressState || event.pointerId !== longPressState.pointerId) return;
      if (Math.hypot(event.clientX - longPressState.startX, event.clientY - longPressState.startY) > 10) {
        cancelLongPress();
      }
    },
    { passive: true },
  );

  // 分类标签移动端长按编辑（横向滑动分类条时立即取消，避免误触）
  elements.categoryTabs?.addEventListener("selectstart", (event) => {
    event.preventDefault();
  });
  elements.categoryTabs?.addEventListener("scroll", cancelCategoryLongPress, { passive: true });
  elements.categoryTabs?.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.pointerType === "mouse") return;
      const tab = event.target instanceof Element ? event.target.closest("button[data-category]") : null;
      if (!tab || !tab.dataset.category || isVirtualCategory(tab.dataset.category)) return;

      cancelCategoryLongPress();
      const state = {
        button: tab,
        category: tab.dataset.category,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
      };
      categoryLongPressState = state;

      categoryLongPressVisualTimer = window.setTimeout(() => {
        if (categoryLongPressState === state) state.button.classList.add("is-long-pressing");
      }, 110);

      categoryLongPressTimer = window.setTimeout(() => {
        if (categoryLongPressState !== state) return;
        cancelCategoryLongPress();
        window.getSelection?.()?.removeAllRanges?.();
        armTouchLongPressReleaseGuard(state.pointerId);
        navigator.vibrate?.(12);
        openCategoryRenameDialog(state.category, state.button, { isTouch: true });
      }, 400);
    },
    { passive: true },
  );
  elements.categoryTabs?.addEventListener(
    "pointermove",
    (event) => {
      if (!categoryLongPressState || event.pointerId !== categoryLongPressState.pointerId) return;
      if (Math.hypot(event.clientX - categoryLongPressState.startX, event.clientY - categoryLongPressState.startY) > 10) {
        cancelCategoryLongPress();
      }
    },
    { passive: true },
  );

  // 新的主指针按下代表用户的下一次主动点击：立刻解除上一次长按松手的拦截窗口，确保弹窗按钮与遮罩首击即响应
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary) return;
      if (awaitingLongPressRelease && event.pointerId === activeLongPressPointerId) return;
      awaitingLongPressRelease = false;
      activeLongPressPointerId = null;
      suppressNextShortcutClickUntil = 0;
      suppressNextTouchEnd = false;
    },
    true,
  );

  const stopLongPressOnEnd = (event) => {
    if (longPressState && (event.pointerId === undefined || event.pointerId === longPressState.pointerId)) {
      cancelLongPress();
    }
    if (categoryLongPressState && (event.pointerId === undefined || event.pointerId === categoryLongPressState.pointerId)) {
      cancelCategoryLongPress();
    }
    if (awaitingLongPressRelease && (activeLongPressPointerId === null || event.pointerId === activeLongPressPointerId)) {
      awaitingLongPressRelease = false;
      activeLongPressPointerId = null;
      suppressNextShortcutClickUntil = Date.now() + 500;
    }
  };
  document.addEventListener("pointerup", stopLongPressOnEnd, { passive: true, capture: true });
  document.addEventListener("pointercancel", stopLongPressOnEnd, { passive: true, capture: true });

  // 阻止长按松手时移动端浏览器在遮罩层或弹层按钮上补发兼容 mouse/click 事件
  document.addEventListener(
    "touchend",
    (event) => {
      if (!suppressNextTouchEnd || event.touches.length > 0) return;
      suppressNextTouchEnd = false;
      awaitingLongPressRelease = false;
      activeLongPressPointerId = null;
      suppressNextShortcutClickUntil = Date.now() + 500;
      if (event.cancelable) {
        event.preventDefault();
      }
    },
    { passive: false, capture: true },
  );
  document.addEventListener(
    "touchcancel",
    (event) => {
      if (event.touches.length > 0) return;
      if (suppressNextTouchEnd || awaitingLongPressRelease) {
        suppressNextTouchEnd = false;
        awaitingLongPressRelease = false;
        activeLongPressPointerId = null;
        suppressNextShortcutClickUntil = Date.now() + 500;
      }
    },
    { passive: true, capture: true },
  );
  window.addEventListener("blur", () => {
    cancelLongPress();
    cancelCategoryLongPress();
    awaitingLongPressRelease = false;
    activeLongPressPointerId = null;
    suppressNextTouchEnd = false;
    backdropPointerDown = false;
  });

  // 长按触发后全局拦截松手附带的幽灵 click，避免击中遮罩层（立刻收起）、抽屉按钮或下方卡片链接
  document.addEventListener(
    "click",
    (event) => {
      if (awaitingLongPressRelease || Date.now() < suppressNextShortcutClickUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!awaitingLongPressRelease) {
          suppressNextShortcutClickUntil = 0;
        }
      }
    },
    true,
  );

  // 菜单内部按钮动作
  elements.shortcutMenuPinButton.addEventListener("click", () => {
    const id = contextShortcutId;
    closeShortcutContextMenu();
    if (id) toggleShortcutPin(id);
  });

  elements.shortcutMenuEditButton.addEventListener("click", () => {
    const id = contextShortcutId;
    const source = contextCardNode;
    closeShortcutContextMenu();
    if (id) openDialog(id, source);
  });

  elements.shortcutMenuOpenButton.addEventListener("click", () => {
    const shortcut = shortcuts.find((item) => item.id === contextShortcutId);
    closeShortcutContextMenu();
    if (!shortcut) return;
    openShortcutUrl(shortcut);
  });

  elements.shortcutMenuDeleteButton?.addEventListener("click", () => {
    const id = contextShortcutId;
    closeShortcutContextMenu();
    if (id) deleteShortcutById(id);
  });

  elements.shortcutMenuCopyButton.addEventListener("click", async () => {
    const shortcut = shortcuts.find((item) => item.id === contextShortcutId);
    if (!shortcut) return;
    const copied = await copyTextToClipboard(shortcut.url);
    elements.shortcutMenuCopyButton.textContent = copied ? "已复制" : "复制失败";
    elements.shortcutMenuCopyButton.classList.toggle("is-copied", copied);
    window.clearTimeout(contextCopyTimer);
    contextCopyTimer = window.setTimeout(() => {
      elements.shortcutMenuCopyButton.textContent = "复制";
      elements.shortcutMenuCopyButton.classList.remove("is-copied");
    }, 1200);
  });

  elements.shortcutMenuCancelButton.addEventListener("click", () => closeShortcutContextMenu());
  elements.shortcutMenuBackdrop?.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.target !== elements.shortcutMenuBackdrop) return;
    if (awaitingLongPressRelease) return;
    backdropPointerDown = true;
  });
  elements.shortcutMenuBackdrop?.addEventListener("pointercancel", () => {
    backdropPointerDown = false;
  });
  elements.shortcutMenuBackdrop?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!backdropPointerDown) return;
    backdropPointerDown = false;
    closeShortcutContextMenu();
  });

  document.addEventListener("pointerdown", (event) => {
    if (!isShortcutContextMenuOpen() || menu.classList.contains("is-sheet")) return;
    if (event.target instanceof Element && (menu.contains(event.target) || event.target === elements.shortcutMenuBackdrop)) return;
    closeShortcutContextMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (!isShortcutContextMenuOpen()) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeShortcutContextMenu({ restoreFocus: true });
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      const items = Array.from(menu.querySelectorAll("[role='menuitem']"));
      if (!items.length) return;
      event.preventDefault();
      const idx = items.indexOf(document.activeElement);
      if (event.key === "Home") {
        items[0].focus();
      } else if (event.key === "End") {
        items[items.length - 1].focus();
      } else {
        const step = event.key === "ArrowDown" ? 1 : -1;
        items[idx < 0 ? 0 : (idx + step + items.length) % items.length].focus();
      }
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      cancelLongPress();
      cancelCategoryLongPress();
      if (isShortcutContextMenuOpen() && !menu.classList.contains("is-sheet")) {
        closeShortcutContextMenu();
      }
    },
    { passive: true },
  );

  window.addEventListener(
    "resize",
    () => {
      if (isShortcutContextMenuOpen() && !menu.classList.contains("is-sheet")) {
        closeShortcutContextMenu();
      }
    },
    { passive: true },
  );
  const syncAllShortcutCards = () => {
    syncMobileSearchTrigger();
    const touchMode = shouldUseCustomTouchLink();
    elements.categoryTabs?.querySelectorAll("button[data-category]").forEach((btn) => {
      btn.draggable = !touchMode && !isVirtualCategory(btn.dataset.category);
    });
    elements.shortcutGrid.querySelectorAll(".shortcut-card").forEach((node) => {
      node.draggable = !touchMode;
      const link = node.querySelector(".shortcut-link");
      const url = link?.dataset.href;
      if (link && url) syncShortcutLinkMode(link, url);
      node.querySelectorAll(".pin-shortcut, .edit-shortcut").forEach((btn) => {
        if (touchMode) {
          btn.tabIndex = -1;
          btn.setAttribute("aria-hidden", "true");
        } else {
          btn.removeAttribute("tabindex");
          btn.removeAttribute("aria-hidden");
        }
      });
    });
  };
  compactMotion.addEventListener("change", syncAllShortcutCards);
  touchPrimary.addEventListener("change", syncAllShortcutCards);
}

motion = initMotion();
initShortcutContextMenu();

applySiteName(loadSiteName());
renderSearchTarget();
scheduleClock();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) scheduleClock();
});
initDarkMode();
renderEngines();
render();
syncMobileSearchTrigger();
syncSearchInputState();
renderSearchHistory();
initSync();

initDashboard({ openSurface });
initAiOrganizer({ getShortcuts: () => shortcuts, applyShortcuts: list => { shortcuts = list; selectedCategory = ALL_CATEGORY; saveShortcuts(); renderShortcutArea(); }, openSurface, closeSurface });
document.querySelectorAll("[data-close-dialog]").forEach(button => button.addEventListener("click", () => closeSurface(button.closest("dialog"))));
