<template>
  <div class="w-full h-full flex flex-col overflow-hidden bg-[#f3f6fb]">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <SearchForm
        title="使用计划"
        @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
        :formConfig="filterConfig"
        :customKey="'name'"
        :batch-actions="['提交审核', '撤销审核', '台账导出']"
        batch-button-position="original"
        @search="handleSearch"
        placeholder="计划名称">
        <template #buttonGroup>
          <div class="flex">
            <el-button class="batch-btn" type="primary" plain @click="configurationFunc" v-permission="'system:ReviewUsagePlan'"
              >审核流程配置</el-button
            >
            <el-button
              type="primary"
              :disabled="selectedUsers.length === 0 || selectedUsers.some((user) => user.auditStatus == 'IN_REVIEW' || user.auditStatus == 'PASSED')"
              plain
              @click="auditLoadingFunc"
              v-permission="'system:ReviewUsagePlan'"
              >提交审核</el-button
            >
            <el-button
              type="primary"
              plain
              :disabled="
                selectedUsers.length === 0 ||
                selectedUsers.some(
                  (user) =>
                    user.auditStatus == 'TO_BE_SUBMITTED' ||
                    user.auditStatus == 'FAIL' ||
                    user.auditStatus == 'PASSED' ||
                    user.auditStatus == 'REVOKED'
                )
              "
              @click="cancelAuditFunc"
              v-permission="'system:ReviewUsagePlan'"
              >撤销审核</el-button
            >
            <!-- <el-button type="primary" plain @click="handleExport">导出</el-button> -->
            <el-button type="primary" @click="addAnEditPlanFunc('add')" v-permission="'system:AddUsagePlan'">新增计划</el-button>
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        @selection-change="handleSelectionChange"
        @sort-change="sortChange"
        @header-dragend="handleHeaderDragend"
        v-loading="loading"
        :data="planTable"
        border
        style="flex: 1"
        row-key="id"
        class="w-full no-border-table">
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
        <el-table-column
          align="left"
          label="项目名称"
          prop="projectName"
          :width="colWidths.projectName"
          show-overflow-tooltip
          v-if="getTitleType('projectName')" />
        <el-table-column align="left" label="标段号" prop="orgCode" :width="colWidths.orgCode" v-if="getTitleType('bidSectionName')" />
        <el-table-column align="left" label="计划名称" prop="name" :width="colWidths.name" show-overflow-tooltip />
        <el-table-column align="left" label="计划类型" prop="type" :width="colWidths.type">
          <template #default="{ row }">
            {{ typeText[row.type] ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="计划总价（元）" prop="totalPrice" :width="colWidths.totalPrice" min-width="120" />
        <el-table-column align="left" label="审核状态" prop="auditStatus" :width="colWidths.auditStatus" min-width="120">
          <template #default="{ row }">
            <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" />
          </template>
        </el-table-column>
        <el-table-column align="left" label="审核金额（元）" prop="auditPrice" :width="colWidths.auditPrice" min-width="120">
          <template #default="{ row }">
            <!-- <p class="!text-[#3F97F8]"> -->
            <el-popover placement="top-start" :width="200" trigger="hover">
              <template #default>
                <div v-html="row.auditPriceDetail"></div>
              </template>
              <template #reference>
                <p class="!text-[#3F97F8]">
                  {{ row.auditPrice ?? '-' }}
                </p>
              </template>
            </el-popover>
            <!-- </p> -->
          </template>
        </el-table-column>
        <el-table-column align="left" label="创建人" prop="createBy" :width="colWidths.createBy">
          <template #default="scope">
            {{ scope.row.createBy?.name }}
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          show-overflow-tooltip
          min-width="120"
          label="创建时间"
          prop="createTime"
          sortable="createTime"
          :width="colWidths.createTime" />
        <el-table-column
          align="left"
          min-width="120"
          label="提交审核时间"
          show-overflow-tooltip
          sortable="auditSubmitTime"
          prop="auditSubmitTime"
          :width="colWidths.auditSubmitTime">
          <template #default="{ row }">
            {{ row.auditSubmitTime ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="修改记录" column-key="record" :width="colWidths.record" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
          </template>
        </el-table-column>
        <el-table-column align="left" label="操作" width="200" fixed="right" :resizable="false">
          <template #default="scope">
            <!-- isAuditUser ==true 是审核人   :disabled="!scope.row.isAuditUser"-->
            <el-button link type="primary" :disabled="scope.row.isAuditUser == false" @click="detailReviewPlanFunc('audit', scope.row.id)"
              >审核
            </el-button>
            <el-button
              v-permission="'system:AddUsagePlan'"
              link
              type="primary"
              :disabled="scope.row.auditStatus == 'IN_REVIEW' || scope.row.auditStatus == 'PASSED'"
              @click="addAnEditPlanFunc('edit', scope.row.id)"
              >编辑
            </el-button>
            <el-button link type="primary" @click="detailPlanFunc('detail', scope.row.id)" v-permission="'system:DetailUsagePlan'">详情 </el-button>
            <el-button link type="danger" @click="deleteUsagePlanFunc(scope.row.id)" v-permission="'system:DeleteUsagePlan'">删除 </el-button>
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        v-show="total > 0"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total"
        @change="() => getUsagePlanListFunc()">
      </BasePagination>
      <!-- 新增，编辑 计划弹窗 -->
      <PlanAddDialog ref="planAddDialogRef" @obtainList="getUsagePlanListFunc" />
      <!-- 审核 计划弹窗 -->
      <PlanDetailsReviewDialog ref="planDetailsReviewDialogRef" @obtainList="getUsagePlanListFunc" />
      <!-- 详情 -->
      <PlanDetailsReviewDialogDetail ref="planDetailsReviewDialogDetailRef"></PlanDetailsReviewDialogDetail>
      <!-- 提交审核弹窗 -->
      <DefaultDialog destroy-on-close ref="submitAuditDialogRef" title="选择审批流程" v-model="dialogVisible" width="400px">
        <div v-loading="submitLoading">
          <el-select v-model="configId" clearable placeholder="请选择审批流程">
            <el-option v-for="item in approvalOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </div>
        <template #footer>
          <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
            <el-button @click="dialogVisible = false">取 消</el-button>
            <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
          </div>
        </template>
      </DefaultDialog>
      <!-- 修改记录弹窗 -->
      <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
    </div>
  </div>
</template>

<script setup>
import PlanDetailsReviewDialog from './component/PlanDetailsReviewDialog.vue';
import PlanDetailsReviewDialogDetail from './component/PlanDetailsReviewDialogDetail.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import PlanAddDialog from './component/PlanAddDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getUsagePlanList, submitAudit, cancelAudit, deleteUsagePlan } from '@/data/safetyFunds/usagePlan';
import { queryFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import { globalAuditStatusTagsOptions } from '@/enums/global';
import BasePagination from '@/components/base/BasePagination.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const { orgList } = storeToRefs(useSectionStore());
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
import { ref, onMounted, watch, computed } from 'vue';
import { useTableColStore } from '@/store/tableColStore';
const planAddDialogRef = ref(null);
const planDetailsReviewDialogRef = ref(null);
const TABLE_CONFIG_CODE = 'USAGE_PLAN_TABLE';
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
const filterConfig = ref([
  { label: '计划名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '计划类型',
    key: 'types',
    type: 'checkbox',
    options: [
      { label: '总体计划', value: 'TOTAL' },
      { label: '年度计划', value: 'YEAR' },
      { label: '月度计划', value: 'MONTH' },
    ],
  },
  {
    label: '审核状态',
    key: 'auditStatusList',
    type: 'checkbox',
    options: [
      { label: '待提交', value: 'TO_BE_SUBMITTED' },
      { label: '审核中', value: 'IN_REVIEW' },
      { label: '已通过', value: 'PASSED' },
      { label: '未通过', value: 'FAIL' },
      { label: '已撤销', value: 'REVOKED' },
    ],
  },
]);
const typeText = {
  TOTAL: '总体计划',
  YEAR: '年度计划',
  MONTH: '月度计划',
};
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const exportParams = ref({});
/** 导出 */
// const handleExport = async () => {
//   ElMessage.warning('功能开发中！');
//   return;
// };
const handleSearch = async (params) => {
  let { sortColumn, sortType } = exportParams.value;
  exportParams.value = {
    sortColumn,
    sortType,
    ...params,
  };
  await getUsagePlanListFunc();
};
const planTable = ref([]);
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
function sortChange(data) {
  if (!data.order) {
    exportParams.value.sortColumn = '';
    exportParams.value.sortType = '';
  } else {
    exportParams.value.sortColumn = data.prop;
    exportParams.value.sortType = SORT_MAP[data.order];
  }
  getUsagePlanListFunc();
}
const getUsagePlanListFunc = async () => {
  await wrapLoading(async () => {
    const res = await getUsagePlanList({
      ...paginationParams.value,
      ...exportParams.value,
      identityId: userIdentity.value.id,
      projectId: userIdentity.value.projectId,
      orgIds: orgList.value.map((item) => item.id),
    });
    if (res.code === 200) {
      planTable.value = res.data.rows;
      total.value = res.data.total;
    }
  });
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
// 提交审核弹窗
const dialogVisible = ref(false);
const approvalOptions = ref([]);
const approvalOptionsFunc = async () => {
  const res = await queryFundingConfig({
    projectId: userIdentity.value.projectId,
    orgIds: [userIdentity.value.orgId],
    type: 'PLAN', //使用计划
  });
  if (res.code === 200) {
    approvalOptions.value = res.data || [];
  }
};
const configId = ref(''); //审核配置的id
const submitLoading = ref(false);
const auditLoadingFunc = () => {
  configId.value = '';
  submitLoading.value = false;
  dialogVisible.value = true;
  approvalOptionsFunc();
};
// 提交审核
const submitForm = () => {
  if (!configId.value) {
    ElMessage.warning('请选择审批流程');
    return;
  }
  submitAudit({
    ids: selectedUsers.value.map((item) => item.id),
    configId: configId.value,
  }).then((res) => {
    dialogVisible.value = false;
    ElMessage.success(res.msg);
    getUsagePlanListFunc();
  });
};
// 撤销审核
const cancelAuditFunc = () => {
  ElMessageBox.confirm('确定撤销审核吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    let ids = selectedUsers.value.map((item) => item.id);
    cancelAudit(ids).then((res) => {
      ElMessage.success(res.msg);
      getUsagePlanListFunc();
      dialogVisible.value = false;
    });
  });
};
// 删除使用计划
const deleteUsagePlanFunc = (id) => {
  ElMessageBox.confirm('确定删除使用计划吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteUsagePlan({
      id: id,
    }).then((res) => {
      ElMessage.success(res.msg);
      getUsagePlanListFunc();
    });
  });
};
/**
 * 新增/编辑/审核/详情/
 */
const addAnEditPlanFunc = (typeDialog, id) => {
  planAddDialogRef.value.handleDrawerVisible(typeDialog, id);
};
/**
 *  审核
 */
const detailReviewPlanFunc = (typeDialog, id) => {
  planDetailsReviewDialogRef.value.handleDrawerVisible(typeDialog, id);
};
//详情
const planDetailsReviewDialogDetailRef = ref(null);
const detailPlanFunc = (typeDialog, id) => {
  planDetailsReviewDialogDetailRef.value.handleDrawerVisible(typeDialog, id);
};
// 审核流程配置
const configurationFunc = () => {
  window.open('/systemCenter/systemRuleConfig');
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getUsagePlanListFunc();
});
watch(
  () => orgList.value,
  () => {
    exportParams.value.orgIds = orgList.value.map((item) => item.id);
    getUsagePlanListFunc();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped></style>
