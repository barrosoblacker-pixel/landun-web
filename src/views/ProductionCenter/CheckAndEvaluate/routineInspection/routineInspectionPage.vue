<script setup lang="ts">
import BasePagination from '@/components/base/BasePagination.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
import { delRoutineInspection, listRoutineInspection, RoutineInspectionType } from '@/data/productionCenter/routineInspection/routineInspectionApi';
import type { RoutineInspectionVO } from '@/data/productionCenter/routineInspection/routineInspectionTypes';
import { getTitleType } from '@/utils/titleTypeShow';
import { download } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import RoutineInspectionDetail from './routineInspectionDetail.vue';
import RoutineLogActionDialog from './RoutineLogActionDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import WithPermission from '@/components/base/WithPermission.vue';
import { useSectionStore } from '@/store/sectionStore';
import { getCurOrgAndProjectId } from '@/utils/section';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
const TABLE_CONFIG_CODE = 'SAFETY_LOG_TABLE';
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
const routineInspectionList = ref<RoutineInspectionVO[]>([]);
const selectionData = ref<RoutineInspectionVO[]>([]);
const detailRef = ref<InstanceType<typeof RoutineInspectionDetail> | null>(null);
const actionRef = ref<InstanceType<typeof RoutineLogActionDialog> | null>(null);
// 查询表单
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({
  pageNumber: 1,
  pageSize: 10,
});
const total = ref(0);
const formConfig = reactive<SearchFormConfig[]>([
  { label: '检查人', key: 'inspectorName', type: 'input', props: { placeholder: '请输入' } },
  { label: '巡查日期', key: 'routineDate', type: 'date', props: { placeholder: '请选择', valueFormat: 'YYYY-MM-DD' } },
]);

/** 多选框选中数据 */
const handleSelectionChange = (selection: RoutineInspectionVO[]) => {
  selectionData.value = selection ?? [];
};

/** 新增按钮操作 */
const handleAdd = async () => {
  actionRef.value?.open('add');
};

/** 修改按钮操作 */
const handleUpdate = async (row?: RoutineInspectionVO) => {
  const _id = row?.id || selectionData.value?.[0]?.id;
  const rowData = row ?? selectionData.value?.[0];
  actionRef.value?.open('edit', _id, rowData);
};

/**详情 */
const handleDetail = async (data: RoutineInspectionVO) => {
  const _id = data?.id || selectionData.value?.[0]?.id;
  const rowData = data ?? selectionData.value?.[0];
  detailRef.value?.open('detail', _id, rowData);
};

/** 删除按钮操作 */
const handleDelete = async (row?: RoutineInspectionVO) => {
  const _ids = row?.id || selectionData.value?.map((item) => item.id);
  ElMessageBox.confirm('是否确认删除此条数据?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    loading.value = false;
    await delRoutineInspection(_ids);
    ElMessage.success('删除成功');
    getList();
  });
};

const renderUserName = (list: { userId?: string; name?: string }[]) => {
  if (list?.length) {
    return list.map((item) => item?.name).join(',');
  } else {
    return '-';
  }
};

/** 查询安全巡查列表 */
const getList = async (val?: object) => {
  wrapLoading(async () => {
    const res = await listRoutineInspection({
      ...paginationParams.value,
      orgIds: orgList.value?.map((item) => item.id ?? '').filter(Boolean) ?? [],
      type: RoutineInspectionType.SECURITYLOG,
      ...val,
    });
    routineInspectionList.value = res.rows;
    total.value = res.total;
  });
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
    type: RoutineInspectionType.SECURITYLOG,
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
  <div class="w-full h-full flex flex-col overflow-hidden bg-[#f3f6fb]">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <SearchForm title="安全日志" :formConfig="formConfig" @search="getList" placeholder="检查人">
        <template #buttonGroup>
          <div>
            <WithPermission :menu-code="'system:routine:export'">
              <el-button type="primary" @click="handleExport">台账导出</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:routine:add'" v-if="getCurOrgAndProjectId()?.isOwnSection">
              <el-button type="primary" @click="handleAdd">新增日志</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:routine:export'">
              <el-button type="primary" :disabled="selectionData?.length != 1" @click="customExport" plain>自定义导出</el-button>
            </WithPermission>
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        v-loading="loading"
        style="flex: 1"
        class="no-border-table"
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
        <el-table-column
          label="天气"
          align="left"
          prop="weatherCondition"
          :width="colWidths.weatherCondition"
          show-overflow-tooltip
          min-width="120" />
        <el-table-column label="检查人" align="left" prop="inspector" :width="colWidths.inspector">
          <template #default="{ row }">
            <span>{{ renderUserName(row?.inspector ?? []) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="left" width="200" class-name="small-padding fixed-width" :resizable="false">
          <template #default="{ row }">
            <WithPermission :menu-code="'system:routine:edit'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
              <el-button link type="primary" @click="handleUpdate(row)">编辑</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:routine:view'">
              <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:routine:del'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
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
  <RoutineInspectionDetail ref="detailRef" @init="getList" />
  <RoutineLogActionDialog
    ref="actionRef"
    :log-type="RoutineInspectionType.SECURITYLOG"
    add-title="新增巡查日志"
    edit-title="修改巡查日志"
    @init="getList" />
  <!-- 自定义导出 -->
  <customExportDialog ref="customExportDialogRef" :configCode="'SECURITY_LOG'" />
</template>
