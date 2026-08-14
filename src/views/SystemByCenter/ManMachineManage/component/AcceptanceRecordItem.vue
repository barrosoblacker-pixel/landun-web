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
  <div class="w-full block-item rounded px-3 py-1 cursor-pointer" :class="{ 'is-active': active }">
    <div class="w-full flex flex-row justify-between gap-1">
      <el-text :type="active ? 'primary' : 'info'" class="overflow-hidden whitespace-nowrap text-ellipsis">
        <slot />
      </el-text>
      <el-button ref="menuTriggerRef" :icon="EpMoreFilled" link @click.stop="emit('trigger')"></el-button>
    </div>
  </div>
</template>

<style scoped>
.block-item {
  /* background-color: rgba(255, 255, 255, 1); */

  &.is-active {
    background-color: rgba(24, 144, 255, 0.0980392156862745);
  }
}
</style>
