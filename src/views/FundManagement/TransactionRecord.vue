<script setup>
// 资金管理--交易记录
import { ref, reactive, onMounted, computed } from 'vue';
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTransactionRecordList, getTransactionRecordInfo } from '@/data/FundManagement/fundManagement';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { TransactionTypeOptions, TransactionStatusOptions, RechargeMethodOptions, QuestionTypeOptions } from './component/enum';
const searchData = ref({
  sort: 'DESC',
});
const detailsVisible = ref(false);
const totals = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableData = ref([]);
const formConfig = reactive([
  { label: '交易编号', key: 'num', type: 'input', props: { placeholder: '请输入' } },
  { label: '关联问题编号', key: 'questionNum', type: 'input', props: { placeholder: '请输入' } },
  { label: '收款方', key: 'incomeAccountName', type: 'input', props: { placeholder: '请输入' } },
  { label: '付款方', key: 'expendAccountName', type: 'input', props: { placeholder: '请输入' } },
  { label: '交易类型', key: 'typeList', type: 'checkbox', options: TransactionTypeOptions?.options },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const StatusTypeOptions = {
  WAIT: { type: 'warning', label: '等待中', class: 'customClass' },
  SUCCESS: { type: 'success', label: '交易成功', class: 'customClass' },
  FAIL: { type: 'danger', label: '交易失败', class: 'customClass' },
};
const selectionIds = ref([]);
const formData = reactive({});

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
  detailsVisible.value = true;
  getInfo(row);
};

const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};

/** 导出 */
const handleExport = async () => {
  ElMessage.warning('功能开发中！');
  return;
};

// 问题类型
const transactionQuestionType = computed(() => QuestionTypeOptions?.options.find((type) => type.value === formData?.report?.type));

//奖励发放状态
const awardType = computed(() => {
  return !formData?.report ? '-' : formData?.report.award === '0' ? '未发放' : '已发放';
});

//付款方式
const transactionWay = computed(() => RechargeMethodOptions?.options.find((type) => type.value === formData.way)?.label);

//举报类型
const reportType = computed(() => {
  return !formData?.report ? '-' : formData?.report.open === '0' ? '匿名' : '实名';
});
// 交易状态
const transactionStatus = computed(() => TransactionStatusOptions?.options.find((status) => status.value === formData.status)?.label);

// const processedDescription = computed(() => {
//   if (formData.report?.description.includes('\n')) {
//     return true;
//   } else {
//     return false;
//   }
// });

const getList = () => {
  let obj = {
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

onMounted(() => {
  getList();
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      :form-config="formConfig"
      :customKey="'keywords'"
      @search="handleQuery"
      placeholder="交易编号/关联问题编号"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: 10 })">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:transactionRecord:export'">
            <el-button @click="handleExport" type="primary" plain>台账导出</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      class="flex-1"
      @sort-change="sortChange"
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column align="center" property="num" label="交易编号" min-width="150" show-overflow-tooltip />
      <el-table-column align="center" property="questionNum" label="关联问题编号" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.questionNum ? row.questionNum : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="type" label="交易类型" min-width="150">
        <template #default="{ row }">
          {{ TransactionTypeOptions?.options.find((type) => type.value === row.type)?.label }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="incomeAccountName" label="收款方" min-width="150" show-overflow-tooltip />
      <el-table-column align="center" property="expendAccountName" label="付款方" show-overflow-tooltip min-width="150">
        <template #default="{ row }">
          {{ row.expendAccountName ? row.expendAccountName : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="status" label="状态" show-overflow-tooltip min-width="120">
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column property="createBy" align="center" label="执行人员" show-overflow-tooltip min-width="120">
        <template #default="{ row }">
          {{ row.createBy ? row.createBy?.name : '-' }}
        </template>
      </el-table-column>
      <el-table-column property="createTime" align="center" label="创建时间" min-width="150" show-overflow-tooltip sortable />
      <el-table-column property="address" align="center" label="操作" width="100">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:transactionRecord:details'">
            <el-button link type="primary" @click="handleDetails(row['id'])">详情</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 详情 -->
    <DefaultDialog :show-close="true" :title="'详情'" v-model="detailsVisible" width="40%" destroy-on-close class="min-h-2/4" :lock-scroll="false">
      <el-scrollbar v-loading="recordLoading" height="500px">
        <el-row>
          <el-col :span="24"> 交易信息 </el-col>
        </el-row>
        <!-- 奖励发放 -->
        <div class="details-box" v-if="formData?.type === 'REWARD'">
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 项目名称：{{ formData?.projectName ? formData?.projectName : '-' }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 标段名称：{{ formData?.sectionName ? formData?.sectionName : '-' }} </el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 交易编号：{{ formData.num ? formData?.num : '-' }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>关联问题编号：{{ formData.questionNum ? formData.questionNum : '-' }} </el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 交易类型： {{ TransactionTypeOptions?.options.find((type) => type.value === formData.type)?.label }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>收款方：{{ formData.incomeAccountName ? formData.incomeAccountName : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>收款账户：{{ formData.incomeAccountNum ? formData.incomeAccountNum : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>应发蓝盾币：{{ formData.shouldAward ? formData.shouldAward : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 付款方：{{ formData.expendAccountName ? formData.expendAccountName : '-' }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>付款账户：{{ formData.expendAccountNum ? formData.expendAccountNum : '-' }} </el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>实发蓝盾币：{{ formData.actualAward ? formData.actualAward : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 奖励发放状态：{{ awardType ? awardType : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 发放人员：{{ formData.createBy ? formData.createBy?.name : '-' }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>奖励发放时间：{{ formData.distributionPersonnelTime ? formData.distributionPersonnelTime : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24"> 任务创建时间：{{ formData.createTime }} </el-col>
          </el-row>
        </div>
        <!-- 充值 -->
        <div class="details-box" v-else-if="formData?.type === 'PAYIN'">
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 交易编号：{{ formData.num ? formData?.num : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 交易类型：{{ TransactionTypeOptions?.options.find((type) => type.value === formData.type)?.label }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>充值金额：{{ formData?.income ? formData?.income : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>付款方：{{ formData.incomeAccountName ? formData.incomeAccountName : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>付款方式：{{ transactionWay ? transactionWay : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>付款账户：{{ formData.expendAccountNum ? formData.expendAccountNum : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 收款方：{{ formData.incomeAccountName ? formData.incomeAccountName : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 收款账户：{{ formData.incomeAccountNum ? formData.incomeAccountNum : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>充值蓝盾币：{{ formData.income ? formData.income : '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated>交易状态：{{ transactionStatus ? transactionStatus : '-' }} </el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24"> 任务创建时间：{{ formData.createTime }} </el-col>
          </el-row>
        </div>
        <!-- 提现 -->
        <div class="details-box" v-else-if="formData?.type === 'PAYOUT'">
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated> 交易编号：{{ formData.num ? formData?.num : '-' }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 交易类型：{{ formData?.label ? formData?.label : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 提现金额：{{ formData?.amount ? formData?.amount : '-' }} </el-col>
            <el-col :span="12"> 付款方：{{ formData.incomeAccountName ? formData.incomeAccountName : '-' }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 付款方式：{{ transactionWay ? transactionWay : '-' }} </el-col>
            <el-col :span="12">
              <el-text truncated>付款账户：{{ formData.expendAccountNum ? formData.expendAccountNum : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              <el-text truncated>收款方：{{ formData.incomeAccountName ? formData.incomeAccountName : '-' }}</el-text>
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 扣除蓝盾币：{{ formData.amount ? formData.amount : '-' }} </el-col>
            <el-col :span="12"> 交易状态：{{ transactionStatus ? transactionStatus : '-' }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24"> 任务创建时间：{{ formData.createTime }} </el-col>
          </el-row>
        </div>
        <!-- 奖励发放 -->
        <template v-if="formData?.type === 'REWARD'">
          <el-row>
            <el-col :span="24"> 问题信息 </el-col>
          </el-row>
          <div class="details-box">
            <el-row class="pb-6">
              <el-col :span="24">
                <el-text truncated> 问题编号：{{ formData.report?.num ? formData.report.num : '-' }} </el-text>
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">
                <el-text truncated>举报类型：{{ reportType ? reportType : '-' }}</el-text>
              </el-col>
              <el-col :span="12">
                <el-text truncated> 姓名：{{ formData.report?.name ? formData.report.name : '-' }}</el-text>
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">
                <el-text truncated> 联系方式：{{ formData.report?.phoneNumber ? formData.report.phoneNumber : '-' }} </el-text>
              </el-col>
              <el-col :span="12">
                <el-text truncated> 问题类型：{{ transactionQuestionType?.label ? transactionQuestionType?.label : '-' }}</el-text>
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">
                <el-text truncated>隐患类别：{{ formData.report?.pdCategoryName ? formData.report.pdCategoryName : '-' }}</el-text>
              </el-col>
              <el-col :span="12">
                <el-text truncated>隐患类型：{{ formData.report?.pdTypeName ? formData.report?.pdTypeName : '-' }}</el-text>
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24">
                <el-text truncated>问题类别：{{ formData.report?.typeCopy ? formData.report?.typeCopy : '-' }}</el-text>
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24">
                <el-text truncated>隐患所在网格区域：{{ formData.report?.pileRegion ? formData.report?.pileRegion : '-' }}</el-text>
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24" class="auto-wrap-text">
                问题描述：
                {{ formData.report?.description ? formData.report?.description : '-' }}
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24" class="auto-wrap-text"> 依据：{{ formData.report?.basis ? formData.report?.basis : '-' }}</el-col>
            </el-row>
            <div>
              照片:
              <FileUpload
                :limit="1"
                :disabled="true"
                :showTips="true"
                :project-id="''"
                :org-id="''"
                :upload-type="'picture'"
                v-model="formData.fileData" />
            </div>
          </div>
        </template>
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
