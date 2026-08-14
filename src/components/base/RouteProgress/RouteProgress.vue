<script lang="ts">
import { useCssVar } from '@vueuse/core';
const elColorPrimary = useCssVar('--el-color-primary');
</script>

<script setup lang="ts">
import { useRouter } from 'vue-router';

import { useRouteProgress } from './useRouteProgress';

withDefaults(
  defineProps<{
    strokeWidth?: number;
    color?: string;
  }>(),
  {
    strokeWidth: 5,
    color: elColorPrimary.value,
  }
);

const router = useRouter();
const { progress, shouldShow, opacity, isFinished } = useRouteProgress(router);
</script>

<template>
  <Teleport to="body">
    <div
      v-show="shouldShow"
      :class="[
        'transform-3d translate-3d fixed top-0 w-screen pointer-events-none z-[9999] transition-opacity transition-ease-linear transition-duration-300',
        {
          'is-finished': isFinished,
        },
      ]"
      :style="{
        opacity: opacity,
      }">
      <el-progress :stroke-width="strokeWidth" striped striped-flow :color="color" :show-text="false" :percentage="progress" v-bind="$attrs" />
    </div>
  </Teleport>
</template>

<style scoped>
:deep(.el-progress-bar__inner) {
  transition:
    width 0.6s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.3s !important;
  @apply rounded-none;
}

.is-finished :deep(.el-progress-bar__inner) {
  transition:
    width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
    opacity 0.3s !important;
}

:deep(.el-progress-bar__outer) {
  transition:
    width 0.6s cubic-bezier(0.4, 0, 0.2, 1) 0.1s,
    opacity 0.3s !important;
  @apply bg-black/10 rounded-none;
}

.is-finished :deep(.el-progress-bar__outer) {
  transition:
    width 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s,
    opacity 0.3s !important;
}
</style>
