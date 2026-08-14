<script setup>
// 资金管理--资金池
import { onMounted, ref } from 'vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import CategoryCharts from './component/CategoryCharts.vue'; //交易趋势图
import PieChart from './component/PieChart.vue'; // 举报奖励交易占比
import { getTransactionRecordList, getAllOverview } from '@/data/FundManagement/fundManagement';
const tableData = ref([]);
const StatusTypeOptions = {
  WAIT: { type: 'warning', label: '等待中', class: 'customClass' },
  SUCCESS: { type: 'success', label: '交易成功', class: 'customClass' },
  FAIL: { type: 'danger', label: '交易失败', class: 'customClass' },
};
const fundsList = ref([
  {
    label: '池内总金额',
    icons: 'totalAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '项目资金池',
    icons: 'projectAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '用户资金池',
    icons: 'userAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '累计充值金额',
    icons: 'rechargeAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '累计提现金额',
    icons: 'totalWithdrawalAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '累计收取手续费',
    icons: 'handlingFee',
    num: '0',
    color: 'rgb(12, 126, 230)',
  },
]);

// 数据概览
const getAllOverviewList = async () => {
  const fieldMap = {
    池内总金额: 'allCount',
    项目资金池: 'project',
    用户资金池: 'person',
    累计充值金额: 'putIn',
    累计提现金额: 'charge',
    累计收取手续费: 'used',
  };
  const {
    data: { data },
  } = await getAllOverview();
  fundsList.value = fundsList.value.map((item) => ({
    ...item,
    num: data[fieldMap[item?.label]] || '0',
  }));
};

// 交易记录
const transactionRecordList = async () => {
  const { rows } = await getTransactionRecordList({ pageNumber: 1, pageSize: 20 });
  tableData.value = rows;
};
onMounted(() => {
  getAllOverviewList();
  transactionRecordList();
});
</script>
<template>
  <div class="flex-container">
    <div class="container-center">
      <div class="header">
        <div class="header-text">数据概览</div>
        <div class="header-count">
          <div style="display: flex; gap: 20px">
            <div class="header-count-item" v-for="(o, index) in fundsList" :key="index">
              <div class="header-count-item-label">
                <SvgIcon :icon="o.icons" style="width: 20px; height: 20px" />
                <div class="pl-3">{{ o.label }}</div>
              </div>
              <div :style="{ color: o.color }" class="header-count-item-num">{{ o.num }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="main">
        <div class="charts">
          <CategoryCharts />
        </div>
        <div class="charts-pie">
          <PieChart />
        </div>
      </div>
      <div class="footer">
        <div class="footer-text">交易记录</div>
        <div class="footer-inner">
          <!-- <el-scrollbar> -->
          <el-table :data="tableData" height="250">
            <el-table-column type="index" align="center" width="50" label="序号" />
            <el-table-column align="center" property="num" label="交易编号" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.num ? row.num : '-' }}
              </template>
            </el-table-column>
            <el-table-column align="center" property="questionNum" label="关联问题编号" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.questionNum ? row.questionNum : '-' }}
              </template>
            </el-table-column>
            <el-table-column align="center" property="incomeAccountName" label="收款方" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.incomeAccountName ? row.incomeAccountName : '-' }}
              </template>
            </el-table-column>
            <el-table-column align="center" property="expendAccountName" label="付款方" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.expendAccountName ? row.expendAccountName : '-' }}
              </template>
            </el-table-column>
            <el-table-column align="center" property="actualAward" label="交易蓝盾币">
              <template #default="{ row }">
                {{ row.actualAward ? row.actualAward : '-' }}
              </template>
            </el-table-column>
            <el-table-column align="center" property="status" label="状态">
              <template #default="{ row }">
                <DictTag effect="light" round :options="objectToTagsEnum(StatusTypeOptions)" :value="String(row.status ?? '-')" />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.flex-container {
  min-height: calc(100vh - 84px);
  display: flex;
  .container-center {
    width: 100%;
    flex-grow: 1;
    .header {
      &-text {
        font-size: 16px;
        margin-bottom: 15px;
      }
      &-count {
        &-item {
          height: 120px;
          display: flex;
          flex-direction: column;
          border-width: 1px;
          border-style: solid;
          border-color: rgb(202, 202, 202);
          border-radius: 7px;
          padding: 15px;
          flex: auto;
          &-label {
            display: flex;
            align-items: center;
          }
          &-num {
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-style: normal;
            font-size: 33px;
          }
        }
      }
    }
    .main {
      height: 350px;
      margin-top: 15px;
      display: flex;
      justify-content: space-between;
      gap: 20px;
      .charts {
        flex-grow: 1;
        border-width: 1px;
        border-style: solid;
        border-color: rgb(202, 202, 202);
        border-radius: 7px;
      }
      .charts-pie {
        width: 511px;
        border-width: 1px;
        border-style: solid;
        border-color: rgb(202, 202, 202);
        border-radius: 7px;
      }
    }
    .footer {
      // margin-top: 15px;
      &-text {
        padding: 10px 0;
        font-size: 16px;
      }
    }
  }
}
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}
.wait,
.el-tag.el-tag--success.is-hit {
  border-color: #ff8726 !important;
}
</style>
