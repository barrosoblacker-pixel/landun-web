<!-- 主布局 -->
<script setup>
import LayoutVertical from '@/layouts/chat/LayoutVertical/index.vue';
import { useDesignStore } from '@/store/modules/design';
import { computed } from 'vue';
// 这里添加布局类型
const LayoutComponent = {
  vertical: LayoutVertical,
};

const designStore = useDesignStore();

/** 获取布局格式 */
const layout = computed(() => designStore.layout);
</script>

<template>
  <div>
    <component :is="LayoutComponent[layout]" />
  </div>
</template>

<style scoped lang="scss"></style>
