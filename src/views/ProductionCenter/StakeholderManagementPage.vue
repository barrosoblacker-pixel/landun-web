<template>
  <div class="stakeholder-page">
    <div class="stakeholder-card">
      <SearchForm
        title="相关方"
        class="stakeholder-search"
        :formConfig="filterConfig"
        @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
        :custom-key="'fileName'"
        @search="handleSearch"
        placeholder="协议名称">
        <template #buttonGroup>
          <div class="flex items-center gap-2px">
            <el-button
              class="stakeholder-add-btn"
              v-show="sectionInfo.isOwnSection"
              type="primary"
              @click="stakeholderLoadingFunc('add', '')"
              v-permission="'system:stakeholder:add'">
              新增
            </el-button>
            <WithPermission :menu-code="'system:stakeholder:publish'">
              <InitiateApprovalButton
                v-show="sectionInfo.isOwnSection"
                type="primary"
                :disabled="!selectionList.length || selectionListFunc"
                :modelName="ApprovalFlowModuleEnum.STAKEHOLDER_MANAGEMENT"
                :callback="callback"
                @submit-success="getPersonnelList" />
            </WithPermission>
            <WithPermission :menu-code="'system:stakeholder:publish'">
              <RevokeApprovalButton
                v-show="sectionInfo.isOwnSection"
                type="primary"
                :disabled="!selectionList.length || selectionListOnFunc"
                :modelName="ApprovalFlowModuleEnum.STAKEHOLDER_MANAGEMENT"
                :callback="callback"
                @submit-success="getPersonnelList" />
            </WithPermission>

            <el-button type="primary" plain @click="planningBatchDownload()" v-permission="'system:stakeholder:download'">批量下载</el-button>
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        :default-sort="{ order: 'descending' }"
        :data="stakeholderTable"
        v-loading="loading"
        height="100%"
        @sort-change="sortChange"
        @selection-change="handleSelectionChange"
        @header-dragend="handleHeaderDragend"
        row-key="id"
        border
        class="stakeholder-table no-border-table">
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
        <el-table-column
          align="left"
          label="项目名称"
          prop="projectName"
          min-width="180"
          :width="colWidths.projectName"
          show-overflow-tooltip
          v-if="getTitleType('projectName')" />
        <el-table-column
          align="left"
          label="标段号"
          prop="sectionNo"
          min-width="120"
          :width="colWidths.sectionNo"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')" />
        <el-table-column align="left" label="协议名称" prop="fileName" min-width="160" :width="colWidths.fileName" show-overflow-tooltip>
          <template #default="{ row }">
            <el-button :type="'primary'" link @click="handlePreview(row.sysFiles?.[0]?.filePath)">
              {{ row.fileName || '-' }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="协议类型"
          column-key="agreementType"
          min-width="120"
          :width="colWidths.agreementType"
          show-overflow-tooltip>
          <template #default="{ row }">
            <span> {{ row.agreementType ? agreementTypeOptions.mapper[row.agreementType] : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="公司名称(甲)"
          column-key="firstParty"
          min-width="160"
          :width="colWidths.firstParty"
          show-overflow-tooltip>
          <template #default="{ row }">
            <span> {{ row.firstParty || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="公司名称(乙)"
          column-key="secondParty"
          min-width="160"
          :width="colWidths.secondParty"
          show-overflow-tooltip>
          <template #default="{ row }">
            <span> {{ row.secondParty || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="left" label="审核状态" prop="status" min-width="120" :width="colWidths.status" show-overflow-tooltip>
          <template #default="{ row }">
            <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.status ?? '-')" />
          </template>
        </el-table-column>
        <el-table-column align="left" label="签订日期" sortable prop="signDate" min-width="140" :width="colWidths.signDate" show-overflow-tooltip />
        <el-table-column align="left" label="操作" width="150" fixed="right" :resizable="false">
          <template #default="{ row }">
            <el-button
              v-show="sectionInfo.isOwnSection"
              link
              type="primary"
              v-permission="'system:stakeholder:edit'"
              @click="stakeholderLoadingFunc('edit', row)"
              :disabled="row.status == 'IN_REVIEW' || row.status == 'PASSED'"
              >编辑</el-button
            >
            <el-button link type="primary" v-permission="'system:stakeholder:detail'" @click="stakeholderLoadingFunc('detail', row)">详情</el-button>
            <el-button
              :disabled="row.status == 'IN_REVIEW'"
              link
              type="danger"
              v-permission="'system:stakeholder:delete'"
              @click="stakeholderDelete(row)"
              v-show="sectionInfo.isOwnSection"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        class="stakeholder-pagination"
        @change="() => getPersonnelList()"
        v-show="total > 0"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total">
      </BasePagination>
    </div>
    <stakeholderLoading ref="stakeholderLoadingRef" @refresh-data="getPersonnelList" />
  </div>
</template>

<script setup>
import WithPermission from '@/components/base/WithPermission.vue';
import { agreementTypeOptions } from '@/enums/stakeholder';
import { getTitleType } from '@/utils/titleTypeShow';
import { handlePreview } from '@/utils/file';
import { download, objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { relatedManageList, relatedManageDelete } from '@/data/ManagementSystem/StakeholderManagement';
import stakeholderLoading from './component/StakeholderManagementLoading.vue';
import { ref, onMounted, watch, inject, computed } from 'vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const filterConfig = ref([
  { label: '协议名称', key: 'fileName', type: 'input', props: { placeholder: '请输入' } },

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
  { label: '提交人', key: 'submitter', type: 'input', props: { placeholder: '请输入' } },
]);

const stakeholderLoadingRef = ref(null);
const TABLE_CONFIG_CODE = 'STAKEHOLDER_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const SORT_MAP = {
  ascending: 'ASC',
  descending: 'DESC',
};
const loading = ref(false);
const stakeholderTable = ref([]);
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const exportParams = ref({
  orgIds: orgList.value.map((item) => item.id),
  // orgId: orgId,
  // projectId: projectId,
});
const handleSearch = (params) => {
  let { orderByColumn } = exportParams.value;
  exportParams.value = { orderByColumn, ...params, orgId, projectId };
  getPersonnelList();
};
const selectionListFunc = computed(() => {
  return selectionList.value.some((item) => item?.status === 'IN_REVIEW' || item?.status === 'PASSED');
});
const selectionListOnFunc = computed(() => {
  return selectionList.value.some((item) => item?.status !== 'IN_REVIEW');
});
function sortChange(data) {
  if (!data.order) {
    return;
  }
  // exportParams.value.sortColumn = data.prop;
  exportParams.value.orderByColumn = SORT_MAP[data.order];
  getPersonnelList();
}

const callback = () => {
  return selectionList.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 批量下载
const planningBatchDownload = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectionList.value.map((item) => item.id);
  await download('system/relatedManage/download/zip', ids);
};
// 列表
const getPersonnelList = () => {
  loading.value = true;
  relatedManageList({ ...paginationParams.value, ...exportParams.value }).then((res) => {
    loading.value = false;
    stakeholderTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const stakeholderLoadingFunc = (type, row, index) => {
  stakeholderLoadingRef.value.showDialog(type, row, index);
};
const stakeholderDelete = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    loading.value = true;
    await relatedManageDelete(row.id).then(() => {
      ElMessage.success('删除成功');
      getPersonnelList();
    });
  });
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getPersonnelList();
});
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    exportParams.value.orgIds = orgList.value.map((item) => item.id);
    getPersonnelList();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.stakeholder-page {
  width: 100%;
  height: 100%;
  // padding: 16px 24px 28px;
  overflow: hidden;
  background: #f3f5fb;
}

.stakeholder-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 16px 16px 0;
  overflow: hidden;
  background: #fff;
  border-radius: 12px 12px 0 0;
}

.stakeholder-search {
  flex: 0 0 auto;
}

// .stakeholder-link {
//   max-width: 100%;
//   overflow: hidden;
//   text-overflow: ellipsis;
//   white-space: nowrap;
// }

.stakeholder-add-btn {
  min-width: 80px;
  height: 32px;
  border-radius: 4px;
}

.stakeholder-pagination {
  flex: 0 0 72px;

  :deep(.pagination-container) {
    padding: 20px 0;
  }
}

:deep(.stakeholder-search .search-hover-container) {
  height: 32px;
}

:deep(.stakeholder-search .batch-btn) {
  height: 32px;
  border-radius: 4px !important;
}
</style>
