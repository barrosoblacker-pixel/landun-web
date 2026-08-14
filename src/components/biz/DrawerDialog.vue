<template>
  <el-drawer
    v-bind="$attrs"
    :header-class="headerColor ? 'color-drawer-header' : 'permission-drawer-header'"
    body-class="permission-drawer-body"
    direction="rtl"
    :size="size"
    class="min-w-400px"
    close-on-click-modal
    append-to-body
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
:global(.jd-custom-drawer-header.el-drawer__header) {
  margin-bottom: 0 !important;
  padding: var(--el-drawer-padding-primary) !important;
  padding-bottom: var(--el-drawer-padding-primary) !important;
}
:global(.jd-custom-drawer-body.el-drawer__body) {
  padding-top: 0;
}
</style>
