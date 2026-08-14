<script setup lang="ts">
/**
 * @description 流程管理----布局组件
 * @author renYangLong
 * @date 2025-6-10
 * @update 2025-6-10
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary } from '@/components/base';
import { ref } from 'vue';
import ProductionAppLayoutHeader from '@/components/biz/ProductionAppLayoutHeader.vue';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
window.name = 'PROCESS_MANAGE_LAYOUT';
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const isSectionSelectGroupReady = ref(false);
</script>

<template>
  <div class="w-full h-full bg-#F5F6FB overflow-hidden">
    <el-container class="w-full h-full flex flex-col overflow-hidden">
      <el-header>
        <ProductionAppLayoutHeader @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden">
        <el-main class="bg-[#FBFBFB] w-full h-full overflow-hidden">
          <ErrorBoundary @error-captured="handleError">
            <router-view>
              <template #default="{ Component }">
                <el-skeleton :loading="!isSectionSelectGroupReady || permissionStatus" animated class="w-full h-full overflow-hidden">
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
