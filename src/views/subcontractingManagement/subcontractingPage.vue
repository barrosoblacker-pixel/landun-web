<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      title="分包管理"
      :formConfig="filterConfig"
      :customKey="'likeName'"
      @reset="paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize }"
      @search="objectiveSearch"
      placeholder="协议名称/公司名称">
      <template #buttonGroup>
        <div class="flex items-center gap-2">
          <el-button type="primary" @click="subcontractingAddClick" v-permission="'subcontracting:add'">新增</el-button>
          <!-- <InitiateApprovalButton
            type="primary"
            :disabled="!selectedUsers.length || selectionListFunc"
            :modelName="ApprovalFlowModuleEnum.GOAL_MANAGEMENT"
            :callback="callback"
            @submit-success="getTableList">
          </InitiateApprovalButton>
          <RevokeApprovalButton
            type="primary"
            :disabled="!selectedUsers.length || selectionListOnFunc"
            :modelName="ApprovalFlowModuleEnum.GOAL_MANAGEMENT"
            :callback="callback"
            @submit-success="getTableList">
          </RevokeApprovalButton> -->
          <!-- 选择标段后才可导出 -->
          <!-- <el-button type="primary" plain class="!ml-0" v-permission="'subcontracting:download'">批量下载</el-button> -->
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      v-loading="loading"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      border
      :default-sort="{ prop: 'signDate', order: 'descending' }"
      :data="subcontractingTable"
      row-key="id"
      style="flex: 1"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        v-if="getTitleType('projectName')"
        min-width="180"
        :width="colWidths.projectName"
        show-overflow-tooltip />
      <el-table-column align="left" label="标段号" prop="orgCode" v-if="getTitleType('bidSectionName')" min-width="120" :width="colWidths.orgCode" />
      <el-table-column align="left" label="协议名称" prop="agreementName" min-width="140" :width="colWidths.agreementName" show-overflow-tooltip />
      <el-table-column align="left" label="公司名称（甲方）" prop="companyA" min-width="160" :width="colWidths.companyA" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.companyA ? row.companyA : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="公司名称（乙方）" prop="companyB" min-width="160" :width="colWidths.companyB" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.companyB ? row.companyB : '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" label="审核状态" prop="auditStatus">
        <template #default="{ row }">
          <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" />
        </template>
      </el-table-column> -->

      <el-table-column align="left" label="签订日期" sortable prop="signDate" min-width="160" :width="colWidths.signDate" />
      <el-table-column align="left" label="操作" prop="id" :resizable="false">
        <template #default="{ row }">
          <el-button
            @click="subcontractingDrawerRef.showDrawer('edit', row)"
            v-show="sectionInfo.isOwnSection"
            link
            type="primary"
            v-permission="'subcontracting:add'"
            >编辑</el-button
          >
          <el-button v-permission="'subcontracting:detail'" link type="primary" @click="subcontractingDrawerRef.showDrawer('detail', row)"
            >详情</el-button
          >
          <el-button v-permission="'subcontracting:delete'" v-show="sectionInfo.isOwnSection" link el-button type="danger" @click="handleDelete(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getTableList" />
    <!-- 新增/编辑弹窗 -->
    <subcontractingDrawer ref="subcontractingDrawerRef" @obtainList="getTableList" />
  </div>
</template>

<script setup>
import { agreementQueryPage, agreementDelete } from '@/data/subcontractingManagement/agreementContent.js';
import BasePagination from '@/components/base/BasePagination.vue';
import subcontractingDrawer from './component/subcontractingDrawer.vue';
import { ref, onMounted, inject, watch, computed } from 'vue';
// import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
// import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { useTableColStore } from '@/store/tableColStore';
// import DictTag from '@/components/base/DictTag.vue';
// import { objectToTagsEnum } from '@/utils/utils';
// import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const { projectId } = userIdentity.value;
const loading = ref(false);
const subcontractingDrawerRef = ref(null);
const TABLE_CONFIG_CODE = 'SUBCONTRACTING_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const filterConfig = [
  { label: '协议名称', key: 'likeAgreementName', type: 'input', props: { placeholder: '请输入' } },
  { label: '公司名称', key: 'likeCompany', type: 'input', props: { placeholder: '请输入' } },
  // {
  //   label: '审核状态',
  //   key: 'statusList',
  //   type: 'checkbox',
  //   options: [
  //     { label: '待提交', value: 'TO_BE_SUBMITTED' },
  //     { label: '审核中', value: 'IN_REVIEW' },
  //     { label: '已通过', value: 'PASSED' },
  //     { label: '未通过', value: 'FAIL' },
  //     { label: '已撤销', value: 'REVOKED' },
  //   ],
  // },
];
// 搜索
const totals = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const exportParams = ref({
  projectId: projectId,
  // orgId: orgId,
  orgIds: orgList.value.map((item) => item.id),
  isAsc: 'DESC',
});
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
// const selectionListFunc = computed(() => {
//   return selectedUsers.value.some((item) => item?.status === 'IN_REVIEW' || item?.status === 'PASSED');
// });
// const selectionListOnFunc = computed(() => {
//   return selectedUsers.value.some((item) => item?.status !== 'IN_REVIEW');
// });
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const sortChange = (obj) => {
  if (!obj.order) {
    return;
  }
  exportParams.value.isAsc = SORT_MAP[obj.order];
  getTableList();
};
// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该协议吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    agreementDelete({ id: row.id }).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg || '删除成功');
        getTableList();
      } else {
        ElMessage.error(res.msg || '删除失败');
      }
    });
  });
};
// 表格数据
const subcontractingTable = ref([]);
const objectiveSearch = (params) => {
  // if (params) {
  //   exportParams.value = { ...exportParams.value, ...params };
  // } else {
  //   const { likeName, ...rest } = exportParams.value;
  //   exportParams.value = rest;
  // }
  let { isAsc, orgId, orgIds, projectId } = exportParams.value;
  exportParams.value = { isAsc, ...params, orgId, orgIds, projectId };
  getTableList();
};

// 新增
const subcontractingAddClick = () => {
  subcontractingDrawerRef.value.showDrawer('add', null);
};
// 获取表格数据
const getTableList = () => {
  loading.value = true;
  agreementQueryPage({ ...exportParams.value, ...paginationParams.value }).then((res) => {
    subcontractingTable.value = res.data.rows || [];
    totals.value = res.data.total || 0;
    loading.value = false;
  });
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getTableList();
});
watch(
  () => orgList.value,
  () => {
    exportParams.value.orgIds = orgList.value.map((item) => item.id);
    sectionInfo.value = getCurOrgAndProjectId(2);
    getTableList();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped></style>
