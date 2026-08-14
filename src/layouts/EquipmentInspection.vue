<script setup lang="ts">
/**
 * @description 设备自检----布局组件
 * @author renYangLong
 * @date 2026-1-8
 * @update 2026-1-8
 */
import { ElMessage } from 'element-plus';

// import { ErrorBoundary, NavMenu } from '@/components/base';
import { ErrorBoundary } from '@/components/base';

import ProductionAppLayoutHeader from '@/components/biz/ProductionAppLayoutHeader.vue';
// import { routesToMenus } from '@/utils/route';
import { ref } from 'vue';
import { useRoute } from 'vue-router';
// import { storeToRefs } from 'pinia';
// import { usePermissionStore } from '@/store/permissionStore';
// const { permissionStatus } = storeToRefs(usePermissionStore());
const route = useRoute();
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}
const headerTitle = route.meta?.title ?? '';

// const menuData = routesToMenus('SUBCONTRACTING');
const isSectionSelectGroupReady = ref(false);
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden bg-#F5F6FB">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header>
        <ProductionAppLayoutHeader :showIcon="false" :text="headerTitle" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden flex">
        <el-main class="flex-1 overflow-hidden p-0">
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
</style>
