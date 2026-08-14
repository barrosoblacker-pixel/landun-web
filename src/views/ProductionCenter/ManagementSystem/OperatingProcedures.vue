<script setup lang="ts">
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
import { defaultPageSizes } from '@/constants/app';
import { deleteOperatingInstructionApi, getOperatingInstructionListApi } from '@/data/ManagementSystem/operating_instructionApi';
import type { OperatingInstructionListVo } from '@/data/ManagementSystem/operating_instructionType';
import { OperatingInstructionRuleEnum } from '@/enums/management';
import { useSectionStore } from '@/store/sectionStore';
import { getTitleType } from '@/utils/titleTypeShow';
import { arrayToTree, download, objectToEnum, objectToTagsEnum } from '@/utils/utils';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import OperatingAction from './components/OperatingAction.vue';
import EquipmentDetail from './components/equipmentDetail.vue';
import { getProjectTypeList, type ProjectTypeItem } from '@/data/management';
import { ApprovalFlowModuleEnum, globalAuditStatusOptions, globalAuditStatusTagsOptions } from '@/enums/global';
import { getCurOrgAndProjectId } from '@/utils/section';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import { useTableColStore } from '@/store/tableColStore';
const { loading, wrapLoading } = useLoading();
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const operatingInstructionList = ref<OperatingInstructionListVo[]>([]);
const selected = ref<OperatingInstructionListVo[]>([]);
const total = ref<number>(0);
const searchFormRef = ref<InstanceType<typeof SearchForm> | null>(null);
const OperatingActionRef = ref<InstanceType<typeof OperatingAction> | null>(null);
const EquipmentDetailRef = ref<InstanceType<typeof EquipmentDetail> | null>(null);

const recordDialogVisible = ref(false);
const recordDialogRef = ref<InstanceType<typeof RevisionRecordDialog> | null>(null);
// 修改记录 查看
const operateRecordsDialogOpen = (id: string, event: Event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭修改记录弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};

const TABLE_CONFIG_CODE = 'MGT_PROC_TABLE';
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

const workTypeOptions = ref<ProjectTypeItem[]>([]);
const equipmentTypeOptions = ref<ProjectTypeItem[]>([]);
const searchFormValues = ref<Record<string, FormValueType>>({});
// 保存规范化后的查询条件，供翻页、排序及数据变更后的刷新统一复用。
const listQueryParams = ref<Record<string, unknown>>({});
const { orgList } = storeToRefs(useSectionStore());
const { options } = globalAuditStatusOptions;
const sortRules = ref<{ field?: string; direction?: string }>({});

const getRuleTypeList = () => {
  const ruleTypeList = searchFormValues.value.ruleTypeList;
  return Array.isArray(ruleTypeList) ? ruleTypeList.map(String) : [];
};

const hasRuleType = (ruleType: '0' | '1') => getRuleTypeList().includes(ruleType);

const getTypeTreeData = (ruleType: '0' | '1', options: ProjectTypeItem[]) => {
  return hasRuleType(ruleType) ? arrayToTree(options) : [];
};

const handleTypeVisibleChange = (visible = false, ruleType: '0' | '1') => {
  if (!visible || hasRuleType(ruleType)) return;
  ElMessage.warning(ruleType === '0' ? '请先勾选工种操作规程' : '请先勾选设备操作规程');
};

const normalizeSearchParams = (params: Record<string, unknown>) => {
  const ruleTypeList = Array.isArray(params.ruleTypeList) ? params.ruleTypeList.map(String) : [];
  const nextParams = { ...params };
  if (!ruleTypeList.includes('0')) delete nextParams.workTypeList;
  if (!ruleTypeList.includes('1')) delete nextParams.deviceTypeList;
  return nextParams;
};

const syncTypeFilterByRuleType = (values: Record<string, FormValueType>) => {
  const shouldClearWorkType = !hasRuleType('0') && Array.isArray(values.workTypeList) && values.workTypeList.length;
  const shouldClearDeviceType = !hasRuleType('1') && Array.isArray(values.deviceTypeList) && values.deviceTypeList.length;

  if (!shouldClearWorkType && !shouldClearDeviceType) return;

  nextTick(() => {
    if (shouldClearWorkType) searchFormRef.value?.updateFormByKeys('workTypeList', []);
    if (shouldClearDeviceType) searchFormRef.value?.updateFormByKeys('deviceTypeList', []);
  });
};

const formConfig = computed<SearchFormConfig[]>(() => [
  { label: '名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'auditStatusList',
    type: 'checkbox',
    options: options.filter((item) => !['ENABLE', 'DEACTIVATE', 'DRAFT'].includes(item?.value ?? '')),
  },
  { label: '规程类型', key: 'ruleTypeList', type: 'checkbox', options: objectToEnum(OperatingInstructionRuleEnum) as SearchOptionsVo[] },
  {
    label: '工种类型',
    key: 'workTypeList',
    type: 'el-tree-select',
    props: {
      data: getTypeTreeData('0', workTypeOptions.value),
      props: { value: 'id', label: 'managementTypeName', children: 'children' },
      valueKey: 'id',
      placeholder: '请选择',
      multiple: true,
      filterable: true,
      clearable: true,
      checkStrictly: true,
    },
    events: { 'visible-change': (visible?: boolean) => handleTypeVisibleChange(visible, '0') },
  },
  {
    label: '设备类型',
    key: 'deviceTypeList',
    type: 'el-tree-select',
    props: {
      data: getTypeTreeData('1', equipmentTypeOptions.value),
      props: { value: 'id', label: 'managementTypeName', children: 'children' },
      valueKey: 'id',
      placeholder: '请选择',
      multiple: true,
      filterable: true,
      clearable: true,
      checkStrictly: true,
    },
    events: { 'visible-change': (visible?: boolean) => handleTypeVisibleChange(visible, '1') },
  },
]);
const getOperatingInstructionList = () => {
  wrapLoading(async () => {
    const params = {
      ...paginationParams.value,
      ...listQueryParams.value,
      ...sortRules.value,
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : undefined,
    };
    await getOperatingInstructionListApi(params).then((res) => {
      operatingInstructionList.value = res?.rows ?? [];
      total.value = res?.total ?? 0;
    });
  });
};

const handleAddOrChange = (type: string, row?: OperatingInstructionListVo) => {
  OperatingActionRef.value?.open(type, row);
};

const handleSelected = (selection: OperatingInstructionListVo[]) => {
  selected.value = selection ?? [];
};

const handleSearch = (params: object) => {
  listQueryParams.value = normalizeSearchParams(params as Record<string, unknown>);
  getOperatingInstructionList();
};

const handleFilterValueChange = (val: Record<string, FormValueType>) => {
  searchFormValues.value = val;
  syncTypeFilterByRuleType(val);
};

const handleExport = () => {
  const selectedIds = selected.value.map((item) => item.id).filter(Boolean);
  const params = {
    // 导出复用列表已执行的查询和排序条件，避免累积已清空或尚未查询的筛选值。
    ...listQueryParams.value,
    ...sortRules.value,
    ids: selectedIds.length ? selectedIds : undefined,
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  };
  download('/system/bscOptProcess/export', params);
};
// 自定义导出
const customExportDialogRef = ref<InstanceType<typeof customExportDialog> | null>(null);
const customExport = () => {
  customExportDialogRef.value?.showDialog(selected.value);
};
const handleDelete = (row: OperatingInstructionListVo) => {
  ElMessageBox.confirm('是否确认删除?', '提示', { type: 'warning' }).then(() => {
    wrapLoading(async () => {
      await deleteOperatingInstructionApi(row?.id ?? '').then(() => {
        ElMessage.success('删除成功');
        getOperatingInstructionList();
      });
    });
  });
};

// 列表排序事件
function handleSortChange(data: { prop: string; order: string }) {
  const { prop, order } = data;
  if (prop && order) {
    const pattern = order.replace(/ending$/, '');
    sortRules.value = { field: prop, direction: pattern.toLocaleUpperCase() ?? '' };
  } else {
    sortRules.value = {};
  }
  getOperatingInstructionList();
}

const getTypeOption = async () => {
  const [workData, equipmentData] = await Promise.all([
    getProjectTypeList({ managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION' }),
    getProjectTypeList({ managementDifferentiation: 'DEVICE_TYPE' }),
  ]);
  workTypeOptions.value = workData?.data ?? [];
  equipmentTypeOptions.value = equipmentData?.data ?? [];
};

const callback = () => {
  return selected.value?.map((item) => item?.id ?? '').filter(Boolean);
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getOperatingInstructionList();
  getTypeOption();
});

watch(
  () => orgList.value,
  () => {
    getOperatingInstructionList();
  }
);
</script>
<template>
  <div class="flex-1 overflow-hidden flex flex-col pt-4">
    <SearchForm
      ref="searchFormRef"
      :form-config="formConfig"
      title="操作规程"
      placeholder="规程名称"
      @search="handleSearch"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      @value-change="handleFilterValueChange">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <template v-if="getCurOrgAndProjectId()?.isOwnSection">
            <WithPermission :menu-code="'system:operating:add'">
              <el-button type="primary" @click="() => handleAddOrChange('add')">新增规程</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:operating:approve'">
              <InitiateApprovalButton
                type="primary"
                :disabled="!selected.length || selected.some((item) => ['PASSED', 'IN_REVIEW'].includes(item?.auditStatus ?? ''))"
                :modelName="ApprovalFlowModuleEnum.OPERATING_PROCEDURES"
                :callback="callback"
                @submit-success="getOperatingInstructionList" />
            </WithPermission>
            <WithPermission :menu-code="'system:operating:approve'">
              <RevokeApprovalButton
                type="primary"
                :disabled="!selected.length || selected.some((item) => item?.auditStatus !== 'IN_REVIEW')"
                :modelName="ApprovalFlowModuleEnum.OPERATING_PROCEDURES"
                :callback="callback"
                @submit-success="getOperatingInstructionList" />
            </WithPermission>
          </template>
          <WithPermission :menu-code="'system:operating:export'">
            <el-button type="primary" plain @click="handleExport">台账导出</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:operating:export'">
            <el-button type="primary" :disabled="selected?.length != 1" plain @click="customExport">自定义导出</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <div class="flex-1 overflow-hidden flex flex-col">
      <el-table
        v-if="tableConfigReady"
        :data="operatingInstructionList"
        row-key="id"
        @selection-change="handleSelected"
        @sort-change="handleSortChange"
        @header-dragend="handleHeaderDragend"
        v-loading="loading"
        border
        class="w-full flex-1 no-border-table">
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
        <el-table-column
          label="项目名称"
          align="left"
          min-width="180"
          prop="projectName"
          :width="colWidths.projectName"
          show-overflow-tooltip
          v-if="getTitleType('projectName')" />
        <el-table-column
          label="标段号"
          align="left"
          prop="orgCode"
          min-width="120"
          :width="colWidths.orgCode"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')" />
        <el-table-column label="规程类型" align="left" min-width="120" prop="ruleName" :width="colWidths.ruleName" show-overflow-tooltip />
        <el-table-column label="名称" align="left" prop="name" min-width="100" :width="colWidths.name" show-overflow-tooltip />
        <el-table-column label="审核状态" align="left" min-width="120" prop="auditStatus" :width="colWidths.auditStatus" show-overflow-tooltip>
          <template #default="scope">
            <DictTag :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="scope.row?.auditStatus" />
          </template>
        </el-table-column>
        <el-table-column align="left" label="修改记录" column-key="record" min-width="100" :width="colWidths.record" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="left" min-width="160" prop="createTime" :width="colWidths.createTime" show-overflow-tooltip sortable>
          <template #default="scope">
            <span>{{ scope.row.createTime ? scope.row.createTime : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" align="left" width="200" class-name="small-padding fixed-width" :resizable="false">
          <template #default="{ row }">
            <WithPermission :menuCode="'system:operating:edit'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
              <el-button
                link
                type="primary"
                :disabled="['PASSED', 'IN_REVIEW'].includes(row?.auditStatus ?? '')"
                @click="() => handleAddOrChange('change', row)">
                编辑
              </el-button>
            </WithPermission>
            <WithPermission :menuCode="'system:operating:detail'">
              <el-button link type="primary" @click="() => EquipmentDetailRef?.open(row)">详情</el-button>
            </WithPermission>
            <WithPermission :menuCode="'system:operating:delete'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
              <el-button link @click="handleDelete(row)" el-button :disabled="['IN_REVIEW'].includes(row?.auditStatus ?? '')" type="danger"
                >删除</el-button
              >
            </WithPermission>
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        v-show="total"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total"
        :page-sizes="defaultPageSizes"
        @change="() => getOperatingInstructionList()">
      </BasePagination>
    </div>
    <OperatingAction ref="OperatingActionRef" @init="getOperatingInstructionList" />
    <EquipmentDetail ref="EquipmentDetailRef" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'OPERATING_EXPORT'" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>
