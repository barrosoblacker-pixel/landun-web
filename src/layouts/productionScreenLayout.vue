<script setup lang="ts">
/**
 * @description 生产中心数据大屏----布局组件
 *
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary } from '@/components/base';

import productionScreenHeader from '@/components/biz/productionScreenHeader.vue';
// import { routesToMenus } from '@/utils/route';
import { ref } from 'vue';
// import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
window.name = 'PRODUCTION_SCREEN_LAYOUT';
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

// const menuData = routesToMenus('TEMPLATE_MANAGE');

const isSectionSelectGroupReady = ref(false);
</script>

<template>
  <div class="productionScreen">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <productionScreenHeader @ready="isSectionSelectGroupReady = true" />
      <el-container class="flex-1 overflow-hidden flex">
        <!-- <el-aside class="w-220px bg-#F5F6FB">
          <el-scrollbar>
            <NavMenu class="poduc flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside> -->
        <el-main class="bg-[#ffffff] rounded-6 flex-1 overflow-hidden" :class="{ 'px-0': true }" :style="{ backgroundColor: 'transparent' }">
          <ErrorBoundary @error-captured="handleError">
            <router-view>
              <template #default="{ Component }">
                <!-- <el-skeleton :loading="!isSectionSelectGroupReady || permissionStatus" animated>
                  <component :is="Component" v-if="isSectionSelectGroupReady && !permissionStatus" />
                </el-skeleton> -->
                <component :is="Component" v-if="isSectionSelectGroupReady && !permissionStatus" />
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

.productionScreen {
  background-image: url(../assets/icons/screenIcons/screen_bg.png);
  background-size: 100% 100%;
  background-attachment: fixed;
  width: 100vw;
  height: 100vh;
  padding: 1rem 1.5rem 0.8rem 1.5rem;
}
</style>
