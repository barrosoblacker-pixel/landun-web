<script setup lang="ts">
/**
 * @description 项目工作台----独立应用布局
 */
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

import { ErrorBoundary } from '@/components/base';
import SectionSelectGroup from '@/components/biz/SectionSelectGroup/SectionSelectGroup.vue';

const isSectionSelectGroupReady = ref(false);

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}
</script>

<template>
  <div class="project-work-layout">
    <el-container class="project-work-layout__container">
      <div class="project-work-layout__context-loader" aria-hidden="true">
        <SectionSelectGroup @ready="isSectionSelectGroupReady = true" />
      </div>
      <el-main class="project-work-layout__main">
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
  </div>
</template>

<style scoped lang="scss">
.project-work-layout,
.project-work-layout__container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background:
    radial-gradient(circle at 18% 12%, rgba(59, 130, 246, 0.12) 0, rgba(59, 130, 246, 0.08) 22%, rgba(59, 130, 246, 0) 46%),
    linear-gradient(180deg, #f8fbff 0%, #eef3fb 46%, #f6f8fc 100%);
}

.project-work-layout__container {
  display: flex;
  flex-direction: column;
}

.project-work-layout__context-loader {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
}

.project-work-layout__main {
  --el-main-padding: 0;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 0;
  overflow: hidden;
  background: transparent;
}
</style>
