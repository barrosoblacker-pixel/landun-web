<script setup lang="ts">
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import SuperpositionDetail from './SuperpositionDetail.vue';
import RoutineLogActionDialog from '../routineInspection/RoutineLogActionDialog.vue';
import { storeToRefs } from 'pinia';
import { download } from '@/utils/utils';
import { getTitleType } from '@/utils/titleTypeShow';
import BasePagination from '@/components/base/BasePagination.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import type { RoutineInspectionVO } from '@/data/productionCenter/routineInspection/routineInspectionTypes';
import { delRoutineInspection, listRoutineInspection, RoutineInspectionType } from '@/data/productionCenter/routineInspection/routineInspectionApi';
import WithPermission from '@/components/base/WithPermission.vue';
import { useSectionStore } from '@/store/sectionStore';
import { getCurOrgAndProjectId } from '@/utils/section';
import { useTableColStore } from '@/store/tableColStore';
const { loading, wrapLoading } = useLoading();
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'SUP_LOG_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
type TableColumnWidths = Record<string, string | number>;
const colWidths = computed<TableColumnWidths>(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});
const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const detailRef = ref<InstanceType<typeof SuperpositionDetail> | null>(null);
const actionRef = ref<InstanceType<typeof RoutineLogActionDialog> | null>(null);
const routineInspectionList = ref<RoutineInspectionVO[]>([]);
const selectionData = ref<RoutineInspectionVO[]>([]);
const total = ref(0);

// 查询表单
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({
  pageNumber: 1,
  pageSize: 10,
});

/** 多选框选中数据 */
const handleSelectionChange = (selection: RoutineInspectionVO[]) => {
  selectionData.value = selection ?? [];
};

/** 修改按钮操作 */
const handleUpdate = async (row?: RoutineInspectionVO) => {
  const _id = row?.id || selectionData.value?.[0]?.id;
  const rowData = row ?? selectionData.value?.[0];
  actionRef.value?.open('edit', _id, rowData);
};

/**详情 */
const handleDetail = async (data: RoutineInspectionVO) => {
  const _id = data?.id || selectionData.value[0]?.id;
  const rowData = data ?? selectionData.value?.[0];
  detailRef.value?.open('detail', _id, rowData);
};

/** 删除按钮操作 */
const handleDelete = async (row?: RoutineInspectionVO) => {
  const _ids = row?.id || selectionData.value?.map((item) => item.id);
  ElMessageBox.confirm('是否确认删除此条数据?', '提示', { type: 'warning' }).then(async () => {
    await delRoutineInspection(_ids);
    ElMessage.success('删除成功');
    await getList();
  });
};

const renderUserName = (list: { userId?: string; name?: string }[]) => {
  if (list?.length) {
    return list.map((item) => item?.name).join(',');
  } else {
    return '-';
  }
};

/** 查询监理巡查列表 */
const getList = async (val?: object) => {
  wrapLoading(async () => {
    const res = await listRoutineInspection({
      ...paginationParams.value,
      ...val,
      type: RoutineInspectionType.SUPERVISIONLOG,
      orgIds: orgList.value?.map((item) => item.id ?? '').filter(Boolean) ?? [],
    });
    routineInspectionList.value = res.rows;
    total.value = res.total;
  });
};
const formConfig = reactive<SearchFormConfig[]>([
  { label: '检查人', key: 'inspectorName', type: 'input', props: { placeholder: '请输入' } },
  { label: '巡查日期', key: 'routineDate', type: 'date', props: { placeholder: '请选择', valueFormat: 'YYYY-MM-DD' } },
]);
/** 新增按钮操作 */
const handleAdd = async () => {
  actionRef.value?.open('add');
};
// 自定义导出
const customExportDialogRef = ref<InstanceType<typeof customExportDialog> | null>(null);
const customExport = () => {
  customExportDialogRef.value?.showDialog(selectionData.value);
};
// 台账导出
const handleExport = async () => {
  const params = {
    ids: selectionData.value?.map((item) => item.id),
    ...paginationParams.value,
    orgIds: orgList.value?.map((item) => item.id ?? '').filter(Boolean) ?? [],
    type: RoutineInspectionType.SUPERVISIONLOG,
  };
  await download('/system/Routine/export', params);
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getList();
});

watch(
  () => orgList.value,
  () => {
    getList();
  }
);
</script>
<template>
  <div class="w-full h-full flex flex-col overflow-hidden p-4 bg-[#f3f6fb]">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <SearchForm title="监理日志" :formConfig="formConfig" @search="getList" placeholder="检查人">
        <template #buttonGroup>
          <div>
            <WithPermission :menu-code="'system:SupervisionLog:export'">
              <el-button type="primary" @click="handleExport">台账导出</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:SupervisionLog:add'" v-if="getCurOrgAndProjectId()?.isOwnSection">
              <el-button type="primary" @click="handleAdd">新增日志</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:SupervisionLog:export'">
              <el-button :disabled="selectionData?.length != 1" type="primary" @click="customExport" plain>自定义导出</el-button>
            </WithPermission>
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        v-loading="loading"
        class="flex-1 no-border-table"
        :data="routineInspectionList"
        border
        row-key="id"
        @selection-change="handleSelectionChange"
        @header-dragend="handleHeaderDragend">
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
        <el-table-column
          label="项目名称"
          align="left"
          min-width="180"
          prop="projectName"
          :width="colWidths.projectName"
          show-overflow-tooltip
          v-if="getTitleType('projectName')">
          <template #default="scope">
            <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="标段号" align="left" prop="code" :width="colWidths.code" show-overflow-tooltip v-if="getTitleType('bidSectionName')">
          <template #default="scope">
            <span>{{ scope.row?.code ?? '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="巡查日期" align="left" prop="routineDate" :width="colWidths.routineDate" />
        <el-table-column label="天气" align="left" prop="weatherCondition" :width="colWidths.weatherCondition" />
        <el-table-column label="检查人" align="left" prop="inspector" :width="colWidths.inspector">
          <template #default="{ row }">
            <span>{{ renderUserName(row?.inspector ?? []) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="left" width="150" class-name="small-padding fixed-width" :resizable="false">
          <template #default="{ row }">
            <WithPermission :menu-code="'system:SupervisionLog:edit'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
              <el-button link type="primary" @click="handleUpdate(row)">编辑</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:SupervisionLog:view'">
              <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:SupervisionLog:del'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
              <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
            </WithPermission>
          </template>
        </el-table-column>
      </el-table>

      <BasePagination
        v-show="total > 0"
        :total="total"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        @change="getList" />
    </div>
  </div>
  <SuperpositionDetail ref="detailRef" @init="getList" />
  <RoutineLogActionDialog
    ref="actionRef"
    :log-type="RoutineInspectionType.SUPERVISIONLOG"
    add-title="新增巡查日志"
    edit-title="修改巡查日志"
    @init="getList" />
  <!-- 自定义导出 -->
  <customExportDialog ref="customExportDialogRef" :configCode="'JL_LOG'" />
</template>
<style scoped lang="scss"></style>
