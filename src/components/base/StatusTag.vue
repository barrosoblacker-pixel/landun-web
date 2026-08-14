<script setup lang="ts">
import { type TagEmits, type TagProps } from 'element-plus';
import { computed } from 'vue';

type StatusTagProps = Omit<Partial<TagProps>, 'type'> & {
  type?: 'success' | 'warning' | 'info' | 'primary' | 'danger' | 'secondary';
};

const props = withDefaults(defineProps<StatusTagProps>(), {});
defineEmits<TagEmits>();

const tagType = computed(() => {
  if (props.type === 'secondary') {
    return 'info';
  } else return props.type;
});

const tagClass = computed(() => {
  if (props.type === 'secondary') {
    return 'el-tag--secondary';
  } else return '';
});
</script>

<template>
  <el-tag v-bind="props" :type="tagType" :class="tagClass" @click="$emit('click')" @close="$emit('close')">
    <slot />
  </el-tag>
</template>

<style scoped>
.el-tag--info.el-tag--secondary {
  --el-tag-text-color: theme('colors.indigo.400');
  --el-tag-bg-color: theme('colors.indigo.50');
  --el-tag-border-color: theme('colors.indigo.100');
  --el-tag-hover-color: theme('colors.indigo.600');
}
</style>
