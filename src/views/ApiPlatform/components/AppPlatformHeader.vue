<script setup>
import { computed } from 'vue';
import { Clock, Menu, Moon, Sunny } from '@element-plus/icons-vue';
import ZhijiSvg from '@/assets/icons/zhiji.svg?component';
import { platformTabs } from './data';

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
  tabs: {
    type: Array,
    default: () => platformTabs,
  },
  themeMode: {
    type: String,
    default: 'day',
  },
});

const emit = defineEmits(['update:modelValue', 'toggle-theme']);

const activeTab = computed(() => props.tabs.find((tab) => tab.key === props.modelValue) || props.tabs[0]);
const dropdownTabs = computed(() => props.tabs.filter((tab) => tab.key !== props.modelValue));
const showHistoryButton = computed(() => ['chat', 'capabilities', 'safeClaw'].includes(props.modelValue));
// Restored: day/night theme switch is visible again.
const showThemeSwitch = true;
const themeIcon = computed(() => (props.themeMode === 'night' ? Sunny : Moon));
const themeLabel = computed(() => (props.themeMode === 'night' ? '白天模式' : '黑夜模式'));
const dropdownPopperClass = computed(() => `app-platform-header__popper${props.themeMode === 'night' ? ' is-night-mode' : ''}`);

function selectTab(tabKey) {
  emit('update:modelValue', tabKey);
}

function openHistory() {
  window.dispatchEvent(new CustomEvent('ai-platform-open-history', { detail: { tab: props.modelValue } }));
}
</script>

<template>
  <header class="app-platform-header">
    <div class="app-platform-header__brand">
      <ZhijiSvg class="app-platform-header__logo" />
      <div class="app-platform-header__text">
        <strong>知几</strong>
        <span>{{ activeTab?.label || '智能助手' }}</span>
      </div>
    </div>

    <div class="app-platform-header__actions">
      <button
        v-if="showThemeSwitch"
        class="app-platform-header__menu app-platform-header__theme"
        :class="`is-${themeMode}`"
        type="button"
        :title="themeLabel"
        @click="emit('toggle-theme')">
        <el-icon><component :is="themeIcon" /></el-icon>
      </button>
      <button
        v-if="showHistoryButton"
        class="app-platform-header__menu app-platform-header__history"
        type="button"
        title="历史会话"
        @click="openHistory">
        <el-icon><Clock /></el-icon>
        <span>历史</span>
      </button>
      <el-dropdown trigger="click" placement="bottom-end" :popper-class="dropdownPopperClass" @command="selectTab">
        <button class="app-platform-header__menu" type="button" title="切换模块">
          <el-icon><Menu /></el-icon>
        </button>
        <template #dropdown>
          <div class="app-platform-header__dropdown-panel">
            <div class="app-platform-header__dropdown-title">切换模块</div>
            <el-dropdown-menu class="app-platform-header__dropdown">
              <el-dropdown-item v-for="tab in dropdownTabs" :key="tab.key" :command="tab.key">
                <span class="app-platform-header__dropdown-icon">
                  <el-icon><component :is="tab.icon" /></el-icon>
                </span>
                <span>{{ tab.label }}</span>
              </el-dropdown-item>
            </el-dropdown-menu>
            <div v-if="!dropdownTabs.length" class="app-platform-header__dropdown-empty">已是当前模块</div>
          </div>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-platform-header {
  position: relative;
  z-index: 24;
  display: flex;
  height: 54px;
  flex: 0 0 54px;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  border-bottom: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}

.app-platform-header__brand {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}

.app-platform-header__logo {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
}

.app-platform-header__text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  line-height: 1.2;

  strong {
    color: #0f172a;
    font-size: 16px;
    font-weight: 800;
  }

  span {
    max-width: 180px;
    overflow: hidden;
    color: #64748b;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.app-platform-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-platform-header__menu {
  display: inline-flex;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 0;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 50%;
  color: #334155;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.05);
  cursor: pointer;
  backdrop-filter: blur(12px);

  .el-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 19px;

    :deep(svg) {
      display: block;
      width: 19px;
      height: 19px;
      transform-box: fill-box;
      transform-origin: center;
    }
  }
}

.app-platform-header__theme.is-day .el-icon :deep(svg) {
  transform: translate(1px, -0.5px);
}

.app-platform-header__history {
  width: auto;
  min-width: 66px;
  flex-basis: auto;
  padding: 0 12px;
  border-radius: 999px;
  color: #165dff;
  font-size: 13px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.84);
}

:global(.app-platform-header__popper.el-popper) {
  overflow: hidden;
  border: 1px solid rgba(226, 232, 240, 0.82);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow:
    0 20px 48px rgba(15, 23, 42, 0.16),
    0 4px 14px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(18px);
}

:global(.app-platform-header__popper .el-popper__arrow::before) {
  border-color: rgba(226, 232, 240, 0.82);
  background: rgba(255, 255, 255, 0.94);
}

:global(.app-platform-header__dropdown-panel) {
  width: 216px;
  padding: 10px;
}

:global(.app-platform-header__dropdown-title) {
  padding: 2px 4px 8px;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
}

:global(.app-platform-header__dropdown) {
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}

:global(.app-platform-header__dropdown .el-dropdown-menu__item) {
  display: flex;
  height: 50px;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
  padding: 0 10px;
  border-radius: 14px;
  color: #1e293b;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
}

:global(.app-platform-header__dropdown .el-dropdown-menu__item:first-child) {
  margin-top: 0;
}

:global(.app-platform-header__dropdown .el-dropdown-menu__item:hover) {
  color: #165dff;
  background: linear-gradient(135deg, rgba(22, 119, 255, 0.1), rgba(53, 194, 255, 0.08));
}

:global(.app-platform-header__dropdown-icon) {
  display: inline-flex;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  color: #165dff;
  background: rgba(22, 119, 255, 0.1);
}

:global(.app-platform-header__dropdown-icon .el-icon) {
  margin: 0;
  font-size: 18px;
}

:global(.app-platform-header__dropdown-empty) {
  padding: 18px 8px;
  color: #94a3b8;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__text strong {
  color: #eff6ff;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__text span {
  color: #b6c6db;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__menu {
  border-color: rgba(148, 197, 253, 0.24) !important;
  color: #e5f0ff !important;
  background: rgba(15, 23, 42, 0.82) !important;
  box-shadow:
    0 10px 22px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__history {
  border-color: rgba(96, 165, 250, 0.32) !important;
  color: #dbeafe !important;
  background: rgba(30, 64, 175, 0.38) !important;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__menu:hover,
:global(.ai-home-page.is-night-mode) .app-platform-header__history:hover {
  border-color: rgba(96, 165, 250, 0.48) !important;
  color: #ffffff !important;
  background: rgba(37, 99, 235, 0.5) !important;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__menu .el-icon,
:global(.ai-home-page.is-night-mode) .app-platform-header__menu svg,
:global(.ai-home-page.is-night-mode) .app-platform-header__history span {
  color: inherit !important;
  fill: currentColor;
}

:global(.ai-home-page.is-night-mode) .app-platform-header__theme.is-night {
  color: #fde68a !important;
  background: rgba(120, 53, 15, 0.34) !important;
  border-color: rgba(251, 191, 36, 0.34) !important;
}

:global(.app-platform-header__popper.el-popper:has(.app-platform-header__dropdown-panel)) {
  border-color: rgba(148, 197, 253, 0.18);
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper.el-popper),
:global(.app-platform-header__popper.el-popper.is-night-mode) {
  border-color: rgba(148, 197, 253, 0.18);
  background: rgba(15, 23, 42, 0.94);
  box-shadow:
    0 22px 52px rgba(0, 0, 0, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper .el-popper__arrow::before),
:global(.app-platform-header__popper.is-night-mode .el-popper__arrow::before) {
  border-color: rgba(148, 197, 253, 0.18);
  background: rgba(15, 23, 42, 0.94);
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper .app-platform-header__dropdown-title),
:global(.app-platform-header__popper.is-night-mode .app-platform-header__dropdown-title) {
  color: #93a4ba;
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper .app-platform-header__dropdown .el-dropdown-menu__item),
:global(.app-platform-header__popper.is-night-mode .app-platform-header__dropdown .el-dropdown-menu__item) {
  color: #dbeafe;
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper .app-platform-header__dropdown .el-dropdown-menu__item:hover),
:global(.app-platform-header__popper.is-night-mode .app-platform-header__dropdown .el-dropdown-menu__item:hover) {
  color: #ffffff;
  background: rgba(37, 99, 235, 0.24);
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper .app-platform-header__dropdown-icon),
:global(.app-platform-header__popper.is-night-mode .app-platform-header__dropdown-icon) {
  color: #bfdbfe;
  background: rgba(96, 165, 250, 0.14);
}

:global(.ai-home-page.is-night-mode) ~ :global(.app-platform-header__popper .app-platform-header__dropdown-empty),
:global(.app-platform-header__popper.is-night-mode .app-platform-header__dropdown-empty) {
  color: #64748b;
}
</style>
