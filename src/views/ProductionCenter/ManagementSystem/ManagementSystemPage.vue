<script setup lang="ts">
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
import { defaultPageSizes } from '@/constants/app';
import { deleteManagementApi, getManagementListApi } from '@/data/ManagementSystem/management_systemApi';
import type { ManagementSystemListVo } from '@/data/ManagementSystem/management_systemType';
import { useSectionStore } from '@/store/sectionStore';
// download,
import { objectToTagsEnum, viewPdfViewByType } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import { ref, watch, onMounted, inject, computed } from 'vue';
import ManageSystemAction from './components/manageSystemAction.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import UploadFileDialog from './components/uploadFileDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { ApprovalFlowModuleEnum, globalAuditStatusOptions, globalAuditStatusTagsOptions } from '@/enums/global';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import { ArrowDown } from '@element-plus/icons-vue';
import { usePermissionStore } from '@/store/permissionStore';
import { useTableColStore } from '@/store/tableColStore';

interface CurOrgAndProjectInfo {
  orgId: string | null;
  projectId: string | null;
  supervisionId?: string | null;
  isOwnSection: boolean;
}
type GetCurOrgAndProjectIdFn = (way?: number, projectInfo?: unknown) => CurOrgAndProjectInfo;
const getCurOrgAndProjectId = inject<GetCurOrgAndProjectIdFn>('getCurOrgAndProjectId') as GetCurOrgAndProjectIdFn;
// 当前标段变化时重新计算页面级归属，用于控制新增和批量审批入口。
const sectionInfo = computed(() => getCurOrgAndProjectId(2));

// 行操作必须按记录自身的组织归属判断，避免页面级状态放开其他标段的数据。
const isOwnManagementRow = (row: ManagementSystemListVo) => getCurOrgAndProjectId(2, row)?.isOwnSection ?? false;

const permissionStore = usePermissionStore();
const { permissions } = storeToRefs(permissionStore);

const hasOnlineAdd = computed(() => !!sectionInfo.value?.isOwnSection && !!permissions.value?.includes('system:managementSystem:add'));
const hasFileUploadAdd = computed(() => !!sectionInfo.value?.isOwnSection && !!permissions.value?.includes('system:managementSystem:add'));

const addButtonsCount = computed(() => {
  let count = 0;
  if (hasOnlineAdd.value) count++;
  if (hasFileUploadAdd.value) count++;
  return count;
});

const TABLE_CONFIG_CODE = 'MGT_SYSTEM_TABLE';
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

const { loading, wrapLoading } = useLoading();
const managementList = ref<ManagementSystemListVo[]>([]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// 持久化当前筛选条件，保证翻页、排序及增删改后的列表刷新仍使用同一查询口径。
const listQueryParams = ref<Record<string, FormValueType>>({});
const selected = ref<ManagementSystemListVo[]>([]);
const total = ref<number>(0);
const actionManagementRef = ref<InstanceType<typeof ManageSystemAction> | null>(null);
const uploadFileDialogRef = ref<InstanceType<typeof UploadFileDialog> | null>(null);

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
const SearchFormRef = ref<InstanceType<typeof SearchForm> | null>(null);
const exportParams = ref<Record<string, unknown>>({});
const { orgList } = storeToRefs(useSectionStore());
const { options } = globalAuditStatusOptions;
const sortRules = ref<{ field?: string; direction?: string }>({});
const formConfig = ref<SearchFormConfig[]>([
  { label: '制度名称', key: 'systemName', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'auditStatusList',
    type: 'checkbox',
    options: options.filter((item) => !['ENABLE', 'DEACTIVATE', 'DRAFT'].includes(item?.value ?? '')),
  },
]);

const zhbId = ref<string | null>(null); // 建设单位id

const getManagementList = () => {
  wrapLoading(async () => {
    const orgIds: string[] = [];
    if (orgList.value?.length) {
      orgIds.push(...orgList.value.map((item) => item.id).filter((id) => id));
    }
    if (zhbId.value) {
      orgIds.push(zhbId.value);
    }
    const params = {
      ...paginationParams.value,
      ...listQueryParams.value,
      ...sortRules.value,
      orgIds: orgIds.length > 0 ? orgIds : undefined,
    };
    const res = await getManagementListApi(params);
    managementList.value = res.rows ?? [];
    total.value = res.total ?? 0;
  });
};

const handleSelected = (selection: ManagementSystemListVo[]) => {
  selected.value = selection ?? [];
  if (selection?.length) {
    exportParams.value.ids = selected.value?.map((item) => item?.id ?? '').filter(Boolean);
  } else {
    delete exportParams.value?.['ids'];
  }
};

const handleSearch = (params: Record<string, FormValueType>) => {
  listQueryParams.value = { ...params };
  getManagementList();
};

const canManageAttachments = (row: ManagementSystemListVo) => {
  return !!permissions.value?.includes('system:managementSystem:add') && isOwnManagementRow(row);
};

const handleUploadFile = (type: string, row?: ManagementSystemListVo) => {
  // 附件数量始终可点击查看；只有新增权限且属于本标段时才开放上传、替换和删除。
  const editable = type === 'upload' ? !!row && canManageAttachments(row) : true;
  uploadFileDialogRef.value?.showDialog(type, row, editable);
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
  getManagementList();
}

const callback = () => {
  return selected.value?.map((item) => item?.id ?? '').filter(Boolean);
};

const handleChangeManagement = (type: string, row?: ManagementSystemListVo) => {
  if (!row || row?.type === '0') {
    actionManagementRef.value?.open(type, row);
  } else if (row?.type === '1') {
    uploadFileDialogRef.value?.showDialog(type, row);
  }
};

// const handleExport = () => {
//   const params = {
//     ...exportParams.value,
//     orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
//   };
//   download('/system/bscManagementSystem/export', params);
// };

const handleDelete = (row: ManagementSystemListVo) => {
  ElMessageBox.confirm('是否确认删除该记录?', '提示', { type: 'warning' }).then(() => {
    wrapLoading(async () => {
      if (!row?.id) return;
      await deleteManagementApi(row?.id).then(() => {
        ElMessage.success('删除成功！');
        getManagementList();
      });
    });
  });
};

const handlePreview = (row: ManagementSystemListVo, type: string) => {
  if (row?.type === '0') {
    handleEstablishment(row, type);
  } else if (row?.type === '1') {
    viewPdfViewByType(row?.makeFiles?.[0]?.filePath ?? '');
  }
};
// 编制事件
const handleEstablishment = (row: ManagementSystemListVo, type: string) => {
  let path = '/planPreparation';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  url.searchParams.append('fromPath', '/production/managementSystem/institutionSystem');
  url.searchParams.append('configType', 'managementSystem');
  url.searchParams.append('id', row?.id ?? '');
  url.searchParams.append('model', type);
  url.searchParams.append('name', row?.systemName ?? '');
  url.searchParams.append('officeModule', 'MANAGEMENT_INSTITUTION');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'PLAN_PREPARATION');
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getManagementList();
});

// 获取项目信息
// const getProjectInfo = async (id?: string | number) => {
//   wrapLoading(async () => {
//     const targetId = id;
//     if (!targetId) return;
//     const { data } = await getProjectDetail(targetId);
//     if (data.zhbId) {
//       zhbId.value = String(data.zhbId);
//       getManagementList();
//     }
//   });
// };

// watch(
//   () => sectionProjectId,
//   (val) => {
//     if (val?.value) {
//       getProjectInfo(val?.value);
//     } else {
//       zhbId.value = null;
//       getManagementList();
//     }
//   },
//   { immediate: true, deep: true }
// );

watch(
  () => orgList.value,
  () => {
    getManagementList();
  }
);
</script>
<template>
  <div class="flex-1 overflow-hidden flex flex-col pt-4">
    <SearchForm
      :form-config="formConfig"
      ref="SearchFormRef"
      title="管理制度"
      placeholder="制度名称"
      @search="handleSearch"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      @value-change="(val) => (exportParams = { ...exportParams, ...val })">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <template v-if="sectionInfo?.isOwnSection">
            <el-dropdown v-if="addButtonsCount === 2" trigger="click">
              <el-button type="primary">
                新增制度<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="() => handleUploadFile('create')">文件上传</el-dropdown-item>
                  <el-dropdown-item @click="() => handleChangeManagement('create')">在线编制</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <template v-else-if="addButtonsCount === 1">
              <el-button v-if="hasOnlineAdd" type="primary" plain @click="() => handleChangeManagement('create')">在线编制</el-button>
              <el-button v-else-if="hasFileUploadAdd" type="primary" plain @click="() => handleUploadFile('create')">文件上传</el-button>
            </template>
            <WithPermission :menu-code="'system:managementSystem:publish'">
              <InitiateApprovalButton
                type="primary"
                :disabled="!selected.length || selected.some((item) => ['PASSED', 'IN_REVIEW'].includes(item?.auditStatus ?? ''))"
                :modelName="ApprovalFlowModuleEnum.MANAGEMENT_SYSTEM"
                :callback="callback"
                @submit-success="getManagementList" />
            </WithPermission>
            <WithPermission :menu-code="'system:managementSystem:publish'">
              <RevokeApprovalButton
                type="primary"
                :disabled="!selected.length || selected.some((item) => item?.auditStatus !== 'IN_REVIEW')"
                :modelName="ApprovalFlowModuleEnum.MANAGEMENT_SYSTEM"
                :callback="callback"
                @submit-success="getManagementList" />
            </WithPermission>
          </template>
          <!-- <WithPermission :menu-code="'system:managementSystem:export'">
            <el-button type="primary" plain @click="handleExport">台账导出</el-button>
          </WithPermission> -->
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :data="managementList"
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
        v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        prop="orgName"
        min-width="120"
        :width="colWidths.orgName"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row?.orgName ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="制度名称" align="left" prop="systemName" min-width="200" :width="colWidths.systemName" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row?.systemName ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="left" prop="auditStatus" min-width="120" :width="colWidths.auditStatus" show-overflow-tooltip>
        <template #default="scope">
          <DictTag :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="scope.row?.auditStatus" />
        </template>
      </el-table-column>
      <el-table-column label="发布时间" align="left" min-width="160" prop="publishTime" :width="colWidths.publishTime" show-overflow-tooltip sortable>
        <template #default="scope">
          <span>{{ scope.row.publishTime ? scope.row.publishTime : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="附件" align="left" min-width="80" prop="fileCount" :width="colWidths.fileCount" show-overflow-tooltip>
        <template #default="scope">
          <el-button type="primary" link @click="() => handleUploadFile('upload', scope.row)">
            {{ scope.row.fileCount ? scope.row.fileCount : 0 }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" column-key="record" min-width="100" :width="colWidths.record" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="220" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menuCode="'system:managementSystem:edit'" v-if="isOwnManagementRow(row)">
            <el-button
              link
              type="primary"
              @click="() => handleChangeManagement('update', row)"
              :disabled="['PASSED', 'IN_REVIEW'].includes(row?.auditStatus ?? '')">
              编辑
            </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:managementSystem:est'" v-if="isOwnManagementRow(row)">
            <el-button
              :disabled="['PASSED', 'IN_REVIEW'].includes(row?.auditStatus ?? '') || row?.type === '1'"
              link
              type="primary"
              @click="() => handleEstablishment(row, 'edit')">
              编制
            </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:managementSystem:detail'">
            <el-button link type="primary" @click="() => handlePreview(row, 'view')">预览</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:managementSystem:delete'" v-if="isOwnManagementRow(row)">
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
      @change="() => getManagementList()">
    </BasePagination>
  </div>
  <ManageSystemAction ref="actionManagementRef" @init="getManagementList" />
  <UploadFileDialog ref="uploadFileDialogRef" @init="getManagementList" />
  <!-- 修改记录弹窗 -->
  <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
</template>
