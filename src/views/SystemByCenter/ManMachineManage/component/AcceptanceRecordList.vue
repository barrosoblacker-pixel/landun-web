<script setup lang="ts">
import { ref } from 'vue';
import BlockItem from './AcceptanceRecordItem.vue';
import type { ComponentExposed } from 'vue-component-type-helpers';
import { ClickOutside as vClickOutside } from 'element-plus';
import { isNumber } from 'remeda';

interface BlockItemData {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

type BlockItemGroupProps = {
  data: { label: string; value: BlockItemData[] }[];
  columns?: number;
  valueKey?: string;
  contentKey?: string;
  itemClass?: string;
};

const [activeIndex] = defineModel<number>('activeIndex');

withDefaults(defineProps<BlockItemGroupProps>(), {
  columns: 1,
  contentKey: 'content',
  valueKey: 'value',
});

function triggerFn(index: number) {
  triggeredItemRef.value = itemRefs.value?.at(index)?.menuTriggerRef;
  triggeredItemIndex.value = index;
  shouldShowPopover.value = true;
}

const itemRefs = ref<ComponentExposed<typeof BlockItem>[]>();
const triggeredItemRef = ref();
const triggeredItemIndex = ref<number>();

const shouldShowPopover = ref(false);

function closeMenu() {
  shouldShowPopover.value = false;
  triggeredItemIndex.value = undefined;
}

const emit = defineEmits<{
  (e: 'item-click', item: BlockItemData): void;
}>();
function calculateIndex(groupIndex: number, data: { label: string; value: BlockItemData[] }[], localIndex: number): number {
  let totalItems = 0;
  for (let i = 0; i < groupIndex; i++) {
    totalItems += data[i].value.length;
  }
  return totalItems + localIndex;
}
</script>

<template>
  <div class="grid gap-2 w-62" :style="{ 'grid-template-columns': `repeat(${columns}, 1fr)` }">
    <template v-for="(group, groupIndex) of data" :key="group.label">
      <template v-if="group.value.length">
        <el-text>{{ group.label }}</el-text>
        <BlockItem
          class="w-62"
          :class="itemClass"
          ref="itemRefs"
          v-for="(item, localIndex) of group.value"
          :key="item[valueKey]"
          :active="activeIndex === calculateIndex(groupIndex, data, localIndex)"
          @trigger="triggerFn(calculateIndex(groupIndex, data, localIndex))"
          @click="
            () => {
              activeIndex = calculateIndex(groupIndex, data, localIndex);
              emit('item-click', item);
            }
          "
          >{{ item[contentKey] }}</BlockItem
        >
      </template>
    </template>
    <el-tooltip effect="light" :visible="shouldShowPopover" :virtual-ref="triggeredItemRef" virtual-triggering trigger="click">
      <template #content>
        <div v-click-outside="closeMenu">
          <slot name="menu" :row="isNumber(triggeredItemIndex) ? data.flatMap((group) => group.value)[triggeredItemIndex] : undefined" />
        </div>
      </template>
    </el-tooltip>
  </div>
</template>
