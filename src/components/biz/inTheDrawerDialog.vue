<template>
  <el-drawer
    v-bind="$attrs"
    :header-class="headerColor ? 'color-drawer-header' : 'permission-drawer-header'"
    body-class="permission-drawer-body"
    direction="rtl"
    :size="size"
    :modal="false"
    class="min-w-400px"
    close-on-click-modal
    destroy-on-close>
    <!-- 透传默认插槽 -->
    <slot v-if="$slots.default"></slot>
    <!-- 透传具名插槽 -->
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps"></slot>
    </template>
  </el-drawer>
</template>

<script setup>
defineProps({
  // 可以在这里声明一些默认属性
  backText: {
    type: String,
    default: '返回',
  },
  size: {
    type: String,
    default: '86%',
  },
  headerColor: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss" scoped>
// 全局搜 并且注释代码可实现header无padding
// :global(.permission-drawer-header.el-drawer__header) {
//   margin-bottom: 0 !important;
//   padding: var(--el-drawer-padding-primary) !important;
//   padding-bottom: var(--el-drawer-padding-primary) !important;
// }

//全局搜 找到并且注释代码可实现body无padding
// :global(.permission-drawer-body.el-drawer__body) {
//   padding-top: 0;
// }

// 目前只能这样写去全页面着这个类名
:global(.el-drawer__body.permission-drawer-body) {
  padding: 0px !important;
}
:global(.el-drawer__header) {
  padding: 0 !important;
}

/**
 * 父组件的样式写法
 *totalRiskPageRef为挂载的id 需要加上定位样式
 */
// #totalRiskPageRef :deep(.is-drawer) {
//   position: absolute !important;
//   top: 0;
//   right: 0;
//   height: 100% !important;
// }
// :deep(.custom-class) {
//   width: 90% !important;
// }
</style>
