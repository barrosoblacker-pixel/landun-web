<script setup lang="ts">
import LogoSvg from '@/assets/svg/blueshield.svg?component';
import { NavMenu, type NavMenuMenu } from '@/components/base';

import Fa6SolidChartPie from '~icons/fa6-solid/chart-pie';
import Fa6SolidDesktop from '~icons/fa6-solid/desktop';
import Fa6SolidHouse from '~icons/fa6-solid/house';
import Fa6SolidUser from '~icons/fa6-solid/user';
import Fa6SolidUsersGear from '~icons/fa6-solid/users-gear';

defineProps<{
  collapse: boolean;
}>();

const navMenuMockData: NavMenuMenu = [
  {
    label: '首页',
    path: '/',
    icon: Fa6SolidHouse,
  },
  {
    label: '系统管理',
    icon: Fa6SolidDesktop,
    path: '/system',
    children: [
      {
        label: '用户管理',
        path: '/system/users',
        icon: Fa6SolidUser,
      },
      {
        label: '角色管理',
        path: '/system/roles',
        icon: Fa6SolidUsersGear,
      },
    ],
  },
  {
    label: '面板',
    icon: Fa6SolidChartPie,
    path: '/dash',
  },
];
</script>

<template>
  <div class="app-side-menu w-fit h-full border-r-1 flex flex-col">
    <div
      class="app-side-menu__brand"
      style="height: 60px; padding: 0 15px; display: flex; align-items: center; gap: 5px"
      :class="{ collapse: collapse }">
      <el-icon size="32">
        <LogoSvg />
      </el-icon>
      <span :style="{ width: collapse ? '0px' : '40px', transition: '.8s' }" class="font-bold whitespace-nowrap banner-text overflow-hidden"
        >蓝盾</span
      >
    </div>
    <el-scrollbar>
      <NavMenu class="flex flex-col overflow-hidden border-r-0" :menu="navMenuMockData" :collapse="collapse" unique-opened />
    </el-scrollbar>
  </div>
</template>

<style scoped>
.collapse {
  @apply w-0;

  .banner-text {
    @apply w-0;
  }
}

:deep(.el-menu:not(.el-menu--collapse)) {
  @apply w-48;
}
</style>
