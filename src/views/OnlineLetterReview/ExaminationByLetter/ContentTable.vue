<script setup lang="ts">
import AppViewer from '@/components/biz/AppViewer.vue';
import type { ArgumentContentVo } from '@/data/examination/examinationType';
import { uniqueBy } from 'remeda';
import { computed, nextTick, ref, watch } from 'vue';
const props = withDefaults(defineProps<{ data: ArgumentContentVo[]; checked?: ArgumentContentVo[] }>(), {
  data: () => [],
  checked: () => [],
});
const emits = defineEmits<{
  (e: 'select', val: ArgumentContentVo[]): void;
  (e: 'update:data', val: ArgumentContentVo[]): void;
}>();

const tableData = computed({
  get: () => uniqueBy(props.data, (obj) => obj.id),
  set: (val) => emits('update:data', val),
});

const TableRef = ref();

// table默认勾选事件
const toggleSelection = (list: Array<ArgumentContentVo>, selectedData: Array<ArgumentContentVo>) => {
  const selectKeys = selectedData.map((item) => item.id);
  if (list?.length) {
    list.forEach((row: ArgumentContentVo) => {
      if (selectKeys.includes(row.id)) {
        // 判断当前行是否为默认回显行  数组多个数据回显情况
        TableRef.value.toggleRowSelection(row, true); // 默认勾选
      } else {
        TableRef.value.toggleRowSelection(row, false); // 不选中
      }
    });
  } else {
    TableRef.value.clearSelection();
  }
};

const handleSelect = (val: ArgumentContentVo[]) => {
  emits('select', val);
};

watch(
  [() => props.checked, () => props.data],
  ([newValue, newData]) => {
    if (newData?.length) {
      nextTick(() => {
        if (tableData.value.length) {
          toggleSelection(tableData.value, newValue || []);
        }
      });
    }
  },
  { deep: true }
);
</script>
<template>
  <el-table :data="data" row-key="id" ref="TableRef" @selection-change="handleSelect">
    <el-table-column type="selection" width="55" align="center" />
    <el-table-column type="index" align="center" label="序号" width="80" />
    <el-table-column label="文件名称" align="center" prop="name" show-overflow-tooltip>
      <template #default="{ row }">{{ row?.name ?? '-' }}</template>
    </el-table-column>
    <el-table-column label="提交时间" align="center" prop="time" show-overflow-tooltip>
      <template #default="{ row }">{{ row?.time ?? '-' }}</template>
    </el-table-column>
    <el-table-column type="action" align="center" label="操作" fixed="right" width="80">
      <template #default="{ row }">
        <AppViewer :file-url="row.url ?? ''" :fileName="row.name || null" />
      </template>
    </el-table-column>
  </el-table>
</template>
