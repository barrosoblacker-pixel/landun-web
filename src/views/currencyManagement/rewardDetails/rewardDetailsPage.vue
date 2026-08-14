<template>
  <!-- 奖励明细 -->
  <div class="w-full h-full overflow-hidden p-20px flex flex-col">
    <SearchForm title="奖励明细" :formConfig="[]" :custom-key="'keywords'" placeholder="姓名" @search="handleSearch" @reset="handleReset">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:rewardDetails:export'">
            <el-button type="primary" plain @click="handleExport">台账导出</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:rewardDetails:redeem'">
            <el-button type="primary" :disabled="!sectionInfo?.isOwnSection" @click="handleRewardCash">奖励兑现</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>

    <!-- 表格区域 -->
    <el-table
      v-if="tableConfigReady"
      v-loading="loading"
      :data="tableData"
      style="width: 100%; flex: 1"
      class="no-border-table"
      border
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column label="序号" type="index" width="60" align="left" :resizable="false" />
      <el-table-column label="项目名称" prop="projectName" :width="colWidths.projectName" min-width="150" align="left" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.projectName || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="标段号" prop="orgCode" :width="colWidths.orgCode" min-width="120" align="left">
        <template #default="scope">
          {{ scope.row.orgCode || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="姓名" prop="name" :width="colWidths.name" min-width="100" align="left">
        <template #default="scope">
          {{ scope.row.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="个人账户" prop="num" :width="colWidths.num" min-width="150" align="left" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.num || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="报告问题总数" prop="reportCount" :width="colWidths.reportCount" min-width="120" align="left">
        <template #default="scope">
          {{ scope.row.reportCount || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="审核通过问题" prop="alreadyPassedCount" :width="colWidths.alreadyPassedCount" min-width="120" align="left">
        <template #default="scope">
          {{ scope.row.alreadyPassedCount || 0 }}
        </template>
      </el-table-column>
      <el-table-column
        label="报告问题获得奖励"
        prop="rewardHiddenDanger"
        :width="colWidths.rewardHiddenDanger"
        min-width="120"
        align="left"
        show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.rewardHiddenDanger || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="在线学习奖励" prop="onlineStudy" :width="colWidths.onlineStudy" min-width="150" align="left" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.onlineStudy || 0 }}
        </template>
      </el-table-column>
      <el-table-column
        label="已兑现奖励"
        prop="deductionAmount"
        :width="colWidths.deductionAmount"
        min-width="120"
        align="left"
        show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.deductionAmount || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="剩余奖励" column-key="remainingReward" :width="colWidths.remainingReward" min-width="100" align="left">
        <template #default="scope">
          <span class="text-[#F56C6C] font-bold">
            {{ (Number(scope.row.onlineStudy || 0) + Number(scope.row.rewardHiddenDanger || 0) - Number(scope.row.deductionAmount || 0)).toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" align="left" fixed="right" :resizable="false">
        <template #default="scope">
          <WithPermission :menu-code="'system:rewardDetails:details'">
            <el-button link type="primary" @click="handleDetail(scope.row)">详情</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="mt-20px flex justify-end">
      <BasePagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @change="getList" />
    </div>

    <!-- 奖励兑现 -->
    <RewardRedeem ref="rewardRedeemRef" @success="getList" />
    <!-- 详情 -->
    <RewardRedeemDetail ref="rewardRedeemDetailRef" />
  </div>
</template>

<script setup>
import { computed, inject, reactive, ref, onMounted, watch } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { ElMessage } from 'element-plus';
import RewardRedeem from './components/rewardRedeem.vue';
import RewardRedeemDetail from './components/rewardRedeemDetail.vue';

import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const TABLE_CONFIG_CODE = 'CURRENCYREWARDDETAILS_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

import { getRewardStatisticsList } from '@/data/hazardReport/rewardDetailsApi';

import { download } from '@/utils/utils';

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  keywords: '',
  isAsc: 'DESC',
  orgIds: [],
  // orgId: '',
  projectId: '',
});

const total = ref(0);
const tableData = ref([]);
const selectionList = ref([]);
const rewardRedeemRef = ref(null);
const rewardRedeemDetailRef = ref(null);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));

// 获取列表数据
const getList = () => {
  wrapLoading(async () => {
    try {
      queryParams.orgIds = orgList.value.map((item) => item.id);
      queryParams.projectId = userIdentity.value.projectId;
      // queryParams.orgId = userIdentity.value.orgId;
      const res = await getRewardStatisticsList(queryParams);
      tableData.value = res.rows || [];
      total.value = res.total || 0;
    } catch (error) {
      console.error('获取奖励明细失败:', error);
    }
  });
};

// 搜索
const handleSearch = (params = {}) => {
  queryParams.pageNum = 1;
  queryParams.keywords = params.keywords || '';
  getList();
};

// 重置
const handleReset = () => {
  queryParams.pageNum = 1;
  queryParams.keywords = '';
  getList();
};

// 多选
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

// 奖励兑现
const handleRewardCash = () => {
  if (!sectionInfo.value?.isOwnSection) return;
  if (selectionList.value.length === 0) {
    return ElMessage.warning('请至少选择一条数据进行兑现');
  }
  rewardRedeemRef.value.open(selectionList.value);
};

// 导出
const handleExport = () => {
  wrapLoading(async () => {
    try {
      const { pageNum, pageSize, isAsc, keywords, ...exportParams } = queryParams;
      if (selectionList.value.length > 0) {
        exportParams.identityIds = selectionList.value.map((item) => item.identityId);
      }
      exportParams.orgIds = orgList.value.map((item) => item.id);
      exportParams.projectId = userIdentity.value.projectId;
      exportParams.orgId = userIdentity.value.orgId;
      await download('/system/report/rewardStatistics/export', exportParams);
    } catch (error) {
      console.error('导出奖励明细失败:', error);
    }
  });
};

// 详情
const handleDetail = (row) => {
  rewardRedeemDetailRef.value.open(row);
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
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

<style scoped lang="scss">
.reward-details-search {
  background: white;
  padding: 15px 20px;
  border-radius: 8px;
}

:deep(.el-badge__content) {
  top: 10px;
  right: 10px;
}

.rounded-8px {
  border-radius: 8px;
}
</style>
