<script setup>
// 交易记录
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { objectToTagsEnum, download } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import rewardsDetail from './component/rewardsDetail.vue';
// import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTransactionRecordList, getTransactionRecordInfo } from '@/data/FundManagement/fundManagement';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { TransactionTypeOptions, TransactionStatusOptions } from './component/enum';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { getTitleType } from '@/utils/titleTypeShow';
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'NEWTRANSACTIONRECORD_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const searchData = ref({
  sort: 'DESC',
});
// const detailsVisible = ref(false);
const onlineDetailsVisible = ref(false);
const totals = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableData = ref([]);
const formConfig = reactive([
  { label: '交易编号', key: 'num', type: 'input', props: { placeholder: '请输入' } },
  { label: '问题/考核/学习编号', key: 'questionNum', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '交易类型',
    key: 'typeList',
    type: 'select',
    props: {
      multiple: true,
      placeholder: '请选择',
    },
    options: TransactionTypeOptions?.options,
  },
  { label: '收入账户', key: 'incomeAccountNum', type: 'input', props: { placeholder: '请输入' } },
  { label: '发放状态', key: 'status', type: 'radio', props: { placeholder: '请选择' }, options: TransactionStatusOptions?.options },

  {
    label: '发放时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const StatusTypeOptions = {
  WAIT: { type: 'warning', label: '待发放', class: 'customClass' },
  SUCCESS: { type: 'success', label: '已发放', class: 'customClass' },
  // FAIL: { type: 'danger', label: '发放失败', class: 'customClass' },
};
const OnlineAwardStatusOptions = {
  WAIT: '待发放',
  SUCCESS: '已发放',
  // FAIL: '发放失败',
};
const selectionIds = ref([]);
const formData = reactive({});
const formatValue = (value) => {
  return value === 0 || value ? value : '-';
};
const rewardsDetailref = ref(null); // 奖励发放详情
const resetFormData = () => {
  Object.keys(formData).forEach((key) => {
    delete formData[key];
  });
};

function handleQuery(params) {
  const { createTime, ...restParams } = params || {};
  let startTime, endTime;
  if (createTime && createTime.length === 2) {
    [startTime, endTime] = createTime;
  }
  searchData.value = {
    startTime,
    endTime,
    ...restParams,
  };
  getList();
}

const handleDetails = async (row) => {
  resetFormData();
  if (row.type == 'HIDDEN_DANGER_REWARD') {
    // detailsVisible.value = true;
    rewardsDetailref.value?.open(row.awardGrantId);
  } else {
    // 属于在线学习内容详情
    onlineDetailsVisible.value = true;

    getInfo(row.id);
  }
};

const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};

/** 导出 */
const handleExport = async () => {
  const params = { orgIds: orgList.value?.map((item) => item.id), ids: selectionIds.value, ...searchData.value };
  await download('/system/transactionRecord/export', params);
};

// // 问题类型
// const transactionQuestionType = computed(() => QuestionTypeOptions?.options.find((type) => type.value === formData?.report?.type));

// //奖励发放状态
// const awardType = computed(() => {
//   return !formData?.report ? '-' : formData?.report.award === '0' ? '未发放' : '已发放';
// });

// //付款方式
// const transactionWay = computed(() => RechargeMethodOptions?.options.find((type) => type.value === formData.way)?.label);

// //举报类型
// const reportType = computed(() => {
//   return !formData?.report ? '-' : formData?.report.open === '0' ? '匿名' : '实名';
// });
// // 交易状态
// const transactionStatus = computed(() => TransactionStatusOptions?.options.find((status) => status.value === formData.status)?.label);
const transactionTypeLabel = computed(() => TransactionTypeOptions?.options.find((type) => type.value === formData.type)?.label || '-');
const onlineAwardStatus = computed(() => {
  return formData.awardStatusName || formData.rewardStatusName || formData.distributionStatusName || OnlineAwardStatusOptions[formData.status] || '-';
});

// const processedDescription = computed(() => {
//   if (formData.report?.description.includes('\n')) {
//     return true;
//   } else {
//     return false;
//   }
// });

const getList = () => {
  let obj = {
    orgIds: orgList.value?.map((item) => item.id),
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    ...searchData.value,
  };
  wrapLoading(async () => {
    const { rows, total } = await getTransactionRecordList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

// 交易记录详情
const getInfo = (id) => {
  recordWrapLoading(async () => {
    const info = { id };
    const {
      data: { data },
    } = await getTransactionRecordInfo(info);
    Object.assign(formData, data);
  });
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}
watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-[20px]">
    <SearchForm
      title="交易记录"
      class="searchBorderform"
      :form-config="formConfig"
      :customKey="'keywords'"
      @search="handleQuery"
      placeholder="交易编号/问题/考核/学习编号/收入账户"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:transactionRecord:export'">
            <el-button @click="handleExport" type="primary" plain>台账导出</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      @sort-change="sortChange"
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column
        align="left"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')" />
      <el-table-column align="left" property="num" :width="colWidths.num" label="交易编号" min-width="150" show-overflow-tooltip />
      <el-table-column
        align="left"
        property="questionNum"
        :width="colWidths.questionNum"
        label="问题/考核/学习编号"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.questionNum ? row.questionNum : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" property="type" :width="colWidths.type" label="交易类型" min-width="150">
        <template #default="{ row }">
          {{ TransactionTypeOptions?.options.find((type) => type.value === row.type)?.label }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        property="incomeAccountNum"
        :width="colWidths.incomeAccountNum"
        label="收入账户"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.incomeAccountNum ? row.incomeAccountNum : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" property="income" :width="colWidths.income" label="实发/充值/兑现" min-width="150" show-overflow-tooltip />
      <el-table-column
        align="left"
        property="expendAccountNum"
        :width="colWidths.expendAccountNum"
        label="支出账户"
        show-overflow-tooltip
        min-width="150">
        <template #default="{ row }">
          {{ row.expendAccountNum ? row.expendAccountNum : '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" property="incomeAccount" label="实发/到账/支出" min-width="150" show-overflow-tooltip /> -->
      <el-table-column align="left" property="status" :width="colWidths.status" label="奖励发放状态" show-overflow-tooltip min-width="120">
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column property="createBy" align="left" :width="colWidths.createBy" label="执行人员" show-overflow-tooltip min-width="120">
        <template #default="{ row }">
          {{ row.createBy ? row.createBy?.name : '-' }}
        </template>
      </el-table-column>
      <el-table-column
        property="createTime"
        align="left"
        :width="colWidths.createTime"
        label="奖励发放时间"
        min-width="150"
        show-overflow-tooltip
        sortable />
      <el-table-column property="address" align="left" label="操作" width="100" fixed="right" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:transactionRecord:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <rewardsDetail ref="rewardsDetailref"></rewardsDetail>

    <!-- 在线学习内容详情 -->
    <DefaultDialog
      :show-close="true"
      :title="'详情'"
      v-model="onlineDetailsVisible"
      width="40%"
      destroy-on-close
      class="min-h-2/4"
      :lock-scroll="false">
      <el-scrollbar v-loading="recordLoading" height="420px">
        <el-row>
          <el-col :span="24">交易信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>交易编号：{{ formatValue(formData.num) }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>问题/考核/学习编号：{{ formatValue(formData.questionNum) }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>交易类型：{{ transactionTypeLabel }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>收入账户：{{ formatValue(formData.incomeAccountNum) }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>应发蓝盾币：{{ formatValue(formData.shouldAward ?? formData.income) }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>支出账户：{{ formatValue(formData.expendAccountNum) }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>实发蓝盾币：{{ formatValue(formData.actualAward ?? formData.amount) }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>奖励发放状态：{{ onlineAwardStatus }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>发放人员：{{ formatValue(formData.createBy?.name || '系统自动发放') }}</el-text>
            </el-col>
            <!-- <el-col :span="12">
              <el-text truncated>奖励发放时间：{{ formatValue(formData.distributionPersonnelTime) }}</el-text>
            </el-col> -->
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24">奖励发放时间：{{ formatValue(formData.createTime) }}</el-col>
          </el-row>
        </div>
      </el-scrollbar>
    </DefaultDialog>

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
  </div>
</template>

<style scoped lang="scss">
.details-box {
  margin: 10px 0;
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
:deep(.acceptTypeTips) {
  position: absolute;
  top: -36px;
  left: 28px;
}
.searchBorderform {
  :deep(.searchBorder) {
    width: 300px !important;
  }
}
// ::v-deep .el-dialog.import-dialog {
//   height: auto;
//   max-height: 80vh;
//   overflow-y: auto;
// }
// //弹出层里内容的高度
// ::v-deep .el-dialog__body {
//   max-height: 70vh !important;
// }
</style>
