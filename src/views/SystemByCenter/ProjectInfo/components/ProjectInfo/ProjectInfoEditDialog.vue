<template>
  <el-dialog
    v-bind="$attrs"
    align-center
    append-to-body
    destroy-on-close
    :model-value="modelValue"
    :show-close="false"
    :width="width"
    class="project-info-edit-dialog"
    @close="emit('close')"
    @update:model-value="emit('update:modelValue', $event)">
    <template #header>
      <div class="project-info-edit-header">
        <div class="project-info-edit-title">
          <span class="project-info-edit-icon">✎</span>
          <strong>{{ title }}</strong>
        </div>
        <button class="project-info-edit-close" type="button" @click="emit('update:modelValue', false)">×</button>
      </div>
    </template>

    <div class="project-info-edit-content">
      <slot></slot>
    </div>

    <template #footer>
      <div class="project-info-edit-footer">
        <slot name="footer"></slot>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import './ProjectInfoEditDialog.scss';

defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '编辑基础资料',
  },
  width: {
    type: String,
    default: '960px',
  },
});

const emit = defineEmits(['update:modelValue', 'close']);
</script>
