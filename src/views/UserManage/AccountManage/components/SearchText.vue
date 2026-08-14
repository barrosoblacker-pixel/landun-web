<template>
  <div>
    <div class="searchText" v-if="isSearchItem">
      <div class="searchText_left">
        <span v-for="(item, index) in searchFields" :key="index">
          <span v-if="shouldShow(item)">
            {{ item.label }}：
            <span v-if="Array.isArray(searchForm[item.field]) && searchForm[item.field].length">
              <span v-if="item.sourceArr">
                <span v-for="value in searchForm[item.field]" :key="value.field">{{ labelOf(value, item.sourceArr) }}</span>
              </span>
              <span v-else> {{ (searchForm[item.field] as string[]).join('，') }}</span>
            </span>
            <span v-else>
              {{ searchForm[item.field] }}
            </span>
          </span>
        </span>
      </div>
      <div class="searchText_right" @click="handleReset">清空</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { labelOf } from '../tool';
interface SourceType {
  label?: string;
  value?: string;
}
interface SearchField {
  label: string;
  field: string;
  sourceArr?: SourceType[];
}

const props = defineProps<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  searchForm: Record<string, any>;
  searchFields: SearchField[];
}>();

const emit = defineEmits(['reset']);

const isSearchItem = computed(() => {
  return props.searchFields.some((item) => {
    const val = props.searchForm[item.field];
    if (Array.isArray(val)) {
      return val.length > 0;
    }
    return Boolean(val);
  });
});

function shouldShow(item: SearchField): boolean {
  const val = props.searchForm[item.field];
  if (Array.isArray(val)) {
    return val.length > 0;
  }
  return Boolean(val);
}

function handleReset() {
  emit('reset');
}
</script>

<style scoped lang="scss">
.searchText {
  display: flex;
  align-items: center;
  gap: 15px;
  &_left {
    width: auto;
    background-color: #f6f6f6;
    color: #c1c3cb;
    padding: 4px;
  }
  &_right {
    color: #1890ff;
    cursor: pointer;
  }
}
</style>
