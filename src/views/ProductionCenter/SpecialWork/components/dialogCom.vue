<template>
  <el-dialog
    :model-value="modelValue"
    @update:modelValue="(val) => emit('update:modelValue', val)"
    class="jd-custom-dialog"
    header-class="jd-custom-dialog-header"
    footer-class="jd-custom-dialog-footer"
    body-class="jd-custom-dialog-body"
    :append-to-body="false">
    <!-- 透传默认插槽 -->
    <slot v-if="$slots.default"></slot>
    <!-- 透传具名插槽 -->
    <template #footer>
      <span class="dialog-footer" v-if="showFooter">
        <el-button @click="handleCancel">{{ cancelText }}</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading">{{ confimText }}</el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 封装 el-dialog -->
</template>

<script setup lang="ts">
// import { ref } from 'vue';

defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  cancelText: {
    type: String,
    default: '取消',
  },
  confimText: {
    type: String,
    default: '保存',
  },
  showFooter: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['update:modelValue', 'confirm']);

const handleCancel = () => {
  emit('update:modelValue', false);
};
const handleSubmit = () => {
  emit('confirm');
};
// 不需要额外的逻辑，直接透传属性和插槽
</script>
<style lang="scss" scoped></style>
