<template>
  <el-tooltip :content="content" :disabled="!showTooltip" placement="top" effect="dark">
    <div class="tooltip-trigger" ref="triggerRef" @mouseenter="handleMouseEnter">
      <slot></slot>
    </div>
  </el-tooltip>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  content: {
    type: String,
    required: true,
  },
});

const triggerRef = ref(null);
const showTooltip = ref(false);

const handleMouseEnter = () => {
  const el = triggerRef.value;
  if (el) {
    // 关键：检测子元素（即 code-item）是否发生了溢出
    // 因为 AutoTooltip 内部包裹了 code-item，我们检测 code-item 自身即可
    const target = el.querySelector('.code-item') || el;
    const isOverflow = target.scrollWidth > target.offsetWidth;
    showTooltip.value = isOverflow;
  }
};
</script>

<style scoped>
.tooltip-trigger {
  width: 100%;
  overflow: hidden;
  display: block;
}
</style>
