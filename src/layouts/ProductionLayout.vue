<script setup lang="ts">
/**
 * @description 生产中心----布局组件
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary, NavMenu } from '@/components/base';

import ProductionAppLayoutHeader from '@/components/biz/ProductionAppLayoutHeader.vue';
import { routesToMenus } from '@/utils/route';
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
// import { storeToRefs } from 'pinia';
// import { usePermissionStore } from '@/store/permissionStore';
// const { permissionStatus } = storeToRefs(usePermissionStore());
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const menuData = routesToMenus('PRODUCTION');

const isSectionSelectGroupReady = ref(false);
const productionAsideWidth = '220px';

const route = useRoute();
const isGridManagerRoute = computed(() => {
  return ['gridManger'].some((str) => route.path?.includes(str));
});
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden bg-#F5F6FB">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header class="production-header">
        <ProductionAppLayoutHeader :filter-start-width="productionAsideWidth" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden flex">
        <el-aside class="bg-#F5F6FB" :style="{ width: productionAsideWidth }">
          <el-scrollbar class="production-side-scrollbar">
            <NavMenu class="poduc flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="production-main flex-1 overflow-hidden" :style="{ backgroundColor: isGridManagerRoute ? '#F5F6FB' : '' }">
          <ErrorBoundary @error-captured="handleError">
            <router-view>
              <template #default="{ Component }">
                <el-skeleton :loading="!isSectionSelectGroupReady" animated>
                  <component :is="Component" v-if="isSectionSelectGroupReady" />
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
:deep(.production-main.el-main) {
  --el-main-padding: 0;
  padding: 0;
  padding-right: 16px;
  display: flex;
  flex-direction: column;
}

:deep(.production-header.el-header) {
  --el-header-padding: 0;
  padding: 0;
}

:deep(.production-side-scrollbar .el-scrollbar__bar) {
  display: none;
}
</style>
