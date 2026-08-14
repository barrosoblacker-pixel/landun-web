<template>
  <el-dialog
    v-bind="$attrs"
    class="jd-custom-dialog"
    header-class="jd-custom-dialog-header"
    footer-class="jd-custom-dialog-footer"
    body-class="jd-custom-dialog-body"
    :append-to-body="false">
    <!-- 透传默认插槽 -->
    <slot v-if="$slots.default"></slot>
    <!-- 透传具名插槽 -->
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps"></slot>
    </template>
  </el-dialog>

  <!-- 封装 el-dialog -->
</template>

<script setup lang="ts">
// 不需要额外的逻辑，直接透传属性和插槽
</script>
