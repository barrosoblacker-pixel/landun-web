<script setup>
// 蓝盾币管理--资金池
import { useLoading } from '@/composables/useLoading';
const { loading: dataLoading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
import { Hide, View } from '@element-plus/icons-vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import SvgIcon from '@/components/base/SvgIcon.vue';
import PrizePoolEcharts from './prizePoolEcharts.vue';
import PrizePoolDialog from './prizePoolDialog.vue';
import { computed, onMounted, ref, watch } from 'vue';
import {
  TransactionTypeOptions,
  TransactionStatusOptions,
  RechargeMethodOptions,
  AccountType,
  RewardStatusConfig,
} from '@/views/FundManagement/component/enum';
import {
  getUserSingleInfo,
  getDetailedInfo,
  getFrontDeskData,
  getFrontDeskExecutionList,
  getReceptionDeskDetails,
  queryReceptionDeskList,
} from '@/data/hazardReport/hazard_reportApi';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
const { projectId, sectionId } = storeToRefs(sectionStore);

const tableData = ref([]);
const accountInfo = ref([]);
const loading = ref(true);
const isHide = ref(true);
const isShowTimeLine = ref(true);
const projectAccount = ref({}); // 项目账户

const accountType = ref(0);
const activeBtnId = ref(null);

const initFundsList = [
  {
    label: '项目累计充值金额',
    icons: 'totalAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
    type: 'PROJECT',
  },
  {
    label: '标段累计充值金额',
    icons: 'projectAmount',
    num: '0',
    color: 'rgb(12, 126, 230)',
    type: 'SECTION',
  },
  {
    label: '已使用金额',
    icons: 'amountUsed',
    num: '0',
    color: 'rgb(255, 96, 96)',
    type: 'USED',
  },
  {
    label: '剩余金额',
    icons: 'remainingAmount',
    num: '0',
    color: 'rgb(255, 96, 96)',
    type: 'REST',
  },
];
const fundsList = ref([...initFundsList]);
const activities = ref([]);
const accountDetail = ref({});
const currentIdentity = ref([]);
const fundPoolData = ref({});
const typeName = ref('');

const dialogVisible = ref(false);
const closeDialog = () => {
  activities.value = [];
  accountDetail.value = {};
  dialogVisible.value = false;
  activeBtnId.value = null;
  isShowTimeLine.value = true;
  loading.value = true;
};

// 获取当前个人、项目、标段账户信息
const queryUserInfo = () => {
  return new Promise((resolve, reject) => {
    recordWrapLoading(async () => {
      try {
        const params = {};
        if (projectId.value) params.projectId = projectId.value;
        if (sectionId.value) params.orgId = sectionId.value;
        const { data } = await getUserSingleInfo(params);
        if (Array.isArray(data)) {
          const accountTypeValues = Object.values(AccountType);
          const filteredData = data.filter(
            (info) => info && typeof info.type === 'string' && accountTypeValues.includes(info.type) && info.type !== AccountType.PERSON
          );
          if (filteredData?.length > 0) {
            const [info] = filteredData;
            projectAccount.value = info;
          }
          // 设置类型名称
          typeName.value = filteredData[0]?.type ? filteredData[0]?.type : '';
          // 查找个人信息
          const personInfo = data.find((info) => info && info.type === AccountType.PERSON);
          accountInfo.value = [...(personInfo ? [{ ...personInfo }] : []), ...filteredData.map((info) => ({ ...info }))];
        }
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });
};
// 项目/标段交易记录详情
const viewTransactionRecords = async (id, type) => {
  dialogVisible.value = true;
  accountType.value = type;
  const { data } = await getReceptionDeskDetails(id);
  if (Array.isArray(data)) {
    activities.value = data?.map((item) => {
      const transactionType = TransactionTypeOptions?.options.find((t) => t.value === item.type)?.label;
      return {
        content: `${item?.createTime} ${transactionType}${transactionType === '充值' ? item?.income : item?.amount}蓝盾币`,
        timestamp: item?.createTime,
        type: 'primary',
        hollow: true,
        id: item.id,
      };
    });
    if (data[0]) {
      await handleTransactionRecords(data[0]?.id, type);
    }
    loading.value = false;
  }
};

// 个人账户交易详情
const personalAccountDetails = async (id, type) => {
  const info = { id, type };
  dialogVisible.value = true;
  activeBtnId.value = id;
  accountType.value = type;
  isShowTimeLine.value = false;
  const { data } = await getDetailedInfo(info);
  accountDetail.value = data || {};
  loading.value = false;
};

// 交易记录详情
const handleTransactionRecords = async (id, type) => {
  loading.value = true;
  const info = { id, type };
  accountType.value = type;
  dialogVisible.value = true;
  const { data } = await getDetailedInfo(info);
  accountDetail.value = data;
  loading.value = false;
};

// 数据概览
const getDataOverview = () => {
  return new Promise((resolve, reject) => {
    wrapLoading(async () => {
      try {
        const queryParams = {};
        if (projectId.value) queryParams.projectId = projectId.value;
        if (sectionId.value) queryParams.orgId = sectionId.value;
        const { data } = await getFrontDeskData(queryParams);

        if (data) {
          let list = [...initFundsList];

          if (projectAccount.value?.type === 'PROJECT') {
            list.find((i) => i.type === 'PROJECT').num = data.project ?? '0';
          } else if (projectAccount.value?.type === 'SECTION') {
            list.find((i) => i.type === 'SECTION').num = data.section ?? '0';
          }

          list.find((i) => i.type === 'USED').num = data.used ?? '0';
          list.find((i) => i.type === 'REST').num = data.rest ?? '0';

          fundsList.value = list;
        } else {
          fundsList.value = initFundsList;
        }
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });
};

// 个人账户交易记录
const getReceptionDeskList = async () => {
  const { data } = await queryReceptionDeskList();
  if (Array.isArray(data)) {
    currentIdentity.value = data?.map((item) => {
      const transactionType = TransactionTypeOptions?.options.find((t) => t.value === item.type)?.label;
      return {
        content: `${item?.createTime} ${transactionType}${transactionType === '充值' ? item?.income : item?.amount}蓝盾币`,
        timestamp: item?.createTime,
        type: 'primary',
        hollow: true,
        id: item.id,
      };
    });
  }
};

// 执行任务列表
const getFrontDeskExecutionLists = async () => {
  if (sectionId) {
    const queryParams = {};
    if (sectionId.value) queryParams.sectionId = sectionId.value;
    const { data } = await getFrontDeskExecutionList(queryParams);
    tableData.value = data;
  }
};

const toggleView = (viewType) => {
  if (viewType === 'hide') {
    isHide.value = false;
  } else if (viewType === 'view') {
    isHide.value = true;
  }
};

const handleGetInitData = async () => {
  try {
    await queryUserInfo();
    await getDataOverview();
    getFrontDeskExecutionLists();
  } catch (error) {
    console.error('初始化数据加载出错:', error);
  }
};

const transactionType = computed(() => TransactionTypeOptions?.options.find((t) => t.value === accountDetail.value.type)?.value); //交易类型
const transactionStatus = computed(() => TransactionStatusOptions?.options.find((s) => s.value === accountDetail.value.status)?.label);
const transactionWay = computed(() => RechargeMethodOptions?.options.find((t) => t.value === accountDetail.value.way)?.label);

const displayFundsList = computed(() => {
  // 错误写法：if (!projectId.value || !sectionId.value) {
  // 正确写法：必须是 两个都没有 才返回默认
  if (!projectId.value && !sectionId.value) {
    return [...initFundsList];
  }

  if (projectAccount.value?.type === 'PROJECT') {
    return fundsList.value.filter((item) => item.type === 'PROJECT' || item.type === 'USED' || item.type === 'REST');
  }
  if (projectAccount.value?.type === 'SECTION') {
    return fundsList.value.filter((item) => item.type === 'SECTION' || item.type === 'USED' || item.type === 'REST');
  }

  return [...initFundsList];
});

// 蓝盾币显示隐藏
const maskedBalance = computed(() => {
  const balance = accountInfo.value.length > 0 ? (accountInfo.value[0].balance ?? 0) : 0;
  if (isHide.value) {
    return '******';
  } else {
    return balance;
  }
});

// 个人账户显示隐藏
const maskedAccountNum = computed(() => {
  const accountNum = accountInfo.value?.[0]?.num;
  if (isHide.value) {
    return accountNum !== undefined && accountNum !== null ? '*'.repeat(accountNum.toString().length) : '';
  } else {
    return typeof accountNum === 'number' || typeof accountNum === 'string' ? accountNum : '';
  }
});

const getProgressTextStyle = () => {
  switch (projectAccount.value?.type) {
    case 'SECTION':
      return { padding: '0 0 15px 8px' };
    case 'PROJECT':
      return { padding: '15px 0 15px 8px' };
    default:
      return { margin: '30px 0 15px 8px' };
  }
};

onMounted(async () => {
  getReceptionDeskList();
  handleGetInitData();
});

watch(
  [() => projectId.value, () => sectionId.value],
  ([newProjectId, newBidSectionId]) => {
    if (!newProjectId && !newBidSectionId) {
      fundsList.value = [...initFundsList];
      projectAccount.value = {};
      typeName.value = '';
    } else {
      handleGetInitData();
    }
  },
  { deep: true }
);
</script>

<template>
  <div class="flex-container">
    <!-- 左侧 -->
    <div class="container-left w-[20%]" v-loading="recordLoading">
      <div class="left-box1" style="position: relative; top: 15px; z-index: 3">
        <div class="left-box1-item" style="flex-grow: 1">
          <div class="left-box1-item-landun">蓝盾币</div>
          <el-icon :class="{ active1: !isHide, inactive: isHide }" @click="toggleView('hide')">
            <Hide />
          </el-icon>
          <el-icon :class="{ active2: isHide, inactive: !isHide }" @click="toggleView('view')">
            <View />
          </el-icon>
        </div>
        <div class="left-box1-item" style="flex-grow: 2">
          <span class="left-box1-item-amount">{{ maskedBalance }}</span>
          <div>
            <el-button link type="info" :disabled="true">提现</el-button>
            <span>|</span>
            <el-button link type="info" :disabled="true">充值</el-button>
          </div>
        </div>
        <div class="left-box1-item-label">个人账户：{{ maskedAccountNum ? maskedAccountNum : '-' }}</div>
      </div>
      <!-- 项目账户 -->
      <div class="left-box2" style="position: relative; z-index: 2" v-if="typeName === 'PROJECT'">
        <div class="left-box2-item" style="flex-grow: 2">
          <span class="left-box2-item-amount">{{ projectAccount?.balance ? projectAccount?.balance : 0 }}</span>
          <el-button link type="info" color="#626aef" :disabled="true">充值</el-button>
        </div>
        <div class="left-box2-item" style="flex-grow: 1">
          <span class="left-box2-item-label color-[#ffff]">项目账户：{{ projectAccount?.num }}</span>
          <el-button link class="white-text-button" @click="viewTransactionRecords(projectAccount.id, 1)">交易记录</el-button>
        </div>
      </div>
      <!-- 标段账户 -->
      <div class="left-box3" style="position: relative; top: -15px; z-index: 1" v-if="typeName === 'SECTION'">
        <div class="left-box3-item" style="flex-grow: 2">
          <span class="left-box3-item-amount">{{ projectAccount?.balance ? projectAccount?.balance : 0 }}</span>
          <el-button link type="info" color="#626aef" :disabled="true">充值</el-button>
        </div>
        <div class="left-box3-item" style="flex-grow: 1">
          <span class="left-box3-item-label color-[#ffff]">标段账户：{{ projectAccount?.num }}</span>
          <el-button link class="white-text-button" @click="viewTransactionRecords(projectAccount?.id ?? '', 1)">交易记录</el-button>
        </div>
      </div>
      <div class="left-progress">
        <div class="left-progress-text" :style="getProgressTextStyle()">个人账户交易记录</div>
        <div
          id="timelineContainer"
          ref="timelineContainer"
          class="hide-scrollbar"
          v-show="currentIdentity.length > 0"
          style="height: calc(100vh - 400px)">
          <el-scrollbar class="hide-scrollbar-content">
            <el-timeline>
              <el-timeline-item
                v-for="(activity, index) in currentIdentity"
                :key="index"
                :icon="activity.icon"
                :type="activity.type"
                :color="activity.color"
                :size="activity.size"
                :hollow="activity.hollow">
                <template #default>
                  <el-text
                    :class="{ active: activeBtnId === activity.id }"
                    class="cursor-pointer activityBtn"
                    @click="personalAccountDetails(activity?.id, 0)"
                    type="primary"
                    >{{ activity.content }}</el-text
                  >
                </template>
              </el-timeline-item>
            </el-timeline>
          </el-scrollbar>
        </div>
        <el-empty :image-size="120" v-if="currentIdentity.length <= 0" description="暂无交易记录" />
      </div>
    </div>
    <!-- 右侧 -->
    <div class="container-center" v-loading="dataLoading">
      <div class="header">
        <div class="header-text">数据概览</div>
        <div class="header-count">
          <div style="display: flex; gap: 20px">
            <div class="header-count-item" v-for="(o, index) in displayFundsList" :key="index">
              <div class="header-count-item-label flex">
                <SvgIcon :icon="o.icons" style="width: 20px; height: 20px" />
                <div class="pl-3">{{ o.label }}</div>
              </div>
              <div :style="{ color: o.color }" class="header-count-item-num">{{ o.num ? o.num : '0' }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="main">
        <PrizePoolEcharts :height="'360'" :width="'100%'" :fundPoolData="fundPoolData" />
      </div>
      <div class="footer">
        <div class="footer-text">执行任务</div>
        <div class="footer-inner" style="height: 240px">
          <el-table :data="tableData" ref="scrollTable" height="80%">
            <el-table-column type="index" align="center" width="50" label="序号" />
            <el-table-column align="center" property="reportNum" label="问题编号" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.reportNum ? row.reportNum : '-' }}
              </template>
            </el-table-column>
            <el-table-column align="center" property="transactionNumber" label="交易编号" min-width="120" show-overflow-tooltip />
            <el-table-column align="center" property="receivingAccountName" label="收款账户" show-overflow-tooltip />
            <el-table-column align="center" property="shouldAward" label="应发蓝盾币" show-overflow-tooltip />
            <el-table-column align="center" property="paymentAccountName" label="付款账户" min-width="120" show-overflow-tooltip />
            <el-table-column align="center" property="actualAward" label="实发蓝盾币" show-overflow-tooltip />
            <el-table-column align="center" property="execute" label="奖励发放状态">
              <template #default="{ row }">
                <DictTag effect="light" round :options="objectToTagsEnum(RewardStatusConfig)" :value="row.execute" />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <div>
      <PrizePoolDialog
        :isShowTimeLine="isShowTimeLine"
        :dialogVisible="dialogVisible"
        @closeDialog="closeDialog"
        :activities="activities"
        :transactionType="transactionType"
        :loading="loading"
        :transactionStatus="transactionStatus"
        @handleTransactionRecords="handleTransactionRecords"
        :accountDetail="accountDetail"
        :transactionWay="transactionWay"
        :accountType="accountType" />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.flex-container {
  width: 100%;
  height: 100%;
  display: flex;
  overflow: hidden;
  .container-left {
    overflow: hidden;
    position: relative;
    border-right: 1px solid var(--el-border-color);
    padding: 0 20px;
    .left-box1 {
      border-radius: 10px;
      height: 134px;
      background: linear-gradient(129.371593432195deg, rgba(255, 251, 243, 1) 1%, rgba(255, 238, 204, 1) 71%);
      padding: 10px 13px 15px 13px;
      display: flex;
      flex-direction: column;
      .left-box1-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        line-height: 20px;
        &-amount {
          font-weight: 700;
          font-size: 26px;
        }
        &-landun {
          font-weight: 400;
          font-size: 13px;
          height: 20px;
          line-height: 20px;
        }
        &-lable {
          font-weight: 400;
          font-size: 12px;
          color: #999999;
        }
      }
    }
    .left-box2 {
      width: 100%;
      padding: 40px 13px 15px 13px;
      height: 134px;
      border-radius: 10px;
      background: linear-gradient(to bottom, rgba(68, 62, 52, 0.93), rgba(68, 62, 52, 1));
      &-item {
        display: flex;
        justify-content: space-between;
        &-amount {
          height: 46px;
          font-weight: 700;
          font-size: 26px;
          color: rgba(253, 251, 251, 0.996078431372549);
        }
        &-lable {
          font-weight: 400;
          font-size: 12px;
          color: #eaeaea;
        }
      }
    }
    .left-box3 {
      width: 100%;
      padding: 40px 13px 0 13px;
      height: 134px;
      border-radius: 10px;
      background: linear-gradient(to bottom, rgba(59, 115, 234, 0.8), rgba(59, 115, 234, 1));
      &-item {
        display: flex;
        justify-content: space-between;
        &-amount {
          font-weight: 700;
          font-size: 26px;
          height: 46px;
          color: rgba(253, 251, 251, 0.996078431372549);
        }
        &-lable {
          font-weight: 400;
          font-size: 12px;
          color: #eaeaea;
        }
      }
    }
    .left-progress {
      &-text {
        font-weight: 400;
        // padding: -20px 0;
      }
      :deep(.el-timeline-item__wrapper) {
        display: flex;
        align-items: baseline;
        font-size: 14px;
        color: #535a71;
      }
      :deep(.el-timeline-item__tail) {
        border-color: var(--el-color-primary);
      }
      :deep(.el-timeline-item__content) {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :deep(.el-timeline-item__timestamp) {
        font-size: 14px;
        color: black;
        margin-left: 1em;
      }
    }
  }
  .container-center {
    flex-grow: 1;
    padding: 10px 20px;
    overflow: hidden;
    // padding-top: 15px;
    // padding-left: 20px;
    // padding-right: 20px;
    width: calc(100% - 21%);
    .header {
      &-text {
        font-size: 17px;
        margin-bottom: 15px;
      }
      &-count {
        &-item {
          height: 150px;
          display: flex;
          flex-direction: column;
          border-width: 1px;
          border-style: solid;
          border-color: rgb(202, 202, 202);
          border-radius: 7px;
          padding: 15px;
          flex: 1 1 calc(33.333% - 20px); // 计算每个item的宽度，减去间距
          min-width: 255px; // 可选：设定一个最小宽度以避免过窄
          box-sizing: border-box; // 确保padding和border包含在元素的width和height内

          &-lable {
            display: flex;
            align-items: center;
            img {
              width: 25px;
              height: 25px;
              padding-right: 10px;
            }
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
      border-width: 1px;
      border-style: solid;
      border-color: rgb(202, 202, 202);
      border-radius: 7px;
      height: 350px;
      margin-top: 15px;
    }
    .footer {
      position: relative;
      &-inner {
        height: 100%;
        // height: 190px;
        // overflow-y: auto;
      }
      &-text {
        font-size: 17px;
        margin: 15px 0;
      }
    }
  }
}
.active1 {
  display: none;
}
.active2 {
  display: none;
}
.inactive {
  cursor: pointer;
}
/* 隐藏滚动条，但允许滚动 */
// .hide-scrollbar {
//   padding-left: 10px;
// }

/* 白色文字按钮 */
.white-text-button {
  color: white !important;
  &:hover {
    color: rgba(255, 255, 255, 0.8) !important;
  }
}
.hide-scrollbar-content {
  :deep(.el-scrollbar__wrap.el-scrollbar__wrap--hidden-default) {
    .el-scrollbar__view {
      padding-left: 2px; /* 添加内边距以补偿隐藏滚动条后的空间 */
    }
  }
}
</style>
