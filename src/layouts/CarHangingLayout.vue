<script setup lang="ts">
/**
 * @description 汽车吊----布局组件
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary, NavMenu } from '@/components/base';

import ProductionAppLayoutHeader from '@/components/biz/ProductionAppLayoutHeader.vue';
import { routesToMenus } from '@/utils/route';
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
window.name = 'CARHANGING';
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const menuData = routesToMenus('CARHANGING');

const isSectionSelectGroupReady = ref(false);
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden bg-#F5F6FB">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header>
        <ProductionAppLayoutHeader :showIcon="false" text="汽车吊计算" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden flex">
        <el-aside class="w-220px bg-#F5F6FB">
          <el-scrollbar>
            <NavMenu class="poduc flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="bg-[#ffffff] rounded-6 flex-1 overflow-hidden settings-layout-main">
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
<style scoped>
:deep(.poduc.el-menu) {
  background-color: transparent !important;
}
:deep(.poduc ul) {
  background-color: transparent !important;
}

/* 单元划分模块：移除内边距的样式 */
/* :deep(.el-main.no-padding) {
  padding: 0 !important;
} */
</style>
