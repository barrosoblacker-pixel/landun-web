<script setup lang="ts">
/**
 * @description 提醒事项----布局组件
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary } from '@/components/base';

import ProductionAppLayoutHeader from '@/components/biz/ProductionAppLayoutHeader.vue';
// import { routesToMenus } from '@/utils/route';
import { ref } from 'vue';
// import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
window.name = 'TEMPLATE_MANAGE';
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

// const menuData = routesToMenus('TEMPLATE_MANAGE');

const isSectionSelectGroupReady = ref(false);
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden bg-#F5F6FB">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header>
        <ProductionAppLayoutHeader @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden flex">
        <!-- <el-aside class="w-220px bg-#F5F6FB">
          <el-scrollbar>
            <NavMenu class="poduc flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside> -->
        <el-main
          class="bg-[#ffffff] rounded-6 flex-1 overflow-hidden"
          :class="{ 'px-0': true, 'pt-0': true }"
          :style="{ backgroundColor: '#f5f6fb' }">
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
</style>
