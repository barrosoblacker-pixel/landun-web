<script setup lang="ts">
import LogoSvg from '@/assets/svg/blueshield.svg?component';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { usePermissionStore } from '@/store/permissionStore';
import { buildAuthSyncUrl, CHAT_PROXY_URL } from '@/utils/chat/auth';
import { onClickOutside } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { computed, ref, onBeforeUnmount } from 'vue';
import { useRoute, useRouter, type RouteRecordRaw } from 'vue-router';

const props = withDefaults(
  defineProps<{
    title?: string | object;
    showBadge?: boolean;
    customRouter?: boolean;
  }>(),
  {
    title: '蓝盾',
    showBadge: false,
    customRouter: false,
  }
);

const emit = defineEmits<{
  brandClick: [];
}>();

const router = useRouter();
const currentRoute = useRoute();
const { routesRegistry } = storeToRefs(usePermissionStore());
const isBrandMenuVisible = ref(false);

const visibleModuleList = computed(() => routesRegistry.value?.filter((item) => item?.meta?.visible) ?? []);

const brandMenuRef = ref<HTMLElement | null>(null);
const enterTimer = ref<number | null>(null);
const leaveTimer = ref<number | null>(null);

const showMenu = () => {
  if (leaveTimer.value) {
    clearTimeout(leaveTimer.value);
    leaveTimer.value = null;
  }
  if (!isBrandMenuVisible.value && !enterTimer.value) {
    enterTimer.value = window.setTimeout(() => {
      isBrandMenuVisible.value = true;
      enterTimer.value = null;
    }, 250); // 250ms hover delay
  }
};

const hideMenu = () => {
  if (enterTimer.value) {
    clearTimeout(enterTimer.value);
    enterTimer.value = null;
  }
  if (isBrandMenuVisible.value && !leaveTimer.value) {
    leaveTimer.value = window.setTimeout(() => {
      isBrandMenuVisible.value = false;
      leaveTimer.value = null;
    }, 200); // 200ms close delay
  }
};

const closeMenuImmediately = () => {
  isBrandMenuVisible.value = false;
  if (enterTimer.value) {
    clearTimeout(enterTimer.value);
    enterTimer.value = null;
  }
  if (leaveTimer.value) {
    clearTimeout(leaveTimer.value);
    leaveTimer.value = null;
  }
};

onClickOutside(brandMenuRef, () => {
  closeMenuImmediately();
});

onBeforeUnmount(() => {
  if (enterTimer.value) clearTimeout(enterTimer.value);
  if (leaveTimer.value) clearTimeout(leaveTimer.value);
});

function getVisibleChildren(route: RouteRecordRaw) {
  return route.children?.filter((item) => item?.meta?.visible !== false) ?? [];
}

function getFirstAvailableRoute(route: RouteRecordRaw): RouteRecordRaw {
  const firstChild = getVisibleChildren(route)[0];
  return firstChild ? getFirstAvailableRoute(firstChild) : route;
}

function pushRoute(route: RouteRecordRaw) {
  const target = getFirstAvailableRoute(route);
  if (target.name) {
    router.push({ name: target.name });
  } else if (target.path) {
    router.push(target.path);
  }
}

function handleBrandClick() {
  if (props.customRouter) {
    emit('brandClick');
    return;
  }
  router.push({ name: 'homeIndex' });
}

function handleModuleClick(route: RouteRecordRaw) {
  closeMenuImmediately();
  if (route.name === 'PRODUCTION_SCREEN_LAYOUT') {
    const url = new URL(route.path || '/', window.location.origin);
    window.open(url.href, 'PRODUCTION_SCREEN_LAYOUT');
    return;
  }
  if (route.name === 'CONSTRUCTIONPLAN') {
    window.open(route.path);
    return;
  }
  if (route.name === 'GRIDMANAGEMENT') {
    const url = new URL(route.path || '/', window.location.origin);
    window.open(url.href, 'GRIDMANAGEMENT');
    return;
  }
  if (route.name === 'AGENT') {
    const agentChatId = '80ce880ee62d11f0bc047ebe7deeea10';
    window.open(
      buildAuthSyncUrl(window.location.origin, route.path || '/', {
        agentChatId,
      })
    );
    return;
  }
  if (route.name === 'RAGFLOW') {
    window.open(buildAuthSyncUrl(CHAT_PROXY_URL), '_blank');
    return;
  }
  if (route.name === 'REMINDER') {
    const url = new URL('/reminder', window.location.origin);
    window.open(url.href, 'REMINDER');
    return;
  }
  pushRoute(route);
}

function handleChildClick(route: RouteRecordRaw) {
  closeMenuImmediately();
  pushRoute(route);
}

function isChildActive(route: RouteRecordRaw): boolean {
  const visibleChildren = getVisibleChildren(route);
  return (
    currentRoute.name === route.name ||
    currentRoute.matched.some((item) => item.name === route.name) ||
    visibleChildren.some((child) => isChildActive(child))
  );
}
</script>

<template>
  <div class="brand-menu" ref="brandMenuRef" @mouseenter="showMenu" @mouseleave="hideMenu">
    <button class="brand-entry" type="button" @click="handleBrandClick" @mouseenter="showMenu" @mouseleave="hideMenu">
      <span class="brand-logo">
        <LogoSvg />
      </span>
      <span class="brand-text">
        <span class="brand-title">{{ title }}</span>
        <span v-if="showBadge" class="brand-badge">标准版</span>
      </span>
    </button>
    <Transition name="brand-panel">
      <div
        class="brand-menu-panel"
        v-if="visibleModuleList.length && isBrandMenuVisible"
        @mouseenter="showMenu"
        @mouseleave="hideMenu"
        @click="closeMenuImmediately">
        <div class="brand-menu-content-wrap">
          <div class="brand-menu-content" @mousemove.stop>
            <section class="brand-module-card" v-for="module in visibleModuleList" :key="String(module.name)" @click.stop>
              <header class="brand-module-header" @click="handleModuleClick(module)">
                <span class="brand-module-icon">
                  <SvgIcon v-if="module.meta?.icon" :icon="module.meta.icon as string" :size="30" />
                  <LogoSvg v-else />
                </span>
                <span class="brand-module-title">{{ module.meta?.title }}</span>
              </header>
              <div class="brand-module-body" v-if="getVisibleChildren(module).length">
                <button
                  v-for="child in getVisibleChildren(module)"
                  :key="String(child.name)"
                  class="brand-menu-item"
                  :class="{ 'is-active': isChildActive(child) }"
                  type="button"
                  @click="handleChildClick(child)">
                  {{ child.meta?.title }}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
.brand-menu {
  position: relative;
  display: flex;
  align-items: center;
  align-self: stretch;

  &::after {
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 2199;
    display: none;
    width: 100vw;
    height: 28px;
    content: '';
  }

  &:hover::after {
    display: block;
  }
}

.brand-entry {
  display: flex;
  align-items: center;
  min-width: 132px;
  height: 100%;
  // padding: 0 14px 0 20px;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.brand-logo {
  display: inline-flex;
  width: 40px;
  height: 40px;
  flex: 0 0 auto;
}

.brand-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 8px;
}

.brand-title {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.25;
  color: #000;
}

.brand-badge {
  padding: 0 4px;
  margin-top: 2px;
  font-size: 11px;
  line-height: 18px;
  color: #2289f7;
  background: #dde9f9;
  border-radius: 4px;
}

.brand-menu-panel {
  position: fixed;
  top: 56px;
  left: 0;
  z-index: 2200;
  width: 100vw;
  height: calc(100vh - 56px);
  padding: 28px 30px 48px;
  overflow-y: auto;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(12px);
  border-top: 1px solid #edf0f5;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.08);
}

.brand-panel-enter-active,
.brand-panel-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.24s ease,
    backdrop-filter 0.24s ease;
}

.brand-panel-enter-from,
.brand-panel-leave-to {
  opacity: 0;
  backdrop-filter: blur(0);
  transform: translateY(-12px) scale(0.99);
}

.brand-menu-content-wrap {
  width: 100%;
  max-width: 100%;
}

.brand-menu-content {
  column-count: 6;
  column-gap: 10px;
  width: 100%;
  animation: brand-content-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.brand-module-card {
  display: inline-block;
  width: 100%;
  margin: 0 0 7px;
  overflow: hidden;
  break-inside: avoid;
  color: #666d78;
  background: rgba(248, 249, 251, 0.94);
  border: 1px solid #e4e7ed;
  border-radius: 16px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease,
    background-color 0.18s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.98);
    border-color: #e4e7ed;
    box-shadow: 0 18px 36px rgba(15, 23, 42, 0.14);
    transform: translateY(-3px);
  }
}

.brand-module-header {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 12px 18px;
  color: #222831;
  cursor: pointer;
  border-bottom: 1px solid #e4e7ed;
}

.brand-module-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  border-radius: 12px;

  :deep(svg) {
    display: block;
    max-width: 100%;
    max-height: 100%;
    filter: drop-shadow(0 6px 12px rgba(30, 73, 150, 0.14));
  }
}

.brand-module-title {
  overflow: hidden;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-module-body {
  padding: 14px 18px 12px 44px;
}

.brand-menu-item {
  display: block;
  width: 100%;
  min-height: 38px;
  padding: 6px 8px;
  margin-bottom: 8px;
  font-size: 16px;
  line-height: 1.2;
  color: #6b6f76;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 8px;

  &::before {
    display: inline-block;
    width: 4px;
    height: 4px;
    vertical-align: middle;
    margin-right: 10px;
    content: '';
    background: currentColor;
    border-radius: 50%;
  }

  &:hover,
  &.is-active {
    color: #168bff;
    background: #ffffff;
    box-shadow: 0 6px 16px rgba(15, 23, 42, 0.08);
  }
}

@keyframes brand-content-in {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1400px) {
  .brand-menu-content {
    column-count: 4;
  }
}

@media (max-width: 1024px) {
  .brand-menu-content {
    column-count: 2;
  }
}
</style>
