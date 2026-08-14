<script setup lang="ts">
/**
 * @description 蓝盾币管理 ----布局组件
 * @author renYangLong
 * @date 2026-6-2
 * @update 2026-6-2
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary, NavMenu } from '@/components/base';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { ref } from 'vue';
import { routesToMenus } from '@/utils/route';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
const isSectionSelectGroupReady = ref(false);

window.name = 'CURRENCYMANAGEMENT';

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const menuData = routesToMenus('CURRENCYMANAGEMENT');
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header>
        <AppLayoutHeader :headerTitle="'蓝盾币管理'" :selectGroup="true" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden">
        <el-aside class="w-220px border-r bg-#F5F6FB mb-0">
          <el-scrollbar>
            <NavMenu class="flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="p-0">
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
