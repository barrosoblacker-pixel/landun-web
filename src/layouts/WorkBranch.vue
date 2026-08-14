<script setup lang="ts">
/**
 * 工作台布局
 */
import { ElMessage } from 'element-plus';
import { ErrorBoundary } from '@/components/base';
function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full">
    <el-container class="flex flex-col">
      <el-container class="flex flex-1 overflow-hidden">
        <el-main class="flex-1 overflow-hidden mainClass p-[0]">
          <ErrorBoundary @error-captured="handleError">
            <router-view />
          </ErrorBoundary>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
