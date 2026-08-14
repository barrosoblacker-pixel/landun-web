<template>
  <div class="target-management-card w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      title="目标管理"
      class="target-management-search"
      :formConfig="filterConfig"
      :customKey="'likeName'"
      @reset="paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize }"
      @search="objectiveSearch"
      placeholder="年度/姓名">
      <template #buttonGroup>
        <div class="flex items-center gap-2">
          <el-button v-show="sectionInfo.isOwnSection" type="primary" @click="objectiveLoadingFunc('add')" v-permission="'system:objective:add'"
            >新增</el-button
          >
          <InitiateApprovalButton
            v-permission="'system:objective:review'"
            type="primary"
            :disabled="!selectedUsers.length || selectionListFunc"
            :modelName="ApprovalFlowModuleEnum.GOAL_MANAGEMENT"
            :callback="callback"
            @submit-success="getTableList">
          </InitiateApprovalButton>
          <RevokeApprovalButton
            type="primary"
            v-permission="'system:objective:review'"
            :disabled="!selectedUsers.length || selectionListOnFunc"
            :modelName="ApprovalFlowModuleEnum.GOAL_MANAGEMENT"
            :callback="callback"
            @submit-success="getTableList">
          </RevokeApprovalButton>
          <!-- <el-button type="primary" :disabled="!selectedUsers?.length" plain @click="planningBatchExport" v-permission="'system:objective:export'"
            >台账导出</el-button
          > -->
          <!-- 选择标段后才可导出 -->
          <el-button
            class="batch-btn"
            type="primary"
            :disabled="selectedUsers?.length != 1 || !sectionId"
            plain
            @click="customExport"
            v-permission="'system:objective:export'"
            >自定义导出</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      v-loading="loading"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="objectiveTable"
      row-key="id"
      border
      class="target-management-table w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        min-width="180"
        :width="colWidths.projectName"
        v-if="getTitleType('projectName')"
        show-overflow-tooltip />
      <el-table-column
        align="left"
        label="标段号"
        prop="orgCode"
        min-width="120"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')"
        show-overflow-tooltip />
      <el-table-column align="left" label="年度" prop="year" min-width="100" :width="colWidths.year" show-overflow-tooltip />
      <el-table-column align="left" label="名称" prop="name" min-width="140" :width="colWidths.name" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name ? row.name : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="审核状态" prop="status" min-width="120" :width="colWidths.status" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.status ?? '-')" />
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createByName" min-width="100" :width="colWidths.createByName" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createBy?.name }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" sortable prop="createTime" min-width="160" :width="colWidths.createTime" show-overflow-tooltip />
      <el-table-column align="left" label="修改记录" column-key="record" min-width="100" :width="colWidths.record" show-overflow-tooltip>
        <template #default="scope">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(scope.row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="操作" fixed="right" min-width="150" :resizable="false">
        <template #default="{ row }">
          <el-button
            v-show="sectionInfo.isOwnSection"
            link
            type="primary"
            :disabled="row.status == 'IN_REVIEW' || row.status == 'PASSED'"
            @click="showEditorDrawer('edit', row)"
            v-permission="'system:objective:edit'"
            >编辑</el-button
          >
          <el-button link type="primary" @click="goDetailsFun('detail', row)" v-permission="'system:objective:detail'">详情</el-button>
          <el-button
            v-show="sectionInfo.isOwnSection"
            link
            el-button
            :disabled="row.status == 'IN_REVIEW'"
            type="danger"
            @click="objectiveDeleteFunc(row)"
            v-permission="'system:objective:delete'"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="target-management-pagination"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="() => getTableList()">
    </BasePagination>

    <!-- 建设表单 -->
    <!-- <objectiveLoadinng ref="objectiveLoadinngRef" @obtainList="getTableList"></objectiveLoadinng> -->
    <!-- 施工表单 -->
    <!-- <constructionLoading ref="constructionPageRef" @obtainList="getTableList"></constructionLoading> -->
    <TargetManagementForm ref="targetFormRef" @obtainList="getTableList" />
    <!-- 建设、施工详情页 -->
    <TargetManagementDetails ref="detailsRef" @obtainList="getTableList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="curConfigCode" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>

<script setup>
import TargetManagementForm from './TargetManagementForm.vue';
import TargetManagementDetails from './TargetManagementDetails.vue';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
// import constructionLoading from './component/constructionLoading.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { objectToTagsEnum } from '@/utils/utils';
import { targetList, targetDelete } from '@/data/ManagementSystem/targetManagement';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
// import objectiveLoadinng from './component/objectiveLoadinng.vue';
import { computed, ref, watch, onMounted, inject } from 'vue';
import DictTag from '@/components/base/DictTag.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList, sectionId } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const loading = ref(false);
const detailsRef = ref(null);
const TABLE_CONFIG_CODE = 'TARGET_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const recordDialogVisible = ref(false);
const recordDialogRef = ref(null);
// 修改记录 查看
const operateRecordsDialogOpen = (id, event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭修改记录弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};

const targetFormRef = ref(null);
const filterConfig = [
  {
    label: '年度',
    key: 'year',
    type: 'date',
    props: {
      type: 'year',
      valueFormat: 'YYYY',
      // disabledDate: (time) => {
      //   return time.getTime() < Date.now() - 8.64e7;
      // },
    },
  },
  {
    label: '审核状态',
    key: 'statusList',
    type: 'checkbox',
    options: [
      { label: '待提交', value: 'TO_BE_SUBMITTED' },
      { label: '审核中', value: 'IN_REVIEW' },
      { label: '已通过', value: 'PASSED' },
      { label: '未通过', value: 'FAIL' },
      { label: '已撤销', value: 'REVOKED' },
    ],
  },
  { label: '创建人', key: 'createByName', type: 'input', props: { placeholder: '请输入' } },
];
const total = ref(0);
// const reviewType = ref({
//   TO_BE_SUBMITTED: { type: 'waiting', label: '待提交' },
//   IN_REVIEW: { type: 'warning', label: '审核中' },
//   PASSED: { type: 'success', label: '已通过' },
//   FAIL: { type: 'danger', label: '未通过' },
//   REVOKED: { type: 'waiting', label: '已撤销' },
// });
// 搜索
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const exportParams = ref({
  projectId: projectId,
  orgId: orgId,
  orgIds: [],
  sortType: 'DESC',
});
const selectionListFunc = computed(() => {
  return selectedUsers.value.some((item) => item?.status === 'IN_REVIEW' || item?.status === 'PASSED');
});
const selectionListOnFunc = computed(() => {
  return selectedUsers.value.some((item) => item?.status !== 'IN_REVIEW');
});
const callback = () => {
  return selectedUsers.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};

const searchParamKeys = ['likeName', ...filterConfig.map((item) => item.key)];
const objectiveSearch = (params = {}) => {
  const retainedParams = Object.fromEntries(Object.entries(exportParams.value).filter(([key]) => !searchParamKeys.includes(key)));
  const validSearchParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '' && (!Array.isArray(value) || value.length > 0))
  );

  exportParams.value = { ...retainedParams, ...validSearchParams };
  getTableList();
};
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const sortChange = (obj) => {
  if (!obj.order) {
    return;
  }
  exportParams.value.sortType = SORT_MAP[obj.order];
  getTableList();
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
const objectiveTable = ref([{}]);
const objectiveLoadingFunc = (type, row) => {
  if (!targetFormRef.value) return;
  targetFormRef.value.objectiveDrawerVisible(type, row);
};
const getTableList = () => {
  loading.value = true;
  exportParams.value.orgIds = orgList.value.map((item) => item.id);
  targetList({ ...paginationParams.value, ...exportParams.value }).then(({ data }) => {
    objectiveTable.value = data.rows;
    total.value = data.total;
    loading.value = false;
  });
};
const objectiveDeleteFunc = (row) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    loading.value = true;
    await targetDelete(row.id).then(() => {
      ElMessage.success('删除成功');
      getTableList();
    });
  });
};
const goDetailsFun = (type, row) => {
  if (!detailsRef.value) return;
  detailsRef.value.objectiveDrawerVisible(type, row);
};
const showEditorDrawer = (type, row) => {
  if (!targetFormRef.value) return;
  targetFormRef.value.objectiveDrawerVisible(type, row);
};

// 批量下载
// const planningBatchExport = async () => {
//   if (selectedUsers.value.length === 0) {
//     ElMessage.warning('请至少选择一条数据');
//     return;
//   }
//   const ids = selectedUsers.value.map((item) => item.id);
//   await download('/target/export', { ids: ids });
// };
// 自定义导出
const customExportDialogRef = ref(null);
const curConfigCode = ref(null);
let codeMap = {
  CONSTRUCTION_COMPANY_SECTION: 'TARGETMANAGEMENTPAGE_SG',
  CONSTRUCTION_SECTION: 'TARGETMANAGEMENTPAGE_JS',
};
const customExport = () => {
  let { type } = orgList.value[0];
  curConfigCode.value = codeMap[type] || null;
  customExportDialogRef.value.showDialog(selectedUsers.value);
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getTableList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getTableList();
});
</script>

<style lang="scss" scoped>
.target-management-card {
  min-height: 0;
  padding: 16px 16px 0;
  background: #fff;
  border-radius: 12px 12px 0 0;
}

.target-management-search {
  flex: 0 0 auto;
}

.target-management-table {
  flex: 1;
  min-height: 0;

  :deep(.el-table__inner-wrapper::before) {
    display: none;
  }
}

.target-management-pagination {
  flex: 0 0 72px;

  :deep(.pagination-container) {
    padding: 20px 0;
  }
}

:deep(.target-management-search .search-hover-container) {
  height: 32px;
}

:deep(.target-management-search .batch-btn) {
  height: 32px;
  border-radius: 4px !important;
}
</style>
