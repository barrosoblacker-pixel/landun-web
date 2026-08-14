<script setup lang="ts">
/**
 * @description 在线函审----布局组件
 * @author renYangLong
 * @date 2025-6-10
 * @update 2025-6-10
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary } from '@/components/base';
import { ref } from 'vue';
import OnlineLetterReviewHeader from '@/components/biz/OnlineLetterReviewHeader.vue';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const isSectionSelectGroupReady = ref(false);
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full bg-#F5F6FB">
    <el-container class="flex flex-col overflow-hidden">
      <el-header>
        <OnlineLetterReviewHeader :headerTitle="'在线论证'" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex flex-1 overflow-hidden">
        <!-- <el-aside class="w-220px bg-#F5F6FB">
          <el-scrollbar>
            <NavMenu class="padua flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside> -->
        <el-main class="bg-[#ffffff] rounded-6">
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
:deep(.padua.el-menu) {
  background-color: transparent !important;
}
:deep(.padua ul) {
  background-color: transparent !important;
}
</style>
