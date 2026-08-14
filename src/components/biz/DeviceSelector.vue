<template>
  <DefaultDialog
    class="min-h-3/5"
    :title="title"
    :model-value="modelValue"
    :width="width"
    append-to-body
    destroy-on-close
    @close="handleCancel"
    @update:model-value="(val) => $emit('update:modelValue', val)">
    <!-- 搜索表单区域 -->
    <el-form :model="queryForm" ref="queryFormRef" :inline="true" class="py-3">
      <el-form-item label="关键字：" prop="likeName">
        <el-input v-model="queryForm.likeName" :placeholder="searchPlaceholder" clearable style="width: 100%" @input="handleInputSearch" />
      </el-form-item>

      <el-form-item label="设备类型：" prop="deviceTypeId">
        <el-cascader
          v-model="queryForm.deviceTypeId"
          filterable
          :options="deviceTypeOpts"
          :props="cascaderProps"
          placeholder="请选择设备类型"
          clearable
          style="width: 240px"
          :collapse-tags="true"
          @change="handleTypeChange" />
      </el-form-item>
    </el-form>
    <!-- 设备列表表格 -->
    <el-table
      ref="equipmentTableRef"
      :data="equipmentList"
      row-key="id"
      max-height="400"
      @selection-change="handleSelectionChange"
      v-loading="loading">
      <el-table-column type="selection" width="55" align="center" :selectable="multiple ? undefined : handleSingleSelect" />

      <!-- 动态列渲染 -->
      <template v-for="column in columns" :key="column.prop">
        <el-table-column
          :label="column.label"
          :align="column.align || 'center'"
          :prop="column.prop"
          :min-width="column.minWidth || 120"
          :show-overflow-tooltip="column.showOverflowTooltip ?? true"
          :formatter="(row) => formatCellValue(row[column.prop])" />
      </template>
    </el-table>

    <!-- 底部操作区 -->
    <template #footer>
      <div class="dialog-footer flex justify-between w-full">
        <div>
          已选择 <span style="color: #409eff">{{ selectedList.length }}</span> 条
        </div>
        <div>
          <el-button @click="handleCancel">取 消</el-button>
          <el-button type="primary" :disabled="selectedList.length === 0" @click="handleConfirm"> 确 定 </el-button>
        </div>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { debounce } from 'lodash';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, watch, defineProps, defineEmits, nextTick } from 'vue';

// 定义 props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '选择设备',
  },
  width: {
    type: String,
    default: '50%',
  },
  deviceTypeOpts: {
    type: Array,
    default: () => [],
  },
  equipmentList: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: true,
  },
  multiple: {
    type: Boolean,
    default: true,
  },
  selectedIds: {
    type: Array,
    default: () => [],
  },
  columns: {
    type: Array,
    default: () => [
      { label: '设备类型', prop: 'typeName' },
      { label: '设备名称', prop: 'name' },
      { label: '设备编号', prop: 'num' },
      { label: '设备代码', prop: 'code' },
    ],
  },
  searchPlaceholder: {
    type: String,
    default: '设备名称/设备编号/设备代码',
  },
  cascaderProps: {
    type: Object,
    default: () => ({
      label: 'managementTypeName',
      value: 'id',
      children: 'children',
      multiple: false,
      emitPath: false,
      // 允许父、子节点独立选择，不会因为选择子节点而锁定父节点。
      checkStrictly: true,
    }),
  },
});

// 定义 emits
const emits = defineEmits(['update:modelValue', 'query-change', 'selection-change', 'confirm', 'cancel']);

// 组件状态
const queryForm = ref({
  likeName: '',
  // 仅用于级联选择器回显，不能与接口的 nameIds 共用。
  deviceTypeId: null,
  nameIds: null,
  typeId: null,
});

const selectedList = ref([]);
const equipmentTableRef = ref();

// 方法定义
// 只向父组件发送设备查询接口需要的字段，deviceTypeId 仅服务于界面回显。
const getQueryParams = () => ({
  likeName: queryForm.value.likeName,
  typeId: queryForm.value.typeId,
  nameIds: queryForm.value.nameIds,
});

const handleInputSearch = debounce(() => emits('query-change', getQueryParams()), 300);

const handleTypeChange = (val) => {
  const valueKey = props.cascaderProps.value || 'value';
  // 顶层节点是设备大类，后端使用 typeId；其余子节点为设备名称，后端使用 nameIds。
  const isParentType = props.deviceTypeOpts.some((item) => String(item[valueKey]) === String(val));
  // 保留 deviceTypeId，避免切换父、子节点时清空 el-cascader 的 v-model。
  queryForm.value.deviceTypeId = val;
  queryForm.value.typeId = isParentType ? val : null;
  queryForm.value.nameIds = isParentType ? null : val;
  emits('query-change', getQueryParams());
};

const handleSelectionChange = (selection) => {
  selectedList.value = selection;
  emits('selection-change', selection);
};

const formatCellValue = (value) => (value === null || value === undefined || value === '' ? '-' : value);

const restoreSelection = async () => {
  await nextTick();
  const selectedIds = new Set((props.selectedIds || []).map((id) => String(id)));
  equipmentTableRef.value?.clearSelection();
  const selectedRows = props.equipmentList.filter((item) => selectedIds.has(String(item.id)));
  selectedRows.forEach((item) => equipmentTableRef.value?.toggleRowSelection(item, true));
  selectedList.value = selectedRows;
};

const handleSingleSelect = (row) => {
  return selectedList.value.length === 0 || selectedList.value[0].id === row.id;
};

const handleConfirm = () => {
  emits('confirm', [...selectedList.value]);
  emits('update:modelValue', false);
};

const handleCancel = () => {
  emits('cancel');
  emits('update:modelValue', false);
  resetComponent();
};

const resetComponent = () => {
  queryForm.value = {
    likeName: '',
    deviceTypeId: null,
    nameIds: null,
    typeId: null,
  };
  selectedList.value = [];
  emits('selection-change', []);
};

// 监听 visible 变化
watch(
  () => props.modelValue,
  (val) => {
    if (!val) {
      resetComponent();
    } else {
      restoreSelection();
    }
  }
);

watch([() => props.equipmentList, () => props.selectedIds], restoreSelection, { deep: true });
</script>

<style scoped>
.dialog-footer {
  padding: 15px 20px 20px;
  border-top: 1px solid #f2f3f5;
}
</style>
