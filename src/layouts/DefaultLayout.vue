<script setup lang="ts">
import { useToggle } from '@vueuse/core';
import { ElMessage } from 'element-plus';

import { ErrorBoundary } from '@/components/base';
import AppSideMenu from '@/components/biz/AppSideMenu.vue';
import AppTopBar from '@/components/biz/AppTopBar.vue';

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const [menuCollapse, toggleMenu] = useToggle();
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full">
    <AppSideMenu :collapse="menuCollapse" />
    <div class="flex-1 w-full h-full">
      <div class="flex flex-col w-full h-full">
        <AppTopBar class="h-12" :menu-collapse="menuCollapse" @toggle-menu="toggleMenu" />
        <el-scrollbar class="flex-1 w-full">
          <ErrorBoundary @error-captured="handleError">
            <router-view />
          </ErrorBoundary>
        </el-scrollbar>
      </div>
    </div>
  </div>
</template>
