<template>
  <div class="engineering-group">
    <div class="engineering-tabs">
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="engineering-tab"
        :class="{ active: activeKey === item.key }"
        @click="activeKey = item.key">
        {{ item.label }}
      </button>
      <el-popover placement="bottom-start" trigger="click" :width="200">
        <template #reference>
          <el-button class="engineering-config" text :icon="CirclePlus">配置字段</el-button>
        </template>
        <el-checkbox
          v-for="type in activeItem.types"
          :key="type"
          v-model="activeConfig.checkedItems[type]"
          class="engineering-checkbox"
          @change="(checked) => handleCheckbox(type, checked)">
          {{ activeItem.labels[type] }}
        </el-checkbox>
      </el-popover>
    </div>

    <div class="engineering-fields">
      <template v-if="visibleRows.length">
        <el-row v-for="row in visibleRows" :key="row.type" :gutter="24">
          <el-col v-for="fieldKey in row.fields" :key="fieldKey" :xs="24" :sm="12">
            <el-form-item :label="activeItem.fields[fieldKey]?.label">
              <el-input v-model="activeConfig[fieldKey]" maxlength="50" :placeholder="activeItem.fields[fieldKey]?.placeholder || '请输入'" />
            </el-form-item>
          </el-col>
        </el-row>
      </template>
      <el-empty v-else :image-size="72" description="暂未配置该类工程字段" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { CirclePlus } from '@element-plus/icons-vue';
import projectConfig from './projectConfig';

const props = defineProps({
  items: { type: Array, required: true },
});
const form = defineModel('form', { type: Object, required: true });
const activeKey = ref(props.items[0]?.key || '');

const fieldMaps = {
  bridge: projectConfig.bridgeTypeFieldMap,
  channel: projectConfig.channelTypeFieldMap,
  tunnel: projectConfig.tunnelTypeFieldMap,
  port: projectConfig.portTypeFieldMap,
};

const activeItem = computed(() => props.items.find((item) => item.key === activeKey.value) || props.items[0]);
const activeConfig = computed(() => form.value.config[activeItem.value.key]);
const visibleRows = computed(() =>
  activeItem.value.types
    .filter((type) => activeConfig.value.checkedItems[type])
    .map((type) => ({ type, fields: fieldMaps[activeItem.value.key][type] || [] }))
);

watch(
  () => props.items,
  (items) => {
    if (!items.some((item) => item.key === activeKey.value)) activeKey.value = items[0]?.key || '';
  }
);

// 取消字段时同步清空值，避免隐藏数据继续提交到工程概况接口。
function handleCheckbox(type, checked) {
  if (checked) return;
  (fieldMaps[activeItem.value.key][type] || []).forEach((fieldKey) => {
    activeConfig.value[fieldKey] = '';
  });
}
</script>

<style scoped>
.engineering-group {
  margin-top: 18px;
  border: 1px solid #e6edf6;
  border-radius: 8px;
  overflow: hidden;
}

.engineering-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 48px;
  padding: 0 14px;
  border-bottom: 1px solid #e6edf6;
  background: #f8fafc;
}

.engineering-tab {
  height: 48px;
  padding: 0 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
}

.engineering-tab.active {
  border-bottom-color: #2f80ff;
  color: #2f80ff;
  font-weight: 700;
}

.engineering-config {
  margin-left: auto;
  color: #2f80ff;
}

.engineering-checkbox {
  display: flex;
  margin: 8px 0;
}

.engineering-fields {
  min-height: 110px;
  padding: 18px 18px 0;
}
</style>
