<script setup lang="ts">
import { computed } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';

defineOptions({
  inheritAttrs: false, // 阻止自动继承属性到根节点
});

const { permissions } = storeToRefs(usePermissionStore());

const props = defineProps<{
  menuCode: string;
}>();

const hasPermission = computed(() => permissions.value?.includes(props.menuCode));
</script>

<template>
  <span v-if="hasPermission" v-bind="$attrs" class="mr-5px">
    <slot />
  </span>
</template>
