<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  Clock,
  CollectionTag,
  DArrowLeft,
  DArrowRight,
  Delete,
  Download,
  EditPen,
  Moon,
  MoreFilled,
  Plus,
  Refresh,
  Sunny,
} from '@element-plus/icons-vue';
import ZhijiSvg from '@/assets/icons/zhiji.svg?component';
import { platformTabs } from './data';

const props = defineProps({
  mobile: {
    type: Boolean,
    default: false,
  },
  tabs: {
    type: Array,
    default: () => platformTabs,
  },
  themeMode: {
    type: String,
    default: 'day',
  },
  historyPanel: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['toggle-theme']);
const activeTab = defineModel({ required: true });
const router = useRouter();
const manualCollapsed = ref(false);
const historyScrollRef = ref();
const isCollapsed = computed(() => manualCollapsed.value);
// Restored: day/night theme switch is visible again.
const showThemeSwitch = true;
const themeLabel = computed(() => (props.themeMode === 'night' ? '切换白天模式' : '切换黑夜模式'));

// 左上角品牌图标承担“回到蓝盾公共首页”的全局导航。
function goHome() {
  router.push({ name: 'homeIndex' });
}

function toggleCollapsed() {
  manualCollapsed.value = !manualCollapsed.value;
}

function expandCollapsedSidebar() {
  if (manualCollapsed.value) {
    manualCollapsed.value = false;
  }
}

async function scrollActiveHistoryIntoView() {
  if (!props.historyPanel?.activeSessionId || isCollapsed.value) return;
  await nextTick();
  const scrollWrap = historyScrollRef.value?.wrapRef;
  const activeRow = scrollWrap?.querySelector?.(`[data-history-session-id="${props.historyPanel.activeSessionId}"]`);
  activeRow?.scrollIntoView?.({ block: 'nearest' });
}

watch(() => props.historyPanel?.activeSessionId, scrollActiveHistoryIntoView);
watch(() => props.historyPanel?.sessions, scrollActiveHistoryIntoView, { deep: true });
</script>

<template>
  <nav v-if="mobile" class="platform-mobile-nav" :style="{ '--platform-tab-count': tabs.length }">
    <button v-for="tab in tabs" :key="tab.key" :class="[`is-${tab.key}`, { 'is-active': activeTab === tab.key }]" @click="activeTab = tab.key">
      <el-icon><component :is="tab.icon" /></el-icon>
      <span>{{ tab.label }}</span>
    </button>
  </nav>

  <aside v-else class="platform-sidebar" :class="{ 'is-collapsed': isCollapsed }" @mouseenter="expandCollapsedSidebar">
    <div class="platform-sidebar__brand">
      <button class="platform-sidebar__logo" type="button" title="返回蓝盾公共首页" @click="goHome">
        <ZhijiSvg class="platform-sidebar__logo-icon" />
      </button>
      <div class="platform-sidebar__brand-text">
        <div class="platform-sidebar__title">知几</div>
        <div class="platform-sidebar__subtitle">智能能力助手</div>
      </div>
      <div class="platform-sidebar__brand-actions">
        <el-tooltip v-if="showThemeSwitch" :content="themeLabel" placement="bottom" :show-after="180">
          <button class="platform-sidebar__theme" :class="`is-${themeMode}`" type="button" :title="themeLabel" @click="emit('toggle-theme')">
            <el-icon>
              <Sunny v-if="themeMode === 'night'" />
              <Moon v-else />
            </el-icon>
          </button>
        </el-tooltip>
        <button class="platform-sidebar__toggle" type="button" :title="isCollapsed ? '展开导航' : '收起导航'" @click="toggleCollapsed">
          <el-icon><component :is="isCollapsed ? DArrowRight : DArrowLeft" /></el-icon>
        </button>
      </div>
    </div>

    <div class="platform-sidebar__menu">
      <el-tooltip v-for="tab in tabs" :key="tab.key" :content="tab.label" placement="right" :disabled="!isCollapsed" :show-after="180">
        <button class="platform-sidebar__item" :class="[`is-${tab.key}`, { 'is-active': activeTab === tab.key }]" @click="activeTab = tab.key">
          <el-icon><component :is="tab.icon" /></el-icon>
          <span>{{ tab.label }}</span>
        </button>
      </el-tooltip>
    </div>

    <div v-if="historyPanel && !isCollapsed" class="platform-sidebar__history">
      <div class="platform-sidebar__history-head">
        <span>
          <el-icon class="platform-sidebar__history-clock"><Clock /></el-icon>
          历史会话
          <em>{{ historyPanel.count || historyPanel.sessions?.length || 0 }} 条</em>
        </span>
        <div>
          <button type="button" title="刷新会话" :class="{ 'is-loading': historyPanel.loading }" @click="historyPanel.onRefresh?.()">
            <el-icon><Refresh /></el-icon>
          </button>
          <button type="button" title="新会话" @click="historyPanel.onCreate?.()">
            <el-icon><Plus /></el-icon>
          </button>
        </div>
      </div>
      <el-scrollbar ref="historyScrollRef" class="platform-sidebar__history-scroll">
        <div class="platform-sidebar__history-list">
          <div v-if="!historyPanel.sessions?.length" class="platform-sidebar__history-empty">{{ historyPanel.emptyText || '暂无历史会话' }}</div>
          <div
            v-for="session in historyPanel.sessions"
            :key="session.id"
            class="platform-sidebar__history-row"
            :data-history-session-id="session.id"
            :class="{ 'is-active': historyPanel.activeSessionId === session.id, 'is-pinned': session.isPinned }">
            <button class="platform-sidebar__history-session" type="button" @click="historyPanel.onSelect?.(session.id)">
              <span>
                <i v-if="session.isPinned" class="platform-sidebar__history-pin">置顶</i>
                {{ session.title }}
              </span>
              <em v-if="session.updateTimeText">{{ session.updateTimeText }}</em>
            </button>
            <el-dropdown trigger="click" @command="(command) => historyPanel.onCommand?.(command, session)">
              <button class="platform-sidebar__history-menu" type="button" title="会话操作" @click.stop>
                <el-icon><MoreFilled /></el-icon>
              </button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="session.isPinned ? 'unpin' : 'pin'">
                    <el-icon><CollectionTag /></el-icon>
                    {{ session.isPinned ? '取消置顶' : '置顶' }}
                  </el-dropdown-item>
                  <el-dropdown-item command="rename">
                    <el-icon><EditPen /></el-icon>
                    重命名会话
                  </el-dropdown-item>
                  <el-dropdown-item command="export">
                    <el-icon><Download /></el-icon>
                    导出会话
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" class="platform-sidebar__history-danger" divided>
                    <el-icon><Delete /></el-icon>
                    删除会话
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-scrollbar>
      <button v-if="historyPanel.hasMore" class="platform-sidebar__history-more" type="button" @click="historyPanel.onViewAll?.()">查看全部</button>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.platform-sidebar {
  position: relative;
  z-index: 3;
  display: flex;
  width: 236px;
  height: calc(100% - 28px);
  flex: 0 0 236px;
  flex-direction: column;
  margin: 14px 0 14px 14px;
  padding: 10px;
  overflow: hidden;
  border: 1px solid rgba(226, 232, 240, 0.72);
  border-radius: 28px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(250, 252, 255, 0.84)), rgba(255, 255, 255, 0.72);
  box-shadow:
    0 24px 60px rgba(15, 23, 42, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.88);
  color: #1f2937;
  font-size: 14px;
  line-height: normal;
  backdrop-filter: blur(18px);
  transition:
    width 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    flex-basis 0.32s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.24s ease,
    background 0.24s ease;

  &::before {
    position: absolute;
    inset: 0 0 auto;
    height: 118px;
    content: '';
    background: linear-gradient(180deg, rgba(22, 119, 255, 0.08), rgba(22, 119, 255, 0));
    opacity: 0.8;
    pointer-events: none;
  }

  &::after {
    position: absolute;
    inset: auto 18px 16px;
    height: 1px;
    content: '';
    background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.3), transparent);
    pointer-events: none;
  }

  &.is-collapsed {
    width: 76px;
    flex-basis: 76px;
    padding-right: 8px;
    padding-left: 8px;
    border-radius: 26px;
    background: rgba(255, 255, 255, 0.88);
    box-shadow:
      0 22px 52px rgba(15, 23, 42, 0.07),
      inset 0 1px 0 rgba(255, 255, 255, 0.88);
  }
}

.platform-sidebar__brand {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 6px 74px 12px 6px;
  border-radius: 22px;
  background: transparent;

  &::after {
    position: absolute;
    right: 8px;
    bottom: 0;
    left: 8px;
    height: 1px;
    content: '';
    background: rgba(226, 232, 240, 0.76);
  }
}

.platform-sidebar__brand-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  transition:
    opacity 0.18s ease,
    transform 0.22s ease,
    width 0.24s ease;
}

.platform-sidebar__brand-actions {
  position: absolute;
  top: 10px;
  right: 6px;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

.platform-sidebar__logo {
  display: grid;
  width: 40px;
  height: 40px;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 13px;
  background: transparent;
  box-shadow: none;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 24px rgba(247, 83, 0, 0.12);
  }
}

.platform-sidebar__logo-icon {
  width: 40px;
  height: 40px;
}

.platform-sidebar__title {
  color: #0f172a;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0;
}

.platform-sidebar__subtitle {
  margin-top: 4px;
  color: #64748b;
  font-size: 12px;
}

.platform-sidebar__menu {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 0 0;
}

.platform-sidebar__history {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(226, 232, 240, 0.72);
}

.platform-sidebar__history-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #334155;
  font-size: 13px;
  font-weight: 700;

  > span,
  > div {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  em {
    color: #94a3b8;
    font-size: 11px;
    font-style: normal;
    font-weight: 600;
  }

  button {
    display: grid;
    width: 28px;
    height: 28px;
    padding: 0;
    place-items: center;
    border: 1px solid rgba(226, 232, 240, 0.82);
    border-radius: 10px;
    color: #64748b;
    background: rgba(255, 255, 255, 0.74);
    cursor: pointer;
    transition:
      color 0.18s ease,
      border-color 0.18s ease,
      background 0.18s ease,
      transform 0.18s ease;

    &:hover {
      transform: translateY(-1px);
      color: #1677ff;
      border-color: rgba(22, 119, 255, 0.24);
      background: #ffffff;
    }

    &.is-loading .el-icon {
      animation: platform-history-spin 0.9s linear infinite;
    }
  }
}

.platform-sidebar__history-clock {
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  color: #334155;
  font-size: 12px;

  :deep(svg) {
    width: 12px;
    height: 12px;
    stroke-width: 2.4;
  }
}

.platform-sidebar__history-scroll {
  flex: 1;
  min-height: 0;
  margin-top: 10px;

  :deep(.el-scrollbar__bar) {
    display: none;
  }

  :deep(.el-scrollbar__wrap) {
    scrollbar-width: none;
  }

  :deep(.el-scrollbar__wrap::-webkit-scrollbar) {
    width: 0;
    height: 0;
  }
}

.platform-sidebar__history-list {
  padding-right: 2px;
}

.platform-sidebar__history-empty {
  display: grid;
  min-height: 72px;
  place-items: center;
  border: 1px dashed rgba(203, 213, 225, 0.86);
  border-radius: 14px;
  color: #94a3b8;
  font-size: 12px;
  background: rgba(248, 250, 252, 0.66);
}

.platform-sidebar__history-row {
  position: relative;
  display: flex;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding: 0 4px 0 10px;
  border: 1px solid transparent;
  border-radius: 10px;
  color: #475569;
  background: transparent;
  transition:
    color 0.18s ease,
    background 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;

  & + & {
    margin-top: 6px;
  }

  &:hover,
  &.is-active {
    color: #0f172a;
    border-color: rgba(22, 119, 255, 0.12);
    background: rgba(22, 119, 255, 0.07);
    box-shadow: none;
  }

  &.is-active::before {
    position: absolute;
    top: 10px;
    bottom: 10px;
    left: 0;
    width: 3px;
    border-radius: 0 999px 999px 0;
    background: #1677ff;
    content: '';
  }

  &.is-pinned {
    background: rgba(22, 119, 255, 0.055);
  }
}

.platform-sidebar__history-session {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  padding: 0;
  border: 0;
  color: inherit;
  background: transparent;
  text-align: left;
  cursor: pointer;

  span,
  em {
    display: block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    font-size: 13px;
    font-weight: 650;
  }

  em {
    color: #94a3b8;
    font-size: 11px;
    font-style: normal;
    font-weight: 500;
  }
}

.platform-sidebar__history-pin {
  display: inline-flex;
  height: 18px;
  align-items: center;
  margin-right: 6px;
  padding: 0 5px;
  border-radius: 4px;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.1);
  font-size: 11px;
  font-style: normal;
  font-weight: 700;
  line-height: 18px;
  vertical-align: 1px;
}

.platform-sidebar__history-menu {
  display: grid;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 8px;
  color: #94a3b8;
  background: transparent;
  cursor: pointer;

  &:hover {
    color: #1677ff;
    background: rgba(22, 119, 255, 0.08);
  }
}

.platform-sidebar__history-more {
  position: relative;
  z-index: 2;
  display: inline-flex;
  height: 32px;
  align-items: center;
  justify-content: center;
  margin: 8px 8px 0;
  border: 0 !important;
  border-radius: 999px;
  color: #2563eb;
  background: #f2f7ff !important;
  background-color: #f2f7ff !important;
  background-image: none;
  outline: 0 !important;
  appearance: none;
  isolation: isolate;
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  text-decoration-line: none;
  text-decoration-color: transparent;
  box-shadow: none !important;
  -webkit-tap-highlight-color: transparent;
  transition:
    color 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease;

  &:focus,
  &:focus-visible,
  &:active {
    border: 0 !important;
    background: #f2f7ff !important;
    background-color: #f2f7ff !important;
    background-image: none !important;
    outline: 0 !important;
    text-decoration: none;
    text-decoration-line: none;
    box-shadow: none !important;
  }

  &::before,
  &::after {
    display: none;
    content: none;
  }

  &:hover {
    color: #ffffff;
    background: #1677ff !important;
    background-color: #1677ff !important;
  }
}

:deep(.platform-sidebar__history-danger) {
  color: #ef4444;
}

@keyframes platform-history-spin {
  to {
    transform: rotate(360deg);
  }
}

.platform-sidebar__theme {
  position: relative;
  z-index: 1;
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  padding: 0;
  place-items: center;
  border: 1px solid rgba(226, 232, 240, 0.86);
  border-radius: 11px;
  color: #526174;
  background: #fff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.05);
  cursor: pointer;
  font: inherit;
  transition:
    transform 0.2s ease,
    color 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;

  .el-icon {
    color: #1677ff;
    font-size: 17px;
    background: transparent;
    box-shadow: none;

    :deep(svg) {
      display: block;
      width: 17px;
      height: 17px;
      transform-box: fill-box;
      transform-origin: center;
    }
  }

  &.is-day .el-icon :deep(svg) {
    transform: translate(1px, -0.5px);
  }

  &:hover {
    transform: translateY(-1px);
    color: #1677ff;
    border-color: rgba(22, 119, 255, 0.22);
    background: #fff;
    box-shadow: 0 12px 24px rgba(22, 119, 255, 0.12);
  }
}

.platform-sidebar__toggle {
  position: relative;
  z-index: 2;
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  padding: 0;
  place-items: center;
  border: 1px solid rgba(226, 232, 240, 0.86);
  border-radius: 11px;
  color: #526174;
  background: #fff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.05);
  cursor: pointer;
  backdrop-filter: blur(16px);
  transition:
    transform 0.2s ease,
    color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    color: #1677ff;
    background: #fff;
    box-shadow: 0 12px 24px rgba(22, 119, 255, 0.12);
  }
}

.platform-sidebar__item,
.platform-mobile-nav button {
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
}

.platform-sidebar__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 48px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 15px;
  color: #475569;
  text-align: left;
  overflow: hidden;
  transition:
    transform 0.2s ease,
    color 0.2s ease,
    background 0.2s ease,
    box-shadow 0.2s ease;

  &::before {
    position: absolute;
    top: 9px;
    right: 8px;
    bottom: 9px;
    left: 8px;
    z-index: 0;
    content: '';
    border-radius: 14px;
    background: #f3f7ff;
    opacity: 0;
    transform: scale(0.96);
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }

  .el-icon {
    position: relative;
    z-index: 1;
    display: grid;
    width: 32px;
    height: 32px;
    flex: 0 0 32px;
    place-items: center;
    border-radius: 12px;
    color: #64748b;
    background: #f8fafc;
    box-shadow: none;
    font-size: 17px;
    transition:
      transform 0.2s ease,
      color 0.2s ease,
      background 0.2s ease,
      box-shadow 0.2s ease;
  }

  span {
    position: relative;
    z-index: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    transition:
      opacity 0.18s ease,
      transform 0.22s ease,
      width 0.24s ease;
  }

  &:hover,
  &.is-active {
    border-color: rgba(226, 232, 240, 0.68);
    color: #1677ff;
    background: #fff;
    box-shadow:
      0 12px 26px rgba(15, 23, 42, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.9);
  }

  &.is-active {
    border-color: rgba(22, 119, 255, 0.26);
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(239, 246, 255, 0.92));
    box-shadow:
      0 14px 28px rgba(22, 119, 255, 0.12),
      inset 0 0 0 1px rgba(255, 255, 255, 0.96);
  }

  &:hover {
    transform: translateX(3px);
  }

  &:hover .el-icon,
  &.is-active .el-icon {
    color: #fff;
    background: linear-gradient(135deg, #1677ff, #38bdf8);
    box-shadow: 0 10px 20px rgba(22, 119, 255, 0.22);
    transform: translateY(-1px);
  }

  &.is-safeClaw .el-icon {
    font-size: 27px;
  }

  &.is-active::before {
    opacity: 1;
    transform: scale(1);
  }

  &.is-active span {
    font-weight: 700;
  }
}

.platform-sidebar.is-collapsed {
  .platform-sidebar__brand {
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    min-height: 122px;
    padding: 8px 0 10px;
    background: transparent;

    &::after {
      right: 10px;
      left: 10px;
    }
  }

  .platform-sidebar__brand-actions {
    position: static;
    flex-direction: column;
    gap: 6px;
  }

  .platform-sidebar__brand-text {
    height: 0;
    flex: 0 0 0;
    width: 0;
    overflow: hidden;
    transform: translateX(-8px);
    opacity: 0;
    pointer-events: none;
  }

  .platform-sidebar__menu {
    align-items: center;
    padding: 12px 0 0;
  }

  .platform-sidebar__item {
    width: 46px;
    justify-content: center;
    gap: 0;
    padding: 0;

    span {
      width: 0;
      transform: translateX(-8px);
      opacity: 0;
    }

    &.is-active {
      border-color: rgba(22, 119, 255, 0.24);
      background: rgba(255, 255, 255, 0.96);
      box-shadow: 0 12px 26px rgba(22, 119, 255, 0.16);
    }

    .platform-sidebar__item.is-safeClaw .el-icon {
      font-size: 31px;
    }
  }

  .platform-sidebar__toggle {
    width: 32px;
    height: 32px;
    flex-basis: 32px;
  }

  .platform-sidebar__theme {
    width: 32px;
    height: 32px;
    flex-basis: 32px;
    padding: 0;
  }
}

:global(.ai-home-page.is-night-mode) .platform-sidebar {
  border-color: rgba(148, 163, 184, 0.18);
  color: #dbeafe;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.78), rgba(30, 41, 59, 0.64)), rgba(15, 23, 42, 0.64);
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

:global(.ai-home-page.is-night-mode) .platform-sidebar.is-collapsed {
  background: rgba(15, 23, 42, 0.7);
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__title {
  color: #eff6ff;
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__subtitle,
:global(.ai-home-page.is-night-mode) .platform-sidebar__item,
:global(.ai-home-page.is-night-mode) .platform-sidebar__history-head,
:global(.ai-home-page.is-night-mode) .platform-sidebar__theme {
  color: #b6c6db;
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__toggle,
:global(.ai-home-page.is-night-mode) .platform-sidebar__theme,
:global(.ai-home-page.is-night-mode) .platform-sidebar__history-head button,
:global(.ai-home-page.is-night-mode) .platform-sidebar__item .el-icon {
  border-color: rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.46);
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__item:hover,
:global(.ai-home-page.is-night-mode) .platform-sidebar__item.is-active,
:global(.ai-home-page.is-night-mode) .platform-sidebar__history-row:hover,
:global(.ai-home-page.is-night-mode) .platform-sidebar__history-row.is-active,
:global(.ai-home-page.is-night-mode) .platform-sidebar__theme:hover {
  color: #93c5fd;
  background: rgba(30, 41, 59, 0.78);
  border-color: rgba(96, 165, 250, 0.28);
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__history {
  border-top-color: rgba(148, 163, 184, 0.18);
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__history-empty {
  color: #94a3b8;
  border-color: rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.28);
}

:global(.ai-home-page.is-night-mode) .platform-sidebar__history-menu,
:global(.ai-home-page.is-night-mode) .platform-sidebar__history-more {
  background: rgba(15, 23, 42, 0.4);
}

:global(body.ai-platform-night-mode) .platform-sidebar {
  width: 248px !important;
  flex-basis: 248px !important;
  margin: 12px 0 12px 12px !important;
  padding: 12px !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
  border-radius: 24px !important;
  background: #161616 !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar.is-collapsed {
  width: 76px !important;
  flex-basis: 76px !important;
  padding-right: 8px !important;
  padding-left: 8px !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar::before,
:global(body.ai-platform-night-mode) .platform-sidebar::after {
  display: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__brand {
  min-height: 56px;
  padding: 4px 70px 12px 2px;
  border-radius: 0;
}

:global(body.ai-platform-night-mode) .platform-sidebar__brand::after,
:global(body.ai-platform-night-mode) .platform-sidebar__history {
  border-color: rgba(255, 255, 255, 0.1) !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__title {
  color: #e5e7eb !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__subtitle,
:global(body.ai-platform-night-mode) .platform-sidebar__history-head,
:global(body.ai-platform-night-mode) .platform-sidebar__history-clock {
  color: #7f8da3 !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__theme,
:global(body.ai-platform-night-mode) .platform-sidebar__toggle,
:global(body.ai-platform-night-mode) .platform-sidebar__history-head button {
  width: 30px !important;
  height: 30px !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
  border-radius: 10px !important;
  color: #a7b0c0 !important;
  background: #202020 !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__menu {
  gap: 4px;
  padding-top: 12px;
}

:global(body.ai-platform-night-mode) .platform-sidebar__item {
  height: 42px;
  padding: 0 8px;
  border: 0 !important;
  border-radius: 12px;
  color: #c7ced8 !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__item::before {
  display: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__item .el-icon {
  width: 28px;
  height: 28px;
  flex-basis: 28px;
  border: 0 !important;
  color: #8fa0b4 !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__item.is-safeClaw .el-icon {
  font-size: 23px !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__item:hover,
:global(body.ai-platform-night-mode) .platform-sidebar__item.is-active {
  color: #f4f7fb !important;
  background: #262626 !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__item:hover .el-icon,
:global(body.ai-platform-night-mode) .platform-sidebar__item.is-active .el-icon {
  color: #78a8ff !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history {
  margin-top: 12px;
  padding-top: 12px;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-row {
  min-height: 42px;
  padding: 0 2px 0 8px;
  border: 0 !important;
  border-radius: 10px;
  color: #7f8da3 !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-row:hover,
:global(body.ai-platform-night-mode) .platform-sidebar__history-row.is-active {
  color: #dbe5f4 !important;
  background: rgba(255, 255, 255, 0.055) !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-row.is-active::before {
  background: #4f8cff !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-session span {
  color: inherit;
  font-size: 12px;
  font-weight: 650;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-session em {
  color: #66758a !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-menu {
  width: 22px;
  height: 22px;
  flex-basis: 22px;
  border-radius: 7px;
  color: #5f6e82 !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-row:hover .platform-sidebar__history-menu {
  color: #9fb0c8 !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-menu:hover {
  color: #d8e6fb !important;
  background: rgba(255, 255, 255, 0.08) !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-more {
  height: 30px;
  margin: 8px 4px 0;
  border-color: rgba(79, 140, 255, 0.22) !important;
  color: #8db4ff !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar__history-more:hover {
  color: #ffffff !important;
  background: rgba(79, 140, 255, 0.18) !important;
}

:global(body.ai-platform-night-mode) .platform-sidebar.is-collapsed .platform-sidebar__brand {
  padding-right: 0;
}

:global(body.ai-platform-night-mode) .platform-sidebar.is-collapsed .platform-sidebar__item {
  width: 46px;
  justify-content: center;
}

:global(.ai-home-page.is-night-mode .platform-sidebar) {
  border-color: rgba(255, 255, 255, 0.08) !important;
  color: #e5e7eb !important;
  background: rgba(22, 22, 22, 0.92) !important;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar.is-collapsed) {
  background: rgba(22, 22, 22, 0.92) !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar::before),
:global(.ai-home-page.is-night-mode .platform-sidebar::after) {
  display: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__brand::after),
:global(.ai-home-page.is-night-mode .platform-sidebar__history) {
  border-color: rgba(255, 255, 255, 0.1) !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__title) {
  color: #f4f7fb !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__subtitle),
:global(.ai-home-page.is-night-mode .platform-sidebar__history-head),
:global(.ai-home-page.is-night-mode .platform-sidebar__history-clock) {
  color: #c5cfdd !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-head em),
:global(.ai-home-page.is-night-mode .platform-sidebar__history-session em) {
  color: #9fb0c8 !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__theme),
:global(.ai-home-page.is-night-mode .platform-sidebar__toggle),
:global(.ai-home-page.is-night-mode .platform-sidebar__history-head button) {
  border-color: rgba(255, 255, 255, 0.1) !important;
  color: #a7b0c0 !important;
  background: rgba(32, 32, 32, 0.96) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__theme .el-icon) {
  color: #78a8ff !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__item) {
  border-color: transparent !important;
  color: #d9e2ef !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__item::before) {
  display: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__item .el-icon) {
  color: #b7c5d8 !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__item:hover),
:global(.ai-home-page.is-night-mode .platform-sidebar__item.is-active) {
  color: #ffffff !important;
  border-color: transparent !important;
  background: rgba(255, 255, 255, 0.065) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__item:hover .el-icon),
:global(.ai-home-page.is-night-mode .platform-sidebar__item.is-active .el-icon) {
  color: #78a8ff !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-row) {
  color: #d6dfeb !important;
  border-color: transparent !important;
  background: transparent !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-row:hover),
:global(.ai-home-page.is-night-mode .platform-sidebar__history-row.is-active) {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.078) !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-empty) {
  border-color: rgba(148, 163, 184, 0.24) !important;
  color: #c5d1e2 !important;
  background: rgba(255, 255, 255, 0.045) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.045) !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-session span) {
  color: inherit !important;
  font-weight: 700 !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-pin) {
  color: #bfdbfe !important;
  background: rgba(96, 165, 250, 0.2) !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-menu) {
  color: #96a8bf !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-menu:hover),
:global(.ai-home-page.is-night-mode .platform-sidebar__history-row:hover .platform-sidebar__history-menu) {
  color: #d8e6fb !important;
  background: rgba(255, 255, 255, 0.08) !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-more) {
  border-color: rgba(79, 140, 255, 0.24) !important;
  color: #8db4ff !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .platform-sidebar__history-more:hover) {
  color: #ffffff !important;
  background: rgba(79, 140, 255, 0.18) !important;
}

.platform-mobile-nav {
  display: none;
}

@media (max-width: 960px) {
  .platform-sidebar {
    display: none;
  }

  .platform-mobile-nav {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 24;
    display: grid;
    height: calc(64px + env(safe-area-inset-bottom));
    grid-template-columns: repeat(var(--platform-tab-count), minmax(0, 1fr));
    padding: 6px 16px calc(6px + env(safe-area-inset-bottom));
    border-top: 1px solid rgba(226, 232, 240, 0.72);
    background: rgba(255, 255, 255, 0.92);
    box-shadow: 0 -8px 24px rgba(15, 23, 42, 0.05);
    backdrop-filter: blur(16px);

    button {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-width: 0;
      height: 52px;
      border-radius: 14px;
      color: #94a3b8;
      font-size: 11px;
      line-height: 1.2;
      transition:
        color 0.18s ease,
        background 0.18s ease;

      .el-icon {
        font-size: 19px;
      }

      &.is-safeClaw .el-icon {
        font-size: 27px;
      }

      span {
        max-width: 64px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      &.is-active {
        color: #1677ff;
        background: rgba(22, 119, 255, 0.08);
      }
    }
  }
}
</style>
