<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-15px box-border">
    <div class="w-full flex gap-12px flex-shrink-0">
      <!-- 蓝盾币 -->
      <PrizePoolAccountCard class="w-[27%] min-w-[320px]" :account-data="accountData" :loading="loading" />
      <!-- 支出占比 -->
      <PrizePoolExpenseRatioChart class="w-[26%] min-w-[320px]" :data="expenseRatioData" />
      <!-- 奖励支出统计 -->
      <PrizePoolRewardBarChart
        class="flex-1 min-w-[480px]"
        :categories="rewardBarCategories"
        :hazard-report-data="rewardHiddenDangerData"
        :online-learning-data="onlineStudyData"
        @date-change="handleRewardBarDateChange" />
    </div>

    <div class="flex-1 min-h-0 mt-15px flex flex-col">
      <!-- 蓝盾币交易明细列表 -->
      <div class="flex items-center justify-between mb-10px">
        <div>蓝盾币奖励明细</div>
        <inputSearch class="search-input" v-model="searchParams.num" input-width="300px" hintText="交易编号" @search-change="getList"></inputSearch>
      </div>
      <el-table
        v-if="tableConfigReady"
        ref="tableRef"
        :data="tableData"
        class="flex-1 no-border-table"
        border
        height="100%"
        @mouseenter="pauseAutoScroll"
        @mouseleave="resumeAutoScroll"
        @header-dragend="handleHeaderDragend">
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
        <el-table-column align="left" property="type" :width="colWidths.type" label="交易类型" min-width="150">
          <template #default="{ row }">
            <div>{{ TransactionTypeOptions[row.type] }}</div>
          </template>
        </el-table-column>
        <el-table-column align="left" property="num" :width="colWidths.num" label="交易编号" min-width="150" show-overflow-tooltip />
        <el-table-column align="left" property="income" :width="colWidths.income" label="蓝盾币" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            <!-- 空值显示占位符；0 不加颜色；其余根据交易类型显示正负和颜色 -->
            <span v-if="row.income == null">-</span>
            <span v-else-if="Number(row.income) === 0">{{ row.income }}</span>
            <span v-else :class="row.type === 'PAYIN' ? 'income-positive' : 'income-negative'">
              {{ row.type === 'PAYIN' ? '+' : '-' }}{{ row.income }}
            </span>
          </template>
        </el-table-column>
        <el-table-column align="left" property="createTime" :width="colWidths.createTime" label="创建时间" min-width="180" show-overflow-tooltip />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import dayjs from 'dayjs';
import inputSearch from '@/components/biz/inputSearch.vue';
import { useLoading } from '@/composables/useLoading';
import { getOrgAccounts, getOrgAccountExpendTrend } from '@/data/hazardReport/hazard_reportApi';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import PrizePoolAccountCard from './components/PrizePoolAccountCard.vue';
import PrizePoolExpenseRatioChart from './components/PrizePoolExpenseRatioChart.vue';
import PrizePoolRewardBarChart from './components/PrizePoolRewardBarChart.vue';
import { getTransactionRecordList } from '@/data/FundManagement/fundManagement';
import { getTitleType } from '@/utils/titleTypeShow';

// 当前项目/标段上下文，用于筛选资金池与交易明细数据。
const sectionStore = useSectionStore();
const { orgList } = storeToRefs(useSectionStore());
const { projectId, sectionId } = storeToRefs(sectionStore);
const { loading, wrapLoading } = useLoading();
const TABLE_CONFIG_CODE = 'CURRENCYPRIZEPOOL_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

// 后端交易类型到页面展示文案的映射。
const TransactionTypeOptions = ref({
  PAYOUT: '提现',
  PAYIN: '充值',
  TRANS: '划转',
  REWARD: '奖励发放',
  ONLINE_QUICK: '在线刷题',
  ONLINE_SPECIAL: '专项练习',
  ONLINE_MOCK: '模拟考试',
  PERIODIC_ASSESSMENT: '定期考核',
  TRAINING_ASSESSMENT: '培训考核',
  HIDDEN_DANGER_REWARD: '隐患奖励',
  CASH_OUT: '兑现',
  null: '-',
});
const searchParams = ref({});
const accountData = ref({});

// 账户概览数据，供蓝盾币卡片和支出占比图使用。
const accountOverview = computed(() => accountData.value?.accountOverview || {});

// 支出占比图只展示隐患内部报告和在线学习两类占比。
const expenseRatioData = computed(() => {
  const expendPercent = accountOverview.value?.expendPercent || {};

  return [
    {
      name: '隐患内部报告',
      value: expendPercent.rewardHiddenDangerPercent ?? 0,
    },
    {
      name: '在线学习',
      value: expendPercent.onlineStudyPercent ?? 0,
    },
  ];
});

// 切换到无项目/标段状态时清空概览数据。
const resetAccountData = () => {
  accountData.value = {};
};

// 查询当前项目/标段下的资金池账户数据。
const queryOrgAccountData = () => {
  if (!projectId.value && !sectionId.value) {
    resetAccountData();
    return;
  }

  const params = {};
  if (projectId.value) params.projectId = projectId.value;
  if (sectionId.value) params.orgId = sectionId.value;

  wrapLoading(async () => {
    try {
      const { data } = await getOrgAccounts(params);
      accountData.value = data || {};
    } catch (error) {
      console.error('资金池账户数据加载出错:', error);
      resetAccountData();
    }
  });
};

// 奖励支出统计柱状图原始数据。
const rewardBarChartData = ref({});

// 默认查询最近 10 天的奖励支出趋势。
const getRecentDateRange = () => {
  const endDate = dayjs();
  const startDate = endDate.subtract(9, 'day');
  return [startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD')];
};
const rewardBarDateRange = ref(getRecentDateRange());

// 图表组件要求数组结构，异常数据统一兜底为空数组。
const getArrayData = (value) => (Array.isArray(value) ? value : []);

const rewardBarCategories = computed(() => getArrayData(rewardBarChartData.value?.recordTime));
const onlineStudyData = computed(() => getArrayData(rewardBarChartData.value?.onlineStudy));
const rewardHiddenDangerData = computed(() => getArrayData(rewardBarChartData.value?.rewardHiddenDanger));

// 根据日期区间查询奖励支出趋势，并同步到柱状图。
const getOrgAccountExpendTrendFunc = async (dateRange = rewardBarDateRange.value) => {
  const [startTime = '', endTime = ''] = Array.isArray(dateRange) ? dateRange : [];
  const params = {
    startTime, // 开始时间
    endTime, // 结束时间
  };
  if (projectId.value) params.projectId = projectId.value;
  if (sectionId.value) params.orgId = sectionId.value;
  try {
    const { data } = await getOrgAccountExpendTrend(params);
    rewardBarChartData.value = data || {};
  } catch (error) {
    console.error('奖励支出统计数据加载出错:', error);
    rewardBarChartData.value = {};
  }
};

// 图表内部日期变化时，重新拉取趋势数据。
const handleRewardBarDateChange = (value) => {
  rewardBarDateRange.value = Array.isArray(value) ? value : [];
  getOrgAccountExpendTrendFunc(rewardBarDateRange.value);
};

// 交易明细表格数据与自动滚动状态。
const tableData = ref([]);
const tableRef = ref();
const isTableHovered = ref(false);
let autoScrollTimer = null;
let autoScrollRunId = 0;
const AUTO_SCROLL_STEP = 1;
const AUTO_SCROLL_INTERVAL = 50;

// Element Plus 表格真实滚动容器，用于控制 body 区域滚动。
const getTableScrollWrapper = () => tableRef.value?.$el?.querySelector('.el-table__body-wrapper .el-scrollbar__wrap');

const stopAutoScroll = () => {
  if (autoScrollTimer) {
    clearInterval(autoScrollTimer);
    autoScrollTimer = null;
  }
};

// 优先使用 Element Plus 暴露的方法，兜底直接设置滚动容器。
const setTableScrollTop = (scrollTop) => {
  if (typeof tableRef.value?.setScrollTop === 'function') {
    tableRef.value.setScrollTop(scrollTop);
    return;
  }

  const wrapper = getTableScrollWrapper();
  if (wrapper) wrapper.scrollTop = scrollTop;
};

// 表格内容超出可视区域时自动向下滚动，滚到底部后回到顶部循环。
const startAutoScroll = async () => {
  stopAutoScroll();
  autoScrollRunId += 1;
  const currentRunId = autoScrollRunId;
  if (isTableHovered.value) return;

  await nextTick();
  if (currentRunId !== autoScrollRunId || isTableHovered.value) return;

  const wrapper = getTableScrollWrapper();
  if (!wrapper || wrapper.scrollHeight <= wrapper.clientHeight) return;

  autoScrollTimer = setInterval(() => {
    const currentWrapper = getTableScrollWrapper();
    if (!currentWrapper) {
      stopAutoScroll();
      return;
    }

    const maxScrollTop = currentWrapper.scrollHeight - currentWrapper.clientHeight;
    if (maxScrollTop <= 0) return;

    const nextScrollTop = currentWrapper.scrollTop + AUTO_SCROLL_STEP;
    setTableScrollTop(nextScrollTop >= maxScrollTop ? 0 : nextScrollTop);
  }, AUTO_SCROLL_INTERVAL);
};

// 鼠标悬停表格时暂停，方便用户查看或操作单行内容。
const pauseAutoScroll = () => {
  isTableHovered.value = true;
  stopAutoScroll();
};

const resumeAutoScroll = () => {
  isTableHovered.value = false;
  startAutoScroll();
};

// 查询蓝盾币交易明细列表。
const getList = () => {
  let obj = {
    orgIds: orgList.value?.map((item) => item.id),
    pageNumber: 1,
    pageSize: 20,
    num: searchParams.value.num,
  };
  wrapLoading(async () => {
    const { rows } = await getTransactionRecordList(obj);
    tableData.value = rows;
    startAutoScroll();
  });
};

// 首次进入页面时加载卡片、图表和列表数据。
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
  queryOrgAccountData();
  getOrgAccountExpendTrendFunc();
});

// 项目或标段变化后刷新当前页面所有数据。
watch([() => projectId.value, () => sectionId.value], () => {
  getList();
  queryOrgAccountData();
  getOrgAccountExpendTrendFunc();
});

// 离开页面时清理定时器，避免后台继续滚动。
onBeforeUnmount(() => {
  stopAutoScroll();
});
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}

.income-positive {
  color: #67c23a;
}

.income-negative {
  color: #f56c6c;
}
</style>
