<script setup lang="ts">
import { useTemplateRef } from 'vue';
import EpMoreFilled from '~icons/ep/more-filled';

type BlockItemProps = {
  active?: boolean;
};

withDefaults(defineProps<BlockItemProps>(), {
  active: false,
});

const emit = defineEmits<{
  trigger: [];
}>();

const menuTriggerRef = useTemplateRef('menuTriggerRef');

defineExpose({
  menuTriggerRef,
});
</script>

<template>
  <div class="w-full block-item rounded px-3 py-4 cursor-pointer" :class="{ 'is-active': active }">
    <div class="w-full flex flex-row justify-between gap-1">
      <el-text :type="active ? 'primary' : 'info'" class="overflow-hidden whitespace-nowrap text-ellipsis">
        <slot />
      </el-text>
      <el-tooltip effect="light">
        <template #content>
          <div>
            <slot name="toTip" />
          </div>
        </template>
        <el-button ref="menuTriggerRef" :icon="EpMoreFilled" link @click.stop="emit('trigger')"></el-button>
      </el-tooltip>
    </div>
  </div>
</template>

<style scoped>
.block-item {
  background-color: var(--el-color-info-light-9);

  &.is-active {
    background-color: var(--el-color-primary-light-9);
  }
}
</style>
