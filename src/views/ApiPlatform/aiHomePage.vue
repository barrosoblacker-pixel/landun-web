<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { WarnTriangleFilled } from '@element-plus/icons-vue';
import { usePermissionStore } from '@/store/permissionStore';
import { useUserStore } from '@/store/userStore';
import { getAccountHabit, recordPageView } from '@/data/account';
import PlatformSidebar from './components/PlatformSidebar.vue';
import AppPlatformHeader from './components/AppPlatformHeader.vue';
import { platformTabs } from './components/data';

const ChatWorkspace = defineAsyncComponent(() => import('./components/ChatWorkspace.vue'));
const SafeClawWorkspace = defineAsyncComponent(() => import('./components/SafeClawWorkspace.vue'));
const MyAppsPanel = defineAsyncComponent(() => import('./components/MyAppsPanel.vue'));
const FileManager = defineAsyncComponent(() => import('./components/FileManager.vue'));

const route = useRoute();
const router = useRouter();
const activeTab = ref('chat');
const selectedCapability = shallowRef(null);
const capabilityOptions = shallowRef([]);
const sidebarHistoryPanel = shallowRef(null);
const hasAppliedDefaultTab = ref(false);
const hasUserSelectedPlatformTab = ref(false);
const isPageBooting = ref(true);
const isAppWebView = ref(false);
const isHarmonyAppWebView = ref(false);
const appSafeTop = ref('28px');
const themeMode = ref('day');
const userStore = useUserStore();
const { permissions } = storeToRefs(usePermissionStore());
let cleanupAppWebViewScrollLock = null;
const AI_PLATFORM_THEME_HABIT_KEYS = {
  pc: 'aiPlatformThemePc',
  app: 'aiPlatformThemeApp',
};

const HAZARD_CAPABILITY = {
  id: 'hazard-ident',
  title: '隐患识别',
  icon: WarnTriangleFilled,
  color: '#16a34a',
  mode: 'classify',
};

const TAB_PERMISSION_MAP = {
  safeClaw: 'system:safeClaw',
  capabilities: 'ai:fileManage',
  files: 'ai:fileManage',
};
const PC_PLATFORM_TAB_QUERY_KEY = 'tab';
const PLATFORM_TAB_ORDER = ['safeClaw', 'chat', 'capabilities', 'files', 'apps'];

const allowedTabs = computed(() => {
  const permissionCodes = Array.isArray(permissions.value) ? permissions.value : [];

  return platformTabs
    .filter((tab) => {
      const permissionCode = TAB_PERMISSION_MAP[tab.key];
      return !permissionCode || permissionCodes.includes(permissionCode);
    })
    .sort((a, b) => PLATFORM_TAB_ORDER.indexOf(a.key) - PLATFORM_TAB_ORDER.indexOf(b.key));
});

const sidebarActiveTab = computed({
  get: () => activeTab.value,
  set: (tab) => {
    hasUserSelectedPlatformTab.value = true;
    switchPlatformTab(tab);
  },
});

syncAppWebViewSafeArea();

onMounted(() => {
  syncAppWebViewSafeArea();
  applyThemeModeClass(themeMode.value);
  syncThemeMode();
  cleanupAppWebViewScrollLock = installAppWebViewScrollLock();
  window.setTimeout(() => {
    isPageBooting.value = false;
  }, 520);
});

onBeforeUnmount(() => {
  cleanupAppWebViewScrollLock?.();
  applyThemeModeClass('day');
});

watch(themeMode, applyThemeModeClass, { immediate: true });

// 权限变化时同步当前视图，避免手动停留在无权限模块。
watch(
  allowedTabs,
  (tabs) => {
    const requestedPcTab = getRequestedPcRouteTab(tabs);
    const defaultTab = getDefaultPlatformTab(tabs);
    if (!hasAppliedDefaultTab.value) {
      hasAppliedDefaultTab.value = true;
      switchPlatformTab(requestedPcTab || defaultTab, { skipRouteSync: true });
      return;
    }
    if (requestedPcTab && requestedPcTab !== activeTab.value) {
      switchPlatformTab(requestedPcTab, { skipRouteSync: true });
      return;
    }
    if (!hasUserSelectedPlatformTab.value && !requestedPcTab && activeTab.value === 'chat' && defaultTab !== 'chat') {
      switchPlatformTab(defaultTab, { skipRouteSync: true });
      return;
    }
    if (!tabs.some((tab) => tab.key === activeTab.value)) {
      switchPlatformTab(defaultTab);
    }
  },
  { immediate: true }
);

watch(
  () => route.query[PC_PLATFORM_TAB_QUERY_KEY],
  () => {
    const requestedPcTab = getRequestedPcRouteTab(allowedTabs.value);
    if (requestedPcTab && requestedPcTab !== activeTab.value) {
      switchPlatformTab(requestedPcTab, { skipRouteSync: true });
    }
  }
);
//设置app视图安全距离
function syncAppWebViewSafeArea() {
  const sourceType = String(route.query.sourceType || '');
  const isAppSource = sourceType === 'App' || sourceType === 'App_harmony';
  const storedAppFlag = window.sessionStorage?.getItem('isZhiJiH5') === 'true';
  const userAgent = window.navigator?.userAgent || '';
  const hasAppRuntimeSignal = typeof window.plus !== 'undefined' || /Html5Plus|DCloud|uni-app/i.test(userAgent);
  const canUseStoredAppFlag = storedAppFlag && (hasAppRuntimeSignal || window.innerWidth < 960);
  isAppWebView.value = isAppSource || hasAppRuntimeSignal || canUseStoredAppFlag;
  isHarmonyAppWebView.value = sourceType === 'App_harmony';
  if (isAppWebView.value) window.sessionStorage?.setItem('isZhiJiH5', 'true');
  if (!isAppWebView.value) {
    document.documentElement.classList.remove('ai-platform-app-scroll-lock');
    document.body.classList.remove('ai-platform-keyboard-active');
  }

  const safeTopValue = Number(route.query.safeTop || 0);
  appSafeTop.value = safeTopValue > 0 ? `${Math.ceil(safeTopValue)}px` : '28px';
}

function normalizeThemeMode(mode) {
  return mode === 'night' || mode === 'day' ? mode : '';
}

function applyThemeModeClass(_mode) {
  // Keep the AI platform theme scoped to the page root. The broader body/html night-mode class
  // has caused blank-screen rendering in embedded WebView environments.
  document.documentElement.classList.remove('ai-platform-night-mode');
  document.body.classList.remove('ai-platform-night-mode');
}

function getThemeHabitKey() {
  return isAppWebView.value ? AI_PLATFORM_THEME_HABIT_KEYS.app : AI_PLATFORM_THEME_HABIT_KEYS.pc;
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

function extractHabitPayload(response) {
  const candidates = [response?.data?.accountHabit, response?.data?.habit, response?.data, response?.accountHabit, response?.habit, response];
  return candidates.find(isPlainObject) || null;
}

function parseHabitConfig(habit) {
  const config = habit?.config ?? habit?.cofig;
  if (isPlainObject(config)) return config;
  if (typeof config !== 'string' || !config.trim()) return {};
  try {
    const parsedConfig = JSON.parse(config);
    return isPlainObject(parsedConfig) ? parsedConfig : {};
  } catch (error) {
    console.warn('Failed to parse account habit config', error);
    return {};
  }
}

function readThemeFromHabit(habit) {
  const config = parseHabitConfig(habit);
  return normalizeThemeMode(config?.[getThemeHabitKey()] || habit?.[getThemeHabitKey()]);
}

function mergeUserHabit(habit) {
  if (!habit || !userStore.userAccount) return;
  userStore.userAccount.accountHabit = {
    ...(userStore.userAccount.accountHabit || {}),
    ...habit,
  };
}

async function syncThemeMode() {
  const localThemeMode = readThemeFromHabit(userStore.userAccount?.accountHabit);
  themeMode.value = localThemeMode || 'day';

  try {
    const habitResponse = await getAccountHabit();
    const habit = extractHabitPayload(habitResponse);
    mergeUserHabit(habit);
    themeMode.value = readThemeFromHabit(habit) || localThemeMode || 'day';
  } catch (error) {
    console.warn('Failed to load AI platform theme habit', error);
  }
}
//保存个人喜好-主题
async function saveThemeModeHabit(mode) {
  if (!userStore.userAccount) return;
  const currentHabit = userStore.userAccount.accountHabit || {};
  const nextConfig = {
    ...parseHabitConfig(currentHabit),
    [getThemeHabitKey()]: mode,
  };
  const nextHabit = {
    ...currentHabit,
    config: nextConfig,
  };
  userStore.userAccount.accountHabit = nextHabit;
  try {
    await recordPageView({ config: nextConfig });
  } catch (error) {
    console.warn('Failed to save AI platform theme habit', error);
  }
}

function toggleThemeMode() {
  const nextMode = themeMode.value === 'night' ? 'day' : 'night';
  themeMode.value = nextMode;
  saveThemeModeHabit(nextMode);
}

function forceRootScrollTop() {
  const scrollingElement = document.scrollingElement || document.documentElement;
  if (scrollingElement) scrollingElement.scrollTop = 0;
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  if (window.pageYOffset || window.scrollY) window.scrollTo(0, 0);
}

function scheduleRootScrollReset() {
  forceRootScrollTop();
  window.setTimeout(forceRootScrollTop, 60);
  window.setTimeout(forceRootScrollTop, 180);
  window.setTimeout(forceRootScrollTop, 360);
}
//app视图滚动
function installAppWebViewScrollLock() {
  if (!isAppWebView.value) return null;

  const root = document.documentElement;
  root.classList.add('ai-platform-app-scroll-lock');

  const updateKeyboardState = () => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const keyboardHeight = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    const isKeyboardActive = keyboardHeight > 80;
    root.style.setProperty('--ai-platform-keyboard-height', `${keyboardHeight}px`);
    root.style.setProperty('--ai-platform-visual-height', `${viewport.height}px`);
    document.body.classList.toggle('ai-platform-keyboard-active', isKeyboardActive);
    if (isKeyboardActive) scheduleRootScrollReset();
  };

  const handleFocusIn = (event) => {
    const target = event.target;
    const tagName = String(target?.tagName || '').toLowerCase();
    if (tagName === 'textarea' || tagName === 'input' || target?.isContentEditable) {
      scheduleRootScrollReset();
    }
  };

  forceRootScrollTop();
  updateKeyboardState();
  document.addEventListener('focusin', handleFocusIn, true);
  window.visualViewport?.addEventListener('resize', updateKeyboardState);
  window.visualViewport?.addEventListener('scroll', updateKeyboardState);

  return () => {
    root.classList.remove('ai-platform-app-scroll-lock');
    document.body.classList.remove('ai-platform-keyboard-active');
    document.removeEventListener('focusin', handleFocusIn, true);
    window.visualViewport?.removeEventListener('resize', updateKeyboardState);
    window.visualViewport?.removeEventListener('scroll', updateKeyboardState);
  };
}

function getRouteQueryTab() {
  const rawTab = route.query[PC_PLATFORM_TAB_QUERY_KEY];
  return String(Array.isArray(rawTab) ? rawTab[0] || '' : rawTab || '');
}

function getRequestedPcRouteTab(tabs = allowedTabs.value) {
  if (isAppWebView.value) return '';
  const requestedTab = getRouteQueryTab();
  return tabs.some((tab) => tab.key === requestedTab) ? requestedTab : '';
}

function getDefaultPlatformTab(tabs = allowedTabs.value) {
  const defaultTab = tabs.some((tab) => tab.key === 'safeClaw') ? 'safeClaw' : 'chat';
  return tabs.some((tab) => tab.key === defaultTab) ? defaultTab : tabs[0]?.key || 'chat';
}

function syncPcRouteTab(tab) {
  if (isAppWebView.value || getRouteQueryTab() === tab) return;
  router
    .replace({
      query: {
        ...route.query,
        [PC_PLATFORM_TAB_QUERY_KEY]: tab,
      },
    })
    .catch(() => undefined);
}

function switchPlatformTab(tab, options = {}) {
  activeTab.value = tab;
  sidebarHistoryPanel.value = null;
  if (tab === 'chat') {
    selectedCapability.value = null;
  } else if (tab === 'capabilities') {
    selectedCapability.value = HAZARD_CAPABILITY;
  }
  if (!options.skipRouteSync) {
    syncPcRouteTab(tab);
  }
}

// 从“我的应用”空态进入能力库，保持主框架只负责视图切换。
function openCapabilities() {
  hasUserSelectedPlatformTab.value = true;
  const canOpenCapabilities = allowedTabs.value.some((tab) => tab.key === 'capabilities');
  switchPlatformTab(canOpenCapabilities ? 'capabilities' : 'chat');
}

function updateSidebarHistoryPanel(panel) {
  sidebarHistoryPanel.value = panel || null;
}
</script>

<template>
  <div
    class="ai-home-page"
    :class="{ 'is-app-webview': isAppWebView, 'is-harmony-webview': isHarmonyAppWebView, 'is-night-mode': themeMode === 'night' }"
    :style="{ '--app-safe-top': appSafeTop }">
    <div class="ai-home-page__backdrop" />
    <div class="ai-home-page__mesh" />

    <Transition name="ai-boot">
      <div v-if="isPageBooting" class="ai-home-page__boot">
        <div class="ai-home-page__boot-card">
          <div class="ai-home-page__boot-mark">
            <i />
            <i />
            <i />
          </div>
          <strong>知几</strong>
          <span>正在加载智能能力</span>
        </div>
      </div>
    </Transition>

    <PlatformSidebar
      v-if="!isAppWebView"
      v-model="sidebarActiveTab"
      :tabs="allowedTabs"
      :theme-mode="themeMode"
      :history-panel="sidebarHistoryPanel"
      @toggle-theme="toggleThemeMode" />
    <AppPlatformHeader v-if="isAppWebView" v-model="sidebarActiveTab" :tabs="allowedTabs" :theme-mode="themeMode" @toggle-theme="toggleThemeMode" />

    <main class="ai-home-page__main">
      <ChatWorkspace
        v-if="activeTab === 'chat'"
        v-model:selected-capability="selectedCapability"
        :capability-options="capabilityOptions"
        capability-locked
        :is-app-web-view="isAppWebView"
        @update:history-panel="updateSidebarHistoryPanel" />
      <template v-else-if="activeTab === 'capabilities'">
        <ChatWorkspace
          :selected-capability="HAZARD_CAPABILITY"
          :capability-options="capabilityOptions"
          capability-locked
          :is-app-web-view="isAppWebView"
          @update:history-panel="updateSidebarHistoryPanel" />
      </template>
      <SafeClawWorkspace v-else-if="activeTab === 'safeClaw'" :theme-mode="themeMode" @update:history-panel="updateSidebarHistoryPanel" />
      <MyAppsPanel v-else-if="activeTab === 'apps'" @go-capabilities="openCapabilities" />
      <FileManager v-else-if="activeTab === 'files'" :is-app-web-view="isAppWebView" :theme-mode="themeMode" />
      <ChatWorkspace
        v-else
        v-model:selected-capability="selectedCapability"
        :capability-options="capabilityOptions"
        capability-locked
        :is-app-web-view="isAppWebView"
        @update:history-panel="updateSidebarHistoryPanel" />
    </main>
  </div>
</template>

<style scoped lang="scss">
.ai-home-page {
  --app-safe-top: 0px;
  --ai-page-bg:
    linear-gradient(118deg, transparent 0 18%, rgba(59, 130, 246, 0.075) 18% 34%, transparent 34% 100%),
    linear-gradient(142deg, transparent 0 50%, rgba(20, 184, 166, 0.06) 50% 66%, transparent 66% 100%),
    linear-gradient(180deg, #fbfcfd 0%, #eef2f6 54%, #f8fafc 100%);
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 620px;
  overflow: hidden;
  color: #1f2937;
  background: var(--ai-page-bg);
}

.ai-home-page.is-night-mode {
  --ai-page-bg:
    linear-gradient(118deg, transparent 0 20%, rgba(37, 99, 235, 0.08) 20% 36%, transparent 36% 100%),
    linear-gradient(145deg, transparent 0 58%, rgba(20, 184, 166, 0.032) 58% 72%, transparent 72% 100%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.038), transparent 32%), linear-gradient(180deg, #272727 0%, #202020 54%, #1a1a1a 100%);
  color: #f3f4f6;
}

.ai-home-page__backdrop,
.ai-home-page__mesh {
  position: fixed;
  inset: 0;
  pointer-events: none;
}

.ai-home-page__backdrop {
  z-index: 0;
  background:
    linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.72) 0 16%,
      rgba(219, 234, 254, 0.42) 16% 38%,
      rgba(240, 253, 250, 0.26) 38% 56%,
      transparent 56% 100%
    ),
    linear-gradient(180deg, rgba(255, 255, 255, 0.58), rgba(255, 255, 255, 0) 44%);
  opacity: 0.82;
}

.ai-home-page__mesh {
  z-index: 0;
  background:
    conic-gradient(from 212deg at 76% 18%, rgba(59, 130, 246, 0.08), rgba(20, 184, 166, 0.06), transparent 34%, transparent),
    linear-gradient(0deg, rgba(226, 232, 240, 0.28), rgba(255, 255, 255, 0) 58%);
  mix-blend-mode: normal;
  opacity: 0.78;
}

.ai-home-page.is-night-mode .ai-home-page__backdrop {
  background:
    linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.06) 0 16%,
      rgba(37, 99, 235, 0.064) 16% 38%,
      rgba(20, 184, 166, 0.032) 38% 56%,
      transparent 56% 100%
    ),
    linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0) 38%);
  opacity: 0.76;
}

.ai-home-page.is-night-mode .ai-home-page__mesh {
  background:
    conic-gradient(from 212deg at 76% 18%, rgba(37, 99, 235, 0.08), rgba(20, 184, 166, 0.035), transparent 34%, transparent),
    linear-gradient(0deg, rgba(0, 0, 0, 0.18), rgba(255, 255, 255, 0) 58%);
  mix-blend-mode: normal;
  opacity: 0.76;
}

.ai-home-page__main {
  position: relative;
  z-index: 10;
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.ai-home-page__boot {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 18% 12%, rgba(24, 144, 255, 0.18), transparent 34%),
    radial-gradient(circle at 82% 28%, rgba(124, 58, 237, 0.14), transparent 32%), linear-gradient(135deg, #f6f9ff, #eef5ff 48%, #f7fbf8);
  backdrop-filter: blur(18px);
}

.ai-home-page__boot-card {
  display: flex;
  min-width: 220px;
  align-items: center;
  flex-direction: column;
  gap: 10px;
  padding: 28px 34px;
  border: 1px solid rgba(255, 255, 255, 0.74);
  border-radius: 22px;
  color: #1f2937;
  background: rgba(255, 255, 255, 0.52);
  box-shadow:
    0 24px 60px rgba(22, 119, 255, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(22px);

  strong {
    font-size: 18px;
    font-weight: 700;
  }

  span {
    color: #64748b;
    font-size: 13px;
  }
}

.ai-home-page__boot-mark {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 24px;

  i {
    display: block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: linear-gradient(135deg, #1677ff, #7c3aed);
    box-shadow: 0 0 14px rgba(22, 119, 255, 0.36);
    animation: ai-boot-dot 1.12s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.14s;
    }

    &:nth-child(3) {
      animation-delay: 0.28s;
    }
  }
}

.ai-boot-leave-active {
  transition:
    opacity 0.32s ease,
    transform 0.32s ease;
}

.ai-boot-leave-to {
  transform: scale(1.01);
  opacity: 0;
}

@keyframes ai-boot-dot {
  0%,
  80%,
  100% {
    transform: translateY(0) scale(0.82);
    opacity: 0.42;
  }

  40% {
    transform: translateY(-5px) scale(1);
    opacity: 1;
  }
}

.ai-home-page.is-app-webview {
  position: fixed;
  inset: 0;
  flex-direction: column;
  height: 100dvh;
  min-height: 0;
  padding-top: var(--app-safe-top);
  box-sizing: border-box;
  overflow: hidden;
}

.ai-home-page.is-app-webview .ai-home-page__main {
  flex: 1;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.ai-home-page.is-harmony-webview {
  --app-harmony-bottom: 12px;
  padding-top: calc(var(--app-safe-top) + 4px);
}

@media (max-width: 960px) {
  .ai-home-page {
    padding-bottom: calc(64px + env(safe-area-inset-bottom));
  }

  .ai-home-page.is-app-webview {
    height: 100dvh;
    min-height: 0;
    padding-top: max(var(--app-safe-top), env(safe-area-inset-top));
    padding-bottom: 0;
  }

  .ai-home-page.is-harmony-webview {
    padding-top: calc(max(var(--app-safe-top), env(safe-area-inset-top)) + 4px);
  }

  .ai-home-page.is-app-webview .ai-home-page__main {
    flex: 1;
    min-height: 0;
    height: 100%;
    overflow: hidden;
  }
}

:global(html.ai-platform-app-scroll-lock),
:global(html.ai-platform-app-scroll-lock body) {
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
}

:global(html.ai-platform-app-scroll-lock body) {
  position: fixed;
  inset: 0;
  width: 100%;
}

:global(html.ai-platform-app-scroll-lock #app) {
  height: 100%;
  overflow: hidden;
}

:global(body.ai-platform-keyboard-active) .ai-home-page.is-app-webview {
  height: var(--ai-platform-visual-height, 100dvh);
  min-height: 0;
  overflow: hidden;
}

:global(body.ai-platform-night-mode),
:global(body.ai-platform-night-mode #app),
:global(body.ai-platform-night-mode .layout-container),
:global(body.ai-platform-night-mode .layout-container-main),
:global(body.ai-platform-night-mode .layout-main.chat-main),
:global(body.ai-platform-night-mode .chat-main) {
  color: #e5e7eb;
  background:
    radial-gradient(circle at 52% 0%, rgba(255, 255, 255, 0.026), transparent 34%), linear-gradient(180deg, #222222 0%, #1f1f1f 54%, #1c1c1c 100%) !important;
}

:global(body.ai-platform-night-mode) {
  --sidebar-background-color: #09111f;
}

:global(body.ai-platform-night-mode .layout-header),
:global(body.ai-platform-night-mode .header-container),
:global(body.ai-platform-night-mode .header-container .header-box) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  color: #dbeafe !important;
  background: rgba(9, 17, 31, 0.78) !important;
}

:global(body.ai-platform-night-mode .el-card),
:global(body.ai-platform-night-mode .el-dialog),
:global(body.ai-platform-night-mode .el-drawer),
:global(body.ai-platform-night-mode .el-drawer__header),
:global(body.ai-platform-night-mode .el-drawer__body) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.9) !important;
}

:global(body.ai-platform-night-mode .el-empty__description p) {
  color: #8ea3ba !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode button),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button span),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button .el-icon),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action span),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-view-switch button),
:global(.ai-home-page.is-app-webview.is-night-mode .capability-card__button),
:global(.ai-home-page.is-app-webview.is-night-mode .chat-workspace__tool-button),
:global(.ai-home-page.is-app-webview.is-night-mode .chat-workspace__thinking-button),
:global(.ai-home-page.is-app-webview.is-night-mode .chat-workspace__attach-button),
:global(.ai-home-page.is-app-webview.is-night-mode .safe-claw__attach-button),
:global(.ai-home-page.is-app-webview.is-night-mode .safe-claw__mark--button),
:global(.ai-home-page.is-app-webview.is-night-mode .file-upload-dialog button) {
  color: #dbeafe !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .el-button--primary),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button--primary span),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button--primary .el-icon),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action.is-primary),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action.is-primary span),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-view-switch button.is-active),
:global(.ai-home-page.is-app-webview.is-night-mode .capability-card__button.el-button--primary) {
  color: #ffffff !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode button:disabled),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button.is-disabled),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button.is-disabled span),
:global(.ai-home-page.is-app-webview.is-night-mode .el-button.is-disabled .el-icon) {
  color: #6f8298 !important;
}

:global(.ai-home-page.is-night-mode .my-apps-panel) {
  color: #e0f2fe;
}

:global(.ai-home-page.is-night-mode .my-apps-panel p) {
  color: #9fb2ca;
}

:global(.ai-home-page.is-night-mode .my-apps-panel__icon) {
  border-color: rgba(148, 197, 253, 0.2);
  color: rgba(147, 197, 253, 0.72);
  background: rgba(15, 23, 42, 0.58);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.18);
}

:global(.ai-home-page.is-night-mode .file-manager) {
  color: #dbeafe;
}

:global(.ai-home-page.is-night-mode .platform-section-header h1),
:global(.ai-home-page.is-night-mode .file-card h2),
:global(.ai-home-page.is-night-mode .file-manager__name-cell) {
  color: #e0f2fe;
}

:global(.ai-home-page.is-night-mode .platform-section-header p),
:global(.ai-home-page.is-night-mode .file-card p),
:global(.ai-home-page.is-night-mode .file-manager__crumbs),
:global(.ai-home-page.is-night-mode .file-manager__pagination) {
  color: #9fb2ca;
}

:global(.ai-home-page.is-night-mode .file-manager.is-app-webview .platform-section-header),
:global(.ai-home-page.is-night-mode .file-card),
:global(.ai-home-page.is-night-mode .file-manager__table) {
  border-color: rgba(148, 197, 253, 0.16);
  background: rgba(15, 23, 42, 0.56);
  box-shadow:
    0 18px 42px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

:global(.ai-home-page.is-night-mode .file-card:hover) {
  background: rgba(30, 41, 59, 0.76);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.24);
}

:global(.ai-home-page.is-night-mode .file-card__actions),
:global(.ai-home-page.is-night-mode .file-manager__app-action),
:global(.ai-home-page.is-night-mode .file-manager__app-view-switch),
:global(.ai-home-page.is-night-mode .file-manager__row-more) {
  border-color: rgba(255, 255, 255, 0.1);
  color: #d8dce3;
  background: rgba(42, 42, 42, 0.9);
  box-shadow: none;
}

:global(.ai-home-page.is-night-mode .platform-section-header__actions .el-button) {
  border-color: rgba(255, 255, 255, 0.1) !important;
  color: #d8dce3 !important;
  background: rgba(43, 43, 43, 0.92) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-section-header__actions .el-button:hover) {
  border-color: rgba(255, 255, 255, 0.16) !important;
  color: #ffffff !important;
  background: rgba(54, 54, 54, 0.96) !important;
}

:global(.ai-home-page.is-night-mode .file-card__actions .el-button) {
  color: #dbeafe;
  background: rgba(30, 41, 59, 0.82);
}

:global(.ai-home-page.is-night-mode .file-manager__app-view-switch button) {
  color: #9fb2ca;
}

:global(.ai-home-page.is-night-mode .file-manager__app-action.is-primary),
:global(.ai-home-page.is-night-mode .file-manager__app-view-switch button.is-active),
:global(.ai-home-page.is-night-mode .file-card__actions .el-button:hover),
:global(.ai-home-page.is-night-mode .platform-section-header__actions .el-button--primary) {
  border-color: rgba(37, 99, 235, 0.78) !important;
  color: #ffffff !important;
  background: #2563eb !important;
}

:global(.ai-home-page.is-night-mode .file-card__icon.is-folder) {
  color: #93c5fd;
  background: rgba(37, 99, 235, 0.18);
}

:global(.ai-home-page.is-night-mode .file-card__icon.is-image) {
  color: #5eead4;
  background: rgba(20, 184, 166, 0.16);
}

:global(.ai-home-page.is-night-mode .file-card__icon.is-video) {
  color: #c4b5fd;
  background: rgba(124, 58, 237, 0.16);
}

:global(.ai-home-page.is-night-mode .file-card__icon.is-file),
:global(.ai-home-page.is-night-mode .file-manager__name span) {
  color: #cbd5e1;
  background: rgba(30, 41, 59, 0.82);
}

:global(.ai-home-page.is-night-mode .file-manager__app-search .el-input__wrapper),
:global(.ai-home-page.is-night-mode .platform-search .el-input__wrapper) {
  border: 1px solid rgba(148, 197, 253, 0.16);
  background: rgba(15, 23, 42, 0.62);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.18);
}

:global(.ai-home-page.is-night-mode .file-manager__app-search .el-input__inner),
:global(.ai-home-page.is-night-mode .platform-search .el-input__inner) {
  color: #e0f2fe;
}

:global(.ai-home-page.is-night-mode .file-manager__app-search .el-input__inner::placeholder),
:global(.ai-home-page.is-night-mode .platform-search .el-input__inner::placeholder) {
  color: #7f91a8;
}

:global(.ai-home-page.is-night-mode .file-manager__list.el-table),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__inner-wrapper),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__header-wrapper),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__body-wrapper),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__cell) {
  color: #dbeafe;
  background: transparent;
}

:global(.ai-home-page.is-night-mode .file-manager__list th.el-table__cell) {
  color: #9fb2ca;
  background: rgba(15, 23, 42, 0.72);
}

:global(.ai-home-page.is-night-mode .file-manager__list tr),
:global(.ai-home-page.is-night-mode .file-manager__list td.el-table__cell) {
  border-color: rgba(148, 197, 253, 0.12);
  background: rgba(15, 23, 42, 0.28);
}

:global(.ai-home-page.is-night-mode .file-manager__list .el-table__body-wrapper .el-table-fixed-column--left),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__body-wrapper .el-table-fixed-column--right),
:global(.ai-home-page.is-night-mode .file-manager__list td.el-table-fixed-column--left),
:global(.ai-home-page.is-night-mode .file-manager__list td.el-table-fixed-column--right) {
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.28) !important;
}

:global(.ai-home-page.is-night-mode .file-manager__list .el-table__header-wrapper .el-table-fixed-column--left),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__header-wrapper .el-table-fixed-column--right),
:global(.ai-home-page.is-night-mode .file-manager__list th.el-table-fixed-column--left),
:global(.ai-home-page.is-night-mode .file-manager__list th.el-table-fixed-column--right) {
  color: #9fb2ca !important;
  background: rgba(15, 23, 42, 0.72) !important;
}

:global(.ai-home-page.is-night-mode .file-manager__list .el-table__row:hover .el-table-fixed-column--left),
:global(.ai-home-page.is-night-mode .file-manager__list .el-table__row:hover .el-table-fixed-column--right) {
  background: rgba(37, 99, 235, 0.14) !important;
}

:global(.ai-home-page.is-night-mode .file-manager__list .el-table__row:hover .el-table__cell) {
  background: rgba(37, 99, 235, 0.14);
}

:global(.ai-home-page.is-night-mode .chat-workspace__history),
:global(.ai-home-page.is-night-mode .safe-claw__history),
:global(.ai-home-page.is-night-mode .chat-workspace__header),
:global(.ai-home-page.is-night-mode .safe-claw__header) {
  border-color: rgba(148, 197, 253, 0.18) !important;
  background: rgba(9, 17, 31, 0.78) !important;
  box-shadow:
    0 18px 44px rgba(0, 0, 0, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__header),
:global(.ai-home-page.is-night-mode .safe-claw__header) {
  background: linear-gradient(180deg, rgba(30, 41, 59, 0.78), rgba(15, 23, 42, 0.68)) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__history-head),
:global(.ai-home-page.is-night-mode .safe-claw__history-head) {
  background: linear-gradient(180deg, rgba(96, 165, 250, 0.08), rgba(15, 23, 42, 0)) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__history-head span),
:global(.ai-home-page.is-night-mode .safe-claw__history-head span),
:global(.ai-home-page.is-night-mode .chat-workspace__title h1),
:global(.ai-home-page.is-night-mode .safe-claw__title h1),
:global(.ai-home-page.is-night-mode .chat-workspace__welcome h2),
:global(.ai-home-page.is-night-mode .safe-claw__empty h2) {
  color: #e6f3ff !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__title p),
:global(.ai-home-page.is-night-mode .safe-claw__title p),
:global(.ai-home-page.is-night-mode .chat-workspace__welcome),
:global(.ai-home-page.is-night-mode .safe-claw__empty),
:global(.ai-home-page.is-night-mode .chat-message__time),
:global(.ai-home-page.is-night-mode .safe-message__time) {
  color: #9fb2ca !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__session-row),
:global(.ai-home-page.is-night-mode .safe-claw__session-row),
:global(.ai-home-page.is-night-mode .safe-claw__history--app .safe-claw__session-row) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  color: #cbd5e1 !important;
  background: rgba(20, 31, 48, 0.72) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__session-row:hover),
:global(.ai-home-page.is-night-mode .chat-workspace__session-row.is-active),
:global(.ai-home-page.is-night-mode .safe-claw__session-row:hover),
:global(.ai-home-page.is-night-mode .safe-claw__session-row.is-active),
:global(.ai-home-page.is-night-mode .safe-claw__history--app .safe-claw__session-row:hover),
:global(.ai-home-page.is-night-mode .safe-claw__history--app .safe-claw__session-row.is-active) {
  border-color: rgba(96, 165, 250, 0.34) !important;
  color: #f8fbff !important;
  background: rgba(37, 99, 235, 0.2) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__session-time),
:global(.ai-home-page.is-night-mode .safe-claw__session em) {
  color: #8ea3ba !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__session-menu),
:global(.ai-home-page.is-night-mode .safe-claw__session-menu),
:global(.ai-home-page.is-night-mode .chat-message__action),
:global(.ai-home-page.is-night-mode .safe-message__action),
:global(.ai-home-page.is-night-mode .chat-reference-trigger) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  color: #9fb2ca !important;
  background: rgba(15, 23, 42, 0.74) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__bubble),
:global(.ai-home-page.is-night-mode .safe-message__bubble) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  color: #dbeafe !important;
  background: rgba(14, 24, 40, 0.78) !important;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22) !important;
}

:global(.ai-home-page.is-night-mode .chat-message.is-user .chat-message__bubble),
:global(.ai-home-page.is-night-mode .safe-message.is-user .safe-message__bubble) {
  border-color: rgba(96, 165, 250, 0.34) !important;
  color: #ffffff !important;
  background: linear-gradient(180deg, #3b82f6, #2563eb) !important;
  box-shadow: 0 14px 28px rgba(37, 99, 235, 0.28) !important;
}

:global(.ai-home-page.is-night-mode .chat-message:not(.is-user) .chat-message__bubble),
:global(.ai-home-page.is-night-mode .safe-message:not(.is-user) .safe-message__bubble) {
  color: #dbeafe !important;
  background: rgba(10, 20, 34, 0.72) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__plain-text),
:global(.ai-home-page.is-night-mode .safe-message__plain-text),
:global(.ai-home-page.is-night-mode .chat-message__markdown),
:global(.ai-home-page.is-night-mode .safe-message__markdown),
:global(.ai-home-page.is-night-mode .elx-xmarkdown-provider),
:global(.ai-home-page.is-night-mode .elx-xmarkdown-container),
:global(.ai-home-page.is-night-mode .elx-xmarkdown-container p),
:global(.ai-home-page.is-night-mode .elx-xmarkdown-container li) {
  color: #dbeafe !important;
}

:global(.ai-home-page.is-night-mode .markdown-elxLanguage-wrapper),
:global(.ai-home-page.is-night-mode .elx-xmarkdown-code-block),
:global(.ai-home-page.is-night-mode .chat-message__markdown pre),
:global(.ai-home-page.is-night-mode .safe-message__markdown pre) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  color: #dbeafe !important;
  background: rgba(2, 6, 23, 0.58) !important;
}

:global(.ai-home-page.is-night-mode .markdown-elxLanguage-header-div) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  color: #9fb2ca !important;
  background: rgba(15, 23, 42, 0.84) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown code),
:global(.ai-home-page.is-night-mode .safe-message__markdown code) {
  color: #bfdbfe !important;
  background: rgba(96, 165, 250, 0.16) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown pre code),
:global(.ai-home-page.is-night-mode .safe-message__markdown pre code) {
  color: inherit !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown table),
:global(.ai-home-page.is-night-mode .chat-message__markdown table *),
:global(.ai-home-page.is-night-mode .chat-message__markdown thead),
:global(.ai-home-page.is-night-mode .chat-message__markdown tbody),
:global(.ai-home-page.is-night-mode .chat-message__markdown tr),
:global(.ai-home-page.is-night-mode .safe-message__markdown table),
:global(.ai-home-page.is-night-mode .safe-message__markdown table *),
:global(.ai-home-page.is-night-mode .safe-message__markdown thead),
:global(.ai-home-page.is-night-mode .safe-message__markdown tbody),
:global(.ai-home-page.is-night-mode .safe-message__markdown tr) {
  background: transparent !important;
  background-color: transparent !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown th),
:global(.ai-home-page.is-night-mode .chat-message__markdown td),
:global(.ai-home-page.is-night-mode .safe-message__markdown th),
:global(.ai-home-page.is-night-mode .safe-message__markdown td) {
  border-color: rgba(148, 197, 253, 0.2) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.68) !important;
  background-color: rgba(15, 23, 42, 0.68) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown td *),
:global(.ai-home-page.is-night-mode .safe-message__markdown td *) {
  color: #dbeafe !important;
  background: transparent !important;
  background-color: transparent !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown th),
:global(.ai-home-page.is-night-mode .safe-message__markdown th) {
  color: #e0f2fe !important;
  background: rgba(30, 41, 59, 0.86) !important;
  background-color: rgba(30, 41, 59, 0.86) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown th *),
:global(.ai-home-page.is-night-mode .safe-message__markdown th *) {
  color: #e0f2fe !important;
  background: transparent !important;
  background-color: transparent !important;
}

:global(.ai-home-page.is-night-mode .chat-message__markdown button),
:global(.ai-home-page.is-night-mode .chat-message__markdown .el-button),
:global(.ai-home-page.is-night-mode .safe-message__markdown button),
:global(.ai-home-page.is-night-mode .safe-message__markdown .el-button) {
  border-color: rgba(148, 197, 253, 0.18) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.86) !important;
  background-color: rgba(15, 23, 42, 0.86) !important;
}

:global(.ai-home-page.is-night-mode .chat-message__trace),
:global(.ai-home-page.is-night-mode .safe-message__trace),
:global(.ai-home-page.is-night-mode .chat-thinking-card),
:global(.ai-home-page.is-night-mode .chat-file-card),
:global(.ai-home-page.is-night-mode .safe-file-card),
:global(.ai-home-page.is-night-mode .chat-upload-thumb),
:global(.ai-home-page.is-night-mode .safe-upload-thumb) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.7) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__loading-card),
:global(.ai-home-page.is-night-mode .safe-claw__loading-card) {
  border-color: rgba(148, 197, 253, 0.18) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.86) !important;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.26) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__composer),
:global(.ai-home-page.is-night-mode .safe-claw__composer) {
  background: linear-gradient(180deg, rgba(9, 13, 20, 0), rgba(9, 13, 20, 0.82) 42%, rgba(9, 13, 20, 0.98)) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .chat-workspace__composer),
:global(.ai-home-page.is-app-webview.is-night-mode .safe-claw__composer) {
  background: linear-gradient(180deg, rgba(8, 12, 18, 0), rgba(8, 12, 18, 0.9) 40%, #080c12 100%) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__input-row),
:global(.ai-home-page.is-night-mode .safe-claw__input-row),
:global(.ai-home-page.is-night-mode .chat-workspace__capability-select > button),
:global(.ai-home-page.is-night-mode .chat-workspace__thinking-button),
:global(.ai-home-page.is-night-mode .chat-workspace__attach-button),
:global(.ai-home-page.is-night-mode .safe-claw__attach-button) {
  border-color: rgba(148, 197, 253, 0.22) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.82) !important;
  box-shadow:
    0 18px 42px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__input-row .el-textarea__inner),
:global(.ai-home-page.is-night-mode .safe-claw__input-row .el-textarea__inner) {
  color: #e0f2fe !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__input-row .el-textarea__inner::placeholder),
:global(.ai-home-page.is-night-mode .safe-claw__input-row .el-textarea__inner::placeholder) {
  color: #8798ae !important;
}

:global(.ai-home-page.is-night-mode .el-pagination),
:global(.ai-home-page.is-night-mode .el-pagination button),
:global(.ai-home-page.is-night-mode .el-pagination .el-pager li) {
  color: #cbd5e1;
  background: transparent;
}

:global(.ai-home-page.is-night-mode .el-pagination .el-pager li.is-active) {
  color: #93c5fd;
}

:global(body.ai-platform-night-mode .el-dropdown__popper.el-popper),
:global(body.ai-platform-night-mode .el-select__popper.el-popper),
:global(body.ai-platform-night-mode .el-picker__popper.el-popper) {
  border-color: rgba(148, 197, 253, 0.18);
  background: rgba(15, 23, 42, 0.96);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.28);
}

:global(body.ai-platform-night-mode .el-dropdown-menu),
:global(body.ai-platform-night-mode .el-select-dropdown),
:global(body.ai-platform-night-mode .el-picker-panel) {
  color: #dbeafe;
  background: transparent;
}

:global(body.ai-platform-night-mode .el-dropdown-menu__item),
:global(body.ai-platform-night-mode .el-select-dropdown__item) {
  color: #dbeafe;
}

:global(body.ai-platform-night-mode .el-dropdown-menu__item:hover),
:global(body.ai-platform-night-mode .el-select-dropdown__item.hover),
:global(body.ai-platform-night-mode .el-select-dropdown__item:hover) {
  color: #93c5fd;
  background: rgba(37, 99, 235, 0.18);
}

:global(body.ai-platform-night-mode .el-popper__arrow::before) {
  border-color: rgba(148, 197, 253, 0.18);
  background: rgba(15, 23, 42, 0.96);
}

:global(body.ai-platform-night-mode .app-side-menu) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  background: rgba(9, 17, 31, 0.82) !important;
  box-shadow:
    12px 0 34px rgba(0, 0, 0, 0.18),
    inset -1px 0 0 rgba(255, 255, 255, 0.04);
}

:global(body.ai-platform-night-mode .app-side-menu__brand) {
  color: #e0f2fe !important;
}

:global(body.ai-platform-night-mode .app-side-menu .el-menu) {
  border-right: 0 !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode .app-side-menu .el-menu-item),
:global(body.ai-platform-night-mode .app-side-menu .el-sub-menu__title) {
  color: #9fb2ca !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode .app-side-menu .el-menu-item:hover),
:global(body.ai-platform-night-mode .app-side-menu .el-sub-menu__title:hover),
:global(body.ai-platform-night-mode .app-side-menu .el-menu-item.is-active) {
  color: #93c5fd !important;
  background: rgba(37, 99, 235, 0.18) !important;
}

:global(body.ai-platform-night-mode .app-top-bar .el-card) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  background: rgba(9, 17, 31, 0.78) !important;
  color: #dbeafe !important;
}

:global(body.ai-platform-night-mode .app-top-bar .el-button) {
  color: #dbeafe !important;
}

:global(body.ai-platform-night-mode .platform-sidebar),
:global(body.ai-platform-night-mode .platform-sidebar.is-collapsed) {
  border-color: rgba(148, 197, 253, 0.18) !important;
  color: #dbeafe !important;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(9, 17, 31, 0.84)), #09111f !important;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}

:global(body.ai-platform-night-mode .platform-sidebar::before) {
  background: linear-gradient(180deg, rgba(96, 165, 250, 0.12), rgba(96, 165, 250, 0)) !important;
}

:global(body.ai-platform-night-mode .platform-sidebar__brand::after),
:global(body.ai-platform-night-mode .platform-sidebar::after) {
  background: rgba(148, 197, 253, 0.16) !important;
}

:global(body.ai-platform-night-mode .platform-sidebar__toggle),
:global(body.ai-platform-night-mode .platform-sidebar__theme),
:global(body.ai-platform-night-mode .platform-sidebar__item),
:global(body.ai-platform-night-mode .platform-sidebar__item .el-icon) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  color: #b6c6db !important;
  background: rgba(15, 23, 42, 0.72) !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode .platform-sidebar__theme .el-icon) {
  color: #93c5fd !important;
  background: rgba(37, 99, 235, 0.22) !important;
}

:global(body.ai-platform-night-mode .platform-sidebar__item::before) {
  background: rgba(37, 99, 235, 0.18) !important;
}

:global(body.ai-platform-night-mode .platform-sidebar__item:hover),
:global(body.ai-platform-night-mode .platform-sidebar__item.is-active),
:global(body.ai-platform-night-mode .platform-sidebar__theme:hover),
:global(body.ai-platform-night-mode .platform-sidebar__toggle:hover) {
  border-color: rgba(96, 165, 250, 0.34) !important;
  color: #eff6ff !important;
  background: rgba(30, 64, 175, 0.28) !important;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.2) !important;
}

:global(body.ai-platform-night-mode .platform-sidebar__item:hover .el-icon),
:global(body.ai-platform-night-mode .platform-sidebar__item.is-active .el-icon) {
  color: #ffffff !important;
  background: linear-gradient(135deg, #2563eb, #38bdf8) !important;
  box-shadow: 0 10px 20px rgba(37, 99, 235, 0.24) !important;
}

:global(body.ai-platform-night-mode .platform-mobile-nav) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  background: rgba(9, 17, 31, 0.92) !important;
  box-shadow: 0 -12px 30px rgba(0, 0, 0, 0.26) !important;
}

:global(body.ai-platform-night-mode .platform-mobile-nav button) {
  color: #8ea3ba !important;
}

:global(body.ai-platform-night-mode .platform-mobile-nav button.is-active) {
  color: #93c5fd !important;
  background: rgba(37, 99, 235, 0.22) !important;
}

:global(body.ai-platform-night-mode .aside-container),
:global(body.ai-platform-night-mode .aside-container.aside-container-h5),
:global(body.ai-platform-night-mode .aside-container-collapse:hover),
:global(body.ai-platform-night-mode .aside-container-collapse.aside-container-suspended) {
  border-color: rgba(148, 197, 253, 0.16) !important;
  background: rgba(9, 17, 31, 0.86) !important;
  box-shadow:
    14px 0 38px rgba(0, 0, 0, 0.24),
    inset -1px 0 0 rgba(255, 255, 255, 0.05) !important;
}

:global(body.ai-platform-night-mode .aside-container .aside-header),
:global(body.ai-platform-night-mode .aside-container .logo-text),
:global(body.ai-platform-night-mode .aside-container .custom-group-title) {
  color: #e0f2fe !important;
}

:global(body.ai-platform-night-mode .aside-container .aside-wrapper),
:global(body.ai-platform-night-mode .aside-container .aside-body),
:global(body.ai-platform-night-mode .aside-container .aside-footer),
:global(body.ai-platform-night-mode .aside-container .content-wrapper),
:global(body.ai-platform-night-mode .aside-container .history-list),
:global(body.ai-platform-night-mode .aside-container .logo-img) {
  border-color: rgba(148, 197, 253, 0.14) !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode .aside-container .creat-chat-btn),
:global(body.ai-platform-night-mode .aside-container .intelligent-item),
:global(body.ai-platform-night-mode .aside-container .conversation-group-title),
:global(body.ai-platform-night-mode .aside-container .conversation-item),
:global(body.ai-platform-night-mode .aside-container .conversation-content) {
  color: #cbd5e1 !important;
  background: rgba(15, 23, 42, 0.58) !important;
}

:global(body.ai-platform-night-mode .aside-container .conversations-container),
:global(body.ai-platform-night-mode .aside-container .conversations-list),
:global(body.ai-platform-night-mode .aside-container .conversations-scroll-wrapper),
:global(body.ai-platform-night-mode .aside-container .scroll-content) {
  background: transparent !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode .aside-container .conversation-item) {
  border: 1px solid rgba(148, 197, 253, 0.14) !important;
  border-radius: 12px !important;
  background-color: rgba(15, 23, 42, 0.58) !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode .aside-container .conversation-item:hover),
:global(body.ai-platform-night-mode .aside-container .conversation-item.active),
:global(body.ai-platform-night-mode .aside-container .conversation-item.is-active),
:global(body.ai-platform-night-mode .aside-container .conversation-item.hovered),
:global(body.ai-platform-night-mode .aside-container .conversation-item.menu-opened),
:global(body.ai-platform-night-mode .aside-container .intelligent-item:hover),
:global(body.ai-platform-night-mode .aside-container .intelligent-item-bg) {
  color: #f8fbff !important;
  background: rgba(37, 99, 235, 0.2) !important;
  background-color: rgba(37, 99, 235, 0.2) !important;
}

:global(body.ai-platform-night-mode .aside-container .conversation-label),
:global(body.ai-platform-night-mode .aside-container .conversation-content-main),
:global(body.ai-platform-night-mode .aside-container .conversation-label-container) {
  color: #dbeafe !important;
}

:global(body.ai-platform-night-mode .aside-container .conversation-time),
:global(body.ai-platform-night-mode .aside-container .conversation-desc),
:global(body.ai-platform-night-mode .aside-container .conversation-timestamp),
:global(body.ai-platform-night-mode .aside-container .conversations-load-more),
:global(body.ai-platform-night-mode .aside-container .loading-more) {
  color: #8ea3ba !important;
  background-color: transparent !important;
}

:global(body.ai-platform-night-mode .aside-container .conversation-dropdown-more-icon) {
  color: #9fb2ca !important;
  background: rgba(15, 23, 42, 0.62) !important;
}

:global(body.ai-platform-night-mode .aside-container .conversation-dropdown-more-icon:hover) {
  color: #ffffff !important;
  background: rgba(37, 99, 235, 0.72) !important;
}

:global(body.ai-platform-night-mode .chat-workspace__history-actions .el-button),
:global(body.ai-platform-night-mode .safe-claw__history-head .el-button),
:global(body.ai-platform-night-mode .chat-workspace__history-head .el-button) {
  border-color: rgba(148, 197, 253, 0.18) !important;
  color: #dbeafe !important;
  background: rgba(15, 23, 42, 0.82) !important;
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}

:global(body.ai-platform-night-mode .chat-workspace__history-actions .el-button:hover),
:global(body.ai-platform-night-mode .safe-claw__history-head .el-button:hover),
:global(body.ai-platform-night-mode .chat-workspace__history-head .el-button:hover) {
  border-color: rgba(96, 165, 250, 0.34) !important;
  color: #ffffff !important;
  background: rgba(37, 99, 235, 0.72) !important;
}

:global(body.ai-platform-night-mode .collapse-container),
:global(body.ai-platform-night-mode .collapse-container *) {
  color: #dbeafe !important;
}

:global(body.ai-platform-night-mode .collapse-container) {
  border-color: rgba(148, 197, 253, 0.18) !important;
  background: rgba(15, 23, 42, 0.82) !important;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.2) !important;
}

/* Neutral dark theme, inspired by Qwen: black/gray surfaces with restrained blue accents. */
:global(body.ai-platform-night-mode),
:global(body.ai-platform-night-mode #app),
:global(body.ai-platform-night-mode .layout-container),
:global(body.ai-platform-night-mode .layout-container-main),
:global(body.ai-platform-night-mode .layout-main.chat-main),
:global(body.ai-platform-night-mode .chat-main),
:global(.ai-home-page.is-night-mode) {
  color: #f3f4f6 !important;
  background:
    linear-gradient(118deg, transparent 0 20%, rgba(37, 99, 235, 0.08) 20% 36%, transparent 36% 100%),
    linear-gradient(145deg, transparent 0 58%, rgba(20, 184, 166, 0.032) 58% 72%, transparent 72% 100%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.038), rgba(255, 255, 255, 0) 32%), linear-gradient(180deg, #272727 0%, #202020 54%, #1a1a1a 100%) !important;
}

:global(.ai-home-page.is-night-mode .ai-home-page__backdrop) {
  background:
    linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.06) 0 16%,
      rgba(37, 99, 235, 0.064) 16% 38%,
      rgba(20, 184, 166, 0.032) 38% 56%,
      transparent 56% 100%
    ),
    linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0) 38%) !important;
  opacity: 0.76 !important;
}

:global(.ai-home-page.is-night-mode .ai-home-page__mesh) {
  background:
    conic-gradient(from 212deg at 76% 18%, rgba(37, 99, 235, 0.08), rgba(20, 184, 166, 0.035), transparent 34%, transparent),
    linear-gradient(0deg, rgba(0, 0, 0, 0.18), rgba(255, 255, 255, 0) 58%) !important;
  background-size: auto !important;
  mix-blend-mode: normal !important;
  opacity: 0.76 !important;
}

:global(body.ai-platform-night-mode .app-side-menu),
:global(body.ai-platform-night-mode .platform-sidebar),
:global(body.ai-platform-night-mode .platform-sidebar.is-collapsed),
:global(body.ai-platform-night-mode .aside-container),
:global(.ai-home-page.is-night-mode .chat-workspace__history),
:global(.ai-home-page.is-night-mode .safe-claw__history) {
  border-color: rgba(255, 255, 255, 0.08) !important;
  color: #f3f4f6 !important;
  background: rgba(18, 18, 18, 0.92) !important;
  box-shadow:
    0 22px 54px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__header),
:global(.ai-home-page.is-night-mode .safe-claw__header),
:global(body.ai-platform-night-mode .app-top-bar .el-card),
:global(body.ai-platform-night-mode .header-container),
:global(body.ai-platform-night-mode .header-container .header-box),
:global(body.ai-platform-night-mode .app-platform-header__menu) {
  border-color: rgba(255, 255, 255, 0.08) !important;
  color: #f3f4f6 !important;
  background: rgba(31, 31, 31, 0.9) !important;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.22) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__history-head),
:global(.ai-home-page.is-night-mode .safe-claw__history-head),
:global(body.ai-platform-night-mode .platform-sidebar::before) {
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__session-row),
:global(.ai-home-page.is-night-mode .safe-claw__session-row),
:global(body.ai-platform-night-mode .aside-container .conversation-item),
:global(body.ai-platform-night-mode .aside-container .conversation-content),
:global(body.ai-platform-night-mode .platform-sidebar__item),
:global(body.ai-platform-night-mode .platform-sidebar__toggle),
:global(body.ai-platform-night-mode .platform-sidebar__theme),
:global(body.ai-platform-night-mode .platform-sidebar__item .el-icon) {
  border-color: rgba(255, 255, 255, 0.08) !important;
  color: #d4d4d4 !important;
  background: rgba(31, 31, 31, 0.74) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__session-row:hover),
:global(.ai-home-page.is-night-mode .chat-workspace__session-row.is-active),
:global(.ai-home-page.is-night-mode .safe-claw__session-row:hover),
:global(.ai-home-page.is-night-mode .safe-claw__session-row.is-active),
:global(body.ai-platform-night-mode .aside-container .conversation-item:hover),
:global(body.ai-platform-night-mode .aside-container .conversation-item.active),
:global(body.ai-platform-night-mode .aside-container .conversation-item.is-active),
:global(body.ai-platform-night-mode .platform-sidebar__item:hover),
:global(body.ai-platform-night-mode .platform-sidebar__item.is-active),
:global(body.ai-platform-night-mode .platform-sidebar__theme:hover),
:global(body.ai-platform-night-mode .platform-sidebar__toggle:hover) {
  border-color: rgba(255, 255, 255, 0.12) !important;
  color: #ffffff !important;
  background: rgba(43, 43, 43, 0.92) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__composer),
:global(.ai-home-page.is-night-mode .safe-claw__composer),
:global(.ai-home-page.is-app-webview.is-night-mode .chat-workspace__composer),
:global(.ai-home-page.is-app-webview.is-night-mode .safe-claw__composer) {
  background: linear-gradient(180deg, rgba(31, 31, 31, 0), rgba(31, 31, 31, 0.84) 44%, #1f1f1f 100%) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__input-row),
:global(.ai-home-page.is-night-mode .safe-claw__input-row),
:global(.ai-home-page.is-night-mode .chat-workspace__capability-select > button),
:global(.ai-home-page.is-night-mode .chat-workspace__thinking-button),
:global(.ai-home-page.is-night-mode .chat-workspace__attach-button),
:global(.ai-home-page.is-night-mode .safe-claw__attach-button),
:global(.ai-home-page.is-night-mode .file-manager__app-action),
:global(.ai-home-page.is-night-mode .file-manager__app-view-switch) {
  border-color: rgba(255, 255, 255, 0.12) !important;
  color: #f3f4f6 !important;
  background: rgba(31, 31, 31, 0.9) !important;
  box-shadow:
    0 16px 36px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}

:global(.ai-home-page.is-night-mode .chat-workspace__title p),
:global(.ai-home-page.is-night-mode .safe-claw__title p),
:global(.ai-home-page.is-night-mode .chat-message__time),
:global(.ai-home-page.is-night-mode .safe-message__time),
:global(.ai-home-page.is-night-mode .chat-workspace__session-time),
:global(.ai-home-page.is-night-mode .safe-claw__session em),
:global(body.ai-platform-night-mode .aside-container .conversation-timestamp),
:global(body.ai-platform-night-mode .platform-sidebar__subtitle) {
  color: #a3a3a3 !important;
}

:global(.ai-home-page.is-night-mode .chat-message.is-user .chat-message__bubble),
:global(.ai-home-page.is-night-mode .safe-message.is-user .safe-message__bubble),
:global(.ai-home-page.is-night-mode .file-manager__app-action.is-primary),
:global(.ai-home-page.is-night-mode .file-manager__app-view-switch button.is-active),
:global(body.ai-platform-night-mode .platform-sidebar__item:hover .el-icon),
:global(body.ai-platform-night-mode .platform-sidebar__item.is-active .el-icon) {
  border-color: rgba(24, 144, 255, 0.35) !important;
  color: #ffffff !important;
  background: linear-gradient(180deg, #2563eb, #1d4ed8) !important;
}

:global(body.ai-platform-night-mode .app-platform-header__text strong),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__text strong) {
  color: #f5f7fb !important;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.2);
}

:global(body.ai-platform-night-mode .app-platform-header__text span),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__text span) {
  color: #cbd5e1 !important;
}

/* Final page background image layer. Keep this after theme overrides so both PC Web and App WebView use the cleaned assets. */
.ai-home-page {
  --ai-page-bg-image: url('@/assets/images/ai-platform/zhiji-bg-day-clean-no-dots.png');
  --ai-page-bg-color: #f7fbff;
  background: var(--ai-page-bg-color) !important;
}

.ai-home-page.is-night-mode {
  --ai-page-bg-image: url('@/assets/images/ai-platform/zhiji-bg-night-clean-no-dots.png');
  --ai-page-bg-color: #1f1f1f;
  background: var(--ai-page-bg-color) !important;
}

.ai-home-page.is-app-webview {
  --ai-page-bg-image: none;
}

.ai-home-page__backdrop,
:global(.ai-home-page.is-night-mode .ai-home-page__backdrop) {
  background: var(--ai-page-bg-image) center center / cover no-repeat !important;
  opacity: 1 !important;
}

.ai-home-page.is-app-webview .ai-home-page__backdrop {
  background:
    radial-gradient(circle at 18% 18%, rgba(59, 130, 246, 0.16), transparent 36%),
    linear-gradient(180deg, rgba(247, 251, 255, 0.96), rgba(238, 246, 255, 0.86)) !important;
}

.ai-home-page.is-night-mode .ai-home-page__backdrop,
:global(.ai-home-page.is-night-mode .ai-home-page__backdrop) {
  opacity: 0.42 !important;
}

.ai-home-page.is-app-webview.is-night-mode .ai-home-page__backdrop {
  background:
    radial-gradient(circle at 20% 14%, rgba(96, 165, 250, 0.12), transparent 34%),
    linear-gradient(180deg, rgba(31, 31, 31, 0.96), rgba(18, 18, 18, 0.92)) !important;
  opacity: 1 !important;
}

.ai-home-page__mesh {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0)) !important;
  mix-blend-mode: normal !important;
  opacity: 0.28 !important;
}

.ai-home-page.is-night-mode .ai-home-page__mesh,
:global(.ai-home-page.is-night-mode .ai-home-page__mesh) {
  background:
    radial-gradient(circle at 50% 20%, rgba(255, 255, 255, 0.03), transparent 34%),
    linear-gradient(180deg, rgba(31, 31, 31, 0.62), rgba(24, 24, 24, 0.9)) !important;
  mix-blend-mode: normal !important;
  opacity: 0.86 !important;
}

.ai-home-page.is-app-webview .ai-home-page__backdrop {
  background-position: left bottom !important;
}

@media (max-width: 960px) {
  .ai-home-page__backdrop,
  :global(.ai-home-page.is-night-mode .ai-home-page__backdrop) {
    background-position: left bottom !important;
  }
}

.ai-home-page.is-night-mode,
:global(body.ai-platform-night-mode .ai-home-page) {
  display: flex !important;
  visibility: visible !important;
  opacity: 1 !important;
  color: #f3f4f6 !important;
  background-color: #1f1f1f !important;
}

.ai-home-page.is-night-mode .ai-home-page__main,
:global(body.ai-platform-night-mode .ai-home-page__main),
:global(body.ai-platform-night-mode .platform-sidebar),
:global(body.ai-platform-night-mode .platform-mobile-nav) {
  visibility: visible !important;
  opacity: 1 !important;
}

.ai-home-page.is-night-mode .ai-home-page__backdrop,
.ai-home-page.is-night-mode .ai-home-page__mesh,
:global(body.ai-platform-night-mode .ai-home-page__backdrop),
:global(body.ai-platform-night-mode .ai-home-page__mesh) {
  pointer-events: none !important;
}

:global(.ai-home-page.is-night-mode .el-empty),
:global(.ai-home-page.is-night-mode .capability-library__empty),
:global(.ai-home-page.is-night-mode .file-manager__empty),
:global(.ai-home-page.is-night-mode .chat-workspace__history-empty),
:global(.ai-home-page.is-night-mode .safe-claw__history-empty),
:global(.ai-home-page.is-night-mode .chat-workspace-history-dialog__empty),
:global(.ai-home-page.is-night-mode .safe-claw-history-dialog__empty) {
  color: #c5d1e2 !important;
}

:global(.ai-home-page.is-night-mode .el-empty__description p),
:global(.ai-home-page.is-night-mode .el-empty__description),
:global(.ai-home-page.is-night-mode .capability-library__empty .el-empty__description p),
:global(.ai-home-page.is-night-mode .file-manager__empty .el-empty__description p),
:global(.ai-home-page.is-night-mode .chat-workspace__history-empty .el-empty__description p),
:global(.ai-home-page.is-night-mode .safe-claw__history-empty .el-empty__description p),
:global(.ai-home-page.is-night-mode .chat-workspace-history-dialog__empty .el-empty__description p),
:global(.ai-home-page.is-night-mode .safe-claw-history-dialog__empty .el-empty__description p) {
  color: #c5d1e2 !important;
}

:global(.ai-home-page.is-night-mode .el-empty__image) {
  opacity: 0.78 !important;
  filter: brightness(0.92) contrast(1.08) saturate(0.9);
}

:global(.ai-home-page.is-night-mode .capability-library__empty),
:global(.ai-home-page.is-night-mode .file-manager__empty),
:global(.ai-home-page.is-night-mode .chat-workspace__history-empty),
:global(.ai-home-page.is-night-mode .safe-claw__history-empty) {
  border-color: rgba(148, 163, 184, 0.2) !important;
  background: rgba(255, 255, 255, 0.035) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__brand) {
  color: #e5e7eb !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__logo) {
  border-radius: 12px;
  background: rgba(24, 24, 27, 0.88);
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  filter: brightness(0.82) saturate(0.92);
}

:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__menu),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__history),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__theme) {
  border-color: rgba(148, 163, 184, 0.28) !important;
  color: #e5e7eb !important;
  background: rgba(24, 24, 27, 0.88) !important;
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__menu:hover),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__history:hover),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__theme:hover) {
  border-color: rgba(96, 165, 250, 0.48) !important;
  color: #ffffff !important;
  background: rgba(30, 41, 59, 0.94) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__theme.is-night) {
  border-color: rgba(251, 191, 36, 0.34) !important;
  color: #fde68a !important;
  background: rgba(39, 39, 42, 0.92) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__menu .el-icon),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__menu svg),
:global(.ai-home-page.is-app-webview.is-night-mode .app-platform-header__history span) {
  color: inherit !important;
  fill: currentColor !important;
  stroke: currentColor !important;
}
</style>
