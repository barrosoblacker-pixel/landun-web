<script setup>
import { useLoading } from '@/composables/useLoading';
import { queryReceptionDeskList, getMyBlueShieldCoinDetails } from '@/data/hazardReport/hazard_reportApi';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { computed, onMounted, ref } from 'vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';

const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const originData = ref([]);
const originBalanceInfoData = ref({});

const toNumber = (value) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
};

const formatNumber = (value) => {
  return toNumber(value).toLocaleString('zh-CN');
};

const getRecordAmount = (item) => {
  return item?.income ?? item?.amount ?? item?.actualAward ?? item?.resultCoin ?? 0;
};

const getReceptionDeskList = async () => {
  const { data } = await queryReceptionDeskList({
    type: selectedType.value,
    month: selectedMonth.value,
  });
  originData.value = data || [];
};

const getMyBlueShieldCoin = () => {
  wrapLoading(async () => {
    const { data } = await getMyBlueShieldCoinDetails({
      identityId: userIdentity.value.id,
    });
    originBalanceInfoData.value = data || {};
  });
};
const selectedMonth = ref('');
const selectedType = ref('all');
const TransactionTypeOptions = [
  { value: 'all', label: '全部' },
  // { value: 'PAYOUT', label: '提现' },
  { value: 'PAYIN', label: '充值' },
  // { value: 'REWARD', label: '奖励发放' },
  { value: 'ONLINE_QUICK', label: '在线刷题' },
  { value: 'ONLINE_SPECIAL', label: '专项练习' },
  { value: 'ONLINE_MOCK', label: '模拟考试' },
  { value: 'PERIODIC_ASSESSMENT', label: '定期考核' },
  { value: 'TRAINING_ASSESSMENT', label: '培训考核' },
  { value: 'HIDDEN_DANGER_REWARD', label: '隐患奖励' },
  { value: 'CASH_OUT', label: '兑现' },
];

// const getTransactionDesc = (type, amount) => {
//   const typeLabel = TransactionTypeOptions?.options.find((opt) => opt.value === type)?.label;
//   switch (type) {
//     case 'PAYOUT':
//       return `${typeLabel || '提现'}-${formatNumber(amount)}元`;
//     case 'PAYIN':
//       return `${typeLabel || '充值'}+${formatNumber(amount)}元`;
//     case 'REWARD':
//       return `${typeLabel || '奖励发放'}+${formatNumber(amount)}`;
//     default:
//       return `${typeLabel || '交易'}${amount ? ` ${formatNumber(amount)}` : ''}`;
//   }
// };

const accountNumber = computed(() => {
  return originBalanceInfoData.value?.num || '-';
});

const summaryStats = computed(() => {
  const accountInfo = originBalanceInfoData.value || {};

  const onlineStudy = toNumber(accountInfo.onlineStudy);
  const rewardHiddenDanger = toNumber(accountInfo.rewardHiddenDanger);
  const total = onlineStudy + rewardHiddenDanger || 0;
  return [
    { label: '累计获得', value: total },
    { label: '已提现/兑换', value: toNumber(accountInfo.deductionAmount) || 0 },
    { label: '剩余数量', value: toNumber(accountInfo.remainingRewards) || 0 },
  ];
});
const statusType = {
  // PAYOUT: { type: 'primary', label: '提现' },
  PAYIN: { type: 'primary', label: '充值' },
  TRANS: { type: 'primary', label: '划转' },
  REWARD: { type: 'primary', label: '奖励发放' },
  ONLINE_QUICK: { type: 'primary', label: '在线刷题' },
  ONLINE_SPECIAL: { type: 'primary', label: '专项练习' },
  ONLINE_MOCK: { type: 'primary', label: '模拟考试' },
  PERIODIC_ASSESSMENT: { type: 'primary', label: '定期考核' },
  TRAINING_ASSESSMENT: { type: 'primary', label: '培训考核' },
  HIDDEN_DANGER_REWARD: { type: 'primary', label: '隐患奖励' },
  CASH_OUT: { type: 'primary', label: '兑现' },
};
onMounted(() => {
  getReceptionDeskList();
  getMyBlueShieldCoin();
});
</script>

<template>
  <div class="blue-coin-page" v-loading="loading">
    <el-scrollbar>
      <div class="blue-coin-container">
        <section class="coin-summary-card">
          <div class="account-line">账户：{{ accountNumber }}</div>
          <div class="summary-grid">
            <div v-for="item in summaryStats" :key="item.label" class="summary-item">
              <div class="summary-value">{{ formatNumber(item.value) }}</div>
              <div class="summary-label">{{ item.label }}</div>
            </div>
          </div>
        </section>

        <section class="transaction-section">
          <div class="flex items-center justify-between mb-4">
            <div class="section-title">交易记录</div>
            <div class="flex items-center gap-x-4">
              <el-date-picker @change="getReceptionDeskList" v-model="selectedMonth" type="month" value-format="YYYY-MM" placeholder="请选择月份" />
              <el-select @change="getReceptionDeskList" v-model="selectedType" class="w-[120px]">
                <el-option v-for="item in TransactionTypeOptions" :key="item.value" :value="item.value" :label="item.label"></el-option>
              </el-select>
            </div>
          </div>
          <div height="400px" v-if="originData?.length" class="transaction-list">
            <article v-for="item in originData" :key="item.id" class="transaction-card">
              <!-- <button class="appeal-btn" type="button">申诉</button> -->
              <div class="inline-flex gap-2 items-center">
                <DictTag effect="light" round :options="objectToTagsEnum(statusType)" :value="item.type" />
                <div :class="item.type === 'CASH_OUT' ? 'amount-minus' : 'amount-plus'">
                  {{ item.type === 'CASH_OUT' ? '-' : '+' }}{{ getRecordAmount(item) }}
                </div>
              </div>
              <!-- <div class="transaction-desc">{{ getTransactionDesc(item.type, getRecordAmount(item)) }}</div> -->
              <div class="transaction-meta">
                <span>交易编号：{{ item?.num || '-' }}</span>
                <span>{{ item?.createTime || '-' }}</span>
              </div>
            </article>
          </div>
          <el-empty v-else description="暂无数据" />
        </section>
      </div>
    </el-scrollbar>
  </div>
</template>

<style scoped lang="scss">
.blue-coin-page {
  height: calc(100vh - 84px);
  overflow: hidden;
}

.blue-coin-container {
  width: min(880px, calc(100vw - 64px));
  height: calc(100vh - 84px);
  margin: 0 auto;
  padding: 12px 0 18px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.coin-summary-card {
  flex: 0 0 auto;
  min-height: 142px;
  padding: 20px 34px 18px;
  background: linear-gradient(129.371593432195deg, rgba(255, 251, 243, 1) 1%, rgba(255, 238, 204, 1) 71%);
  // background: rgba(255, 251, 241, 1);
  border-radius: 14px;
  box-sizing: border-box;
}

.account-line {
  color: #111827;
  font-size: 14px;
  line-height: 1.4;
}

.summary-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.summary-item {
  min-height: 64px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #dcdfe6;
}

.summary-item:last-child {
  border-right: 0;
}

.summary-value {
  color: #303846;
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}

.summary-label {
  margin-top: 10px;
  color: #111827;
  font-size: 14px;
}

.transaction-section {
  min-height: 0;
  margin-top: 18px;
  display: flex;
  flex: 1;
  flex-direction: column;
}

.section-title {
  flex: 0 0 auto;
  margin: 0 0 12px;
  color: #111827;
  font-size: 15px;
  font-weight: 700;
}

.transaction-list {
  min-height: 0;
  padding-right: 4px;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
}

.transaction-card {
  position: relative;
  flex: 0 0 auto;
  min-height: 96px;
  padding: 22px 24px 18px 24px;
  background: #ffffff;
  border-radius: 10px;
  box-sizing: border-box;

  .flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.amount-plus {
  color: #67c23a;
  font-weight: bold;
}

.amount-minus {
  color: #f56c6c;
  font-weight: bold;
}

.transaction-desc {
  color: #111827;
  font-size: 15px;
  line-height: 1.4;
}

.transaction-meta {
  margin-top: 14px;
  display: flex;
  justify-content: space-between;
  gap: 24px;
  color: #111827;
  font-size: 15px;
  line-height: 1.4;
}

.appeal-btn {
  position: absolute;
  top: 24px;
  right: 28px;
  padding: 0;
  color: #ff4d1f;
  font-size: 14px;
  line-height: 1;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.appeal-btn:hover {
  color: #d93612;
}

@media (max-width: 900px) {
  .blue-coin-container {
    width: calc(100vw - 32px);
  }

  .coin-summary-card {
    padding: 24px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .summary-item {
    border-right: 0;
    border-bottom: 1px solid #dcdfe6;
  }

  .summary-item:last-child {
    border-bottom: 0;
  }

  .transaction-card {
    padding-right: 30px;
  }

  .transaction-meta {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
