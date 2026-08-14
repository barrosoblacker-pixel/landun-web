<script setup lang="ts">
/**
 * @description 安全检测----布局组件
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
window.name = 'SAFETY_INSPECT';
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
        <OnlineLetterReviewHeader :headerTitle="'安全检测'" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex flex-1 overflow-hidden">
        <el-main class="bg-[#ffffff] rounded-6" style="padding: 0">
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
