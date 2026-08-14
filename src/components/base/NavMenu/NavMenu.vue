<script setup lang="ts">
import NavMenuItem from './NavMenuItem.vue';
import type { NavMenuMenu } from './types';

withDefaults(
  defineProps<{
    menu: NavMenuMenu;
    collapse?: boolean;
    collapseTransition?: boolean;
    uniqueOpened?: boolean;
  }>(),
  {
    collapseTransition: true,
    uniqueOpened: false,
  }
);
</script>

<template>
  <el-menu
    mode="vertical"
    :collapse="collapse"
    :collapse-transition="collapseTransition"
    :unique-opened="uniqueOpened"
    router
    :default-active="$route.path">
    <slot name="prepend" />
    <NavMenuItem v-for="item in menu" :key="item.path" :item="item" />
  </el-menu>
</template>

<style scoped lang="scss">
:deep(.el-icon) {
  font-size: 1rem;
}

:deep(.el-sub-menu__title),
:deep(.el-menu > .el-menu-item) {
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

:deep(.el-sub-menu__title:hover),
:deep(.el-menu > .el-menu-item:hover) {
  background: #ffffff !important;
}

:deep(.el-sub-menu .el-menu .el-menu-item) {
  height: 40px;
  min-height: 40px;
  margin: 8px 18px;
  padding-left: 30px !important;
  font-size: 14px;
  line-height: 40px;
  color: #202733;
  border-radius: 10px;
  transition:
    color 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease;
}

:deep(.el-sub-menu .el-menu .el-menu-item.is-active) {
  color: #168bff;
  background: #fffffff0 !important;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.05);
  border: solid 1.8px #fff;
}

:deep(.el-sub-menu .el-menu .el-menu-item:hover) {
  color: #168bff;
  // background: rgba(255, 255, 255, 0.72);
  background: #fffffff0 !important;
}
</style>
