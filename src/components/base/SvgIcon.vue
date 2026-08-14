<script setup lang="ts">
import icons from 'virtual:svg-components';
import { computed } from 'vue';
const props = withDefaults(defineProps<{ icon: string; size?: number; empty?: string; color?: string }>(), {
  icon: '',
  size: 16,
  empty: '-',
  color: '',
});

const iconName = computed(() => {
  if (props.icon === '#') return '';
  return String(props.icon).toLocaleLowerCase();
});
</script>
<template>
  <el-icon :size="props.size" v-if="iconName?.length" :color="color">
    <component :is="icons[iconName as keyof typeof icons]" v-bind="$attrs" />
  </el-icon>
  <div v-else>
    {{ props.empty }}
  </div>
</template>
