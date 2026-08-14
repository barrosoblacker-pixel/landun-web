<script setup lang="ts">
/**
 * @description 运维管理----布局组件
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary, NavMenu } from '@/components/base';

import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { routesToMenus } from '@/utils/route';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
import { ref } from 'vue';

const isSectionSelectGroupReady = ref(false);

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}
const menuData = routesToMenus('ITOperation');
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-100vh overflow-hidden">
    <el-container class="flex flex-col">
      <el-header>
        <AppLayoutHeader :headerTitle="'运维管理'" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex flex-1 overflow-hidden">
        <el-aside class="w-220px border-r bg-#F5F6FB">
          <el-scrollbar>
            <NavMenu class="flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="flex-1 overflow-hidden mainClass p-[0]">
          <ErrorBoundary @error-captured="handleError">
            <router-view>
              <template #default="{ Component }">
                <el-skeleton :loading="!isSectionSelectGroupReady || permissionStatus" animated>
                  <component :is="Component" v-if="isSectionSelectGroupReady && !permissionStatus" />
                </el-skeleton>
              </template>
            </router-view>
          </ErrorBoundary>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
