<!-- 侧边栏折叠按钮 -->
<script setup>
import { computed } from 'vue';
import { useCollapseToggle } from '@/hooks/useCollapseToggle';
import { useDesignStore } from '@/store/modules/design';
import msLeftPanelCloseOutline from '@/assets/svg/chat/msLeftPanelCloseOutline.svg?component';
import msLeftPanelOpenOutline from '@/assets/svg/chat/msLeftPanelOpenOutline.svg?component';

const { changeCollapse } = useCollapseToggle();
const designStore = useDesignStore();
// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');

// 从父组件接收 H5 侧边栏展开状态
const props = defineProps({
  isH5AsideExpanded: {
    type: Boolean,
    default: false,
  },
});

// H5 模式下，通过事件通知父组件切换展开状态
const emit = defineEmits(['toggleH5Aside']);

function handleChangeCollapse(event) {
  // 阻止冒泡，避免 document 上的 handleClickOutside 误判为“点击外部”而立刻关闭侧边栏
  event?.stopPropagation();
  console.log('[Collapse] handleChangeCollapse called, isZhiJiH5:', isZhiJiH5.value, 'current isCollapse:', designStore.isCollapse);
  if (isZhiJiH5.value) {
    // H5 模式下，仅通过事件通知父组件切换展开状态
    emit('toggleH5Aside');
  } else {
    // PC 模式使用原有逻辑
    changeCollapse();
    console.log('[Collapse] after changeCollapse, isCollapse:', designStore.isCollapse);
    // 每次切换折叠状态，重置安全区状态
    designStore.isSafeAreaHover = false;
    // 重置首次激活悬停状态
    designStore.hasActivatedHover = false;

    // CSS 变量的设置统一在 useWindowWidthObserver 的 watch 中处理，
    // 此处不再单独设置，避免状态不同步导致的问题
  }
}

// H5 模式下使用 props.isH5AsideExpanded，PC 模式下使用 designStore.isCollapse
const isExpanded = computed(() => {
  if (isZhiJiH5.value) {
    return props.isH5AsideExpanded;
  }
  return !designStore.isCollapse;
});
</script>

<template>
  <div class="collapse-container btn-icon-btn" @click="handleChangeCollapse($event)">
    <msLeftPanelCloseOutline v-if="isExpanded" />
    <msLeftPanelOpenOutline v-if="!isExpanded" />
  </div>
</template>

<style lang="scss" scoped>
// .collapse-container {
// }
</style>
