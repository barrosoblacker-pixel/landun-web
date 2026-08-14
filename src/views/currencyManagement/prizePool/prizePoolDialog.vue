<template>
  <div>
    <DefaultDialog
      class="prizePoolDialog"
      :model-value="dialogVisible"
      title="交易记录"
      @close="handleClose"
      width="40%"
      style="height: 60%"
      destroy-on-close
      :lock-scroll="false">
      <div
        class="current"
        v-loading="loading"
        element-loading-text="加载中....."
        :class="{ isScroll: loading === true, 'prizePoolDialog-body': isShowTimeLine, active: isShowTimeLine }">
        <el-scrollbar v-if="isShowTimeLine && activities && activities?.length > 0" class="progress" ref="timelineContainer" style="width: 60%">
          <el-timeline>
            <el-timeline-item
              v-for="(activity, index) in activities"
              :key="index"
              :icon="activity.icon"
              :type="activity.type"
              :color="activity.color"
              :size="activity.size"
              :hollow="activity.hollow">
              <el-button
                :class="{ active: activeBtnId === activity.id }"
                class="activityBtn"
                link
                type=""
                @click="handleTransactionRecords(activity.id, 1)">
                {{ activity.content }}</el-button
              >
            </el-timeline-item>
          </el-timeline>
        </el-scrollbar>
        <div v-else-if="isShowTimeLine" class="emptyBox" :style="{ width: isShowTimeLine ? '100%' : '' }">
          <el-empty :image-size="120" description="暂无交易记录" />
        </div>
        <div :class="{ rightForm: isShowTimeLine }" v-if="isShowTimeLine && activities && activities?.length > 0">
          <div class="p-2">
            <el-row class="pb-6">
              <el-col :span="24"> 交易时间：{{ accountDetail?.createTime ? accountDetail?.createTime : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 交易编号：{{ accountDetail?.num ? accountDetail?.num : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 交易类型：{{ getTransactionTypeName(transactionType) }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 交易状态：{{ transactionStatus ? transactionStatus : '-' }} </el-col>
            </el-row>
            <!-- 用枚举判断：划转数量 -->
            <el-row class="pb-6" v-if="transactionType !== TransactionType.REWARD">
              <el-col :span="24"> 划转数量：{{ transactionType === TransactionType.PAYIN ? accountDetail?.income : accountDetail?.amount }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24">
                {{ transactionType === TransactionType.REWARD ? '奖励蓝盾币' : '划转后蓝盾币' }}:
                {{ transactionType === TransactionType.REWARD ? accountDetail?.actualAward : accountDetail?.resultCoin || '-' }}
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 付款方：{{ accountDetail?.expendAccountName ? accountDetail?.expendAccountName : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 付款帐户：{{ accountDetail?.expendAccountNum ? accountDetail?.expendAccountNum : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 收款方：{{ accountDetail?.incomeAccountName ? accountDetail?.incomeAccountName : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24"> 收款帐户： {{ accountDetail?.incomeAccountNum ? accountDetail?.incomeAccountNum : '-' }} </el-col>
            </el-row>
          </div>
        </div>
        <div v-if="accountType === 0">
          <div class="p-2">
            <el-row class="pb-6">
              <el-col :span="12"> 交易时间：{{ accountDetail?.createTime || '-' }} </el-col>
              <el-col :span="12"> 交易编号：{{ accountDetail?.num ? accountDetail?.num : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12"> 交易类型：{{ getTransactionTypeName(transactionType) }} </el-col>
              <el-col :span="12"> 交易状态：{{ transactionStatus ? transactionStatus : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">
                {{ transactionType === TransactionType.REWARD ? '奖励蓝盾币' : '充值金额' }}：{{
                  transactionType === TransactionType.PAYIN
                    ? accountDetail?.income || '-'
                    : transactionType === TransactionType.REWARD
                      ? accountDetail?.actualAward || '-'
                      : accountDetail?.amount || '-'
                }}
              </el-col>
              <el-col :span="12" v-if="transactionType !== TransactionType.REWARD">
                充值后蓝盾币：{{ accountDetail?.resultCoin ? accountDetail?.resultCoin : '-' }}
              </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12"> 付款方式：{{ transactionWay ? transactionWay : '-' }} </el-col>
              <el-col :span="12"> 付款方：{{ accountDetail?.expendAccountName ? accountDetail?.expendAccountName : '-' }} </el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12"> 付款帐户： {{ accountDetail?.expendAccountNum ? accountDetail?.expendAccountNum : '-' }} </el-col>
              <el-col :span="12"> 收款方：{{ accountDetail?.incomeAccountName ? accountDetail?.incomeAccountName : '-' }} </el-col>
            </el-row>
          </div>
        </div>
      </div>
    </DefaultDialog>
  </div>
</template>

<script lang="ts" setup>
import { TransactionTypeOptions, TransactionType } from '@/views/FundManagement/component/enum';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import type { TimelineItemProps } from 'element-plus';
import { watch, ref } from 'vue';
import { TransactionRecordVO } from '@/data/hazardReport/hazard_reportType';
interface ActivityType extends Partial<TimelineItemProps> {
  content: string;
  id: string;
}
const emit = defineEmits(['closeDialog', 'handleTransactionRecords']);
const props = defineProps<{
  dialogVisible?: boolean;
  activities?: ActivityType[];
  loading?: boolean;
  isShowTimeLine?: boolean;
  accountDetail?: TransactionRecordVO;
  transactionType?: string; // 接收枚举值（如 'PAYIN'/'REWARD' 等）
  transactionStatus?: string;
  transactionWay?: string;
  accountType: number;
}>();
const handleClose = () => {
  activeBtnId.value = null;
  emit('closeDialog');
};
const activeBtnId = ref<string | number | null>(null);
const handleTransactionRecords = (activityId: string | number, type: number) => {
  activeBtnId.value = activityId;
  emit('handleTransactionRecords', activityId, type);
};

const getTransactionTypeName = (type?: string) => {
  if (!type) return '-';
  const option = TransactionTypeOptions?.options.find((item) => item.value === type);
  return option?.label || '-';
};

watch(
  [() => props.dialogVisible, () => props.activities],
  ([visible, list]) => {
    if (visible && list && list.length > 0) {
      activeBtnId.value = list[0].id;
      emit('handleTransactionRecords', list[0].id, 1);
    }
  },
  { immediate: true }
);

watch(
  () => props.accountDetail,
  (newVal) => {
    if (newVal) {
      newVal = props.accountDetail;
    }
  },
  { immediate: true }
);
</script>
<style scoped>
:deep(.prizePoolDialog) {
  display: flex;
  flex-direction: column;
  padding: 0 !important;
  overflow: hidden;
  min-width: 600px;
}
:deep(.el-dialog__body) {
  position: absolute;
  left: 0;
  top: 54px;
  bottom: 0;
  right: 0;
  padding: 0;
  z-index: 1;
  overflow: hidden;
  overflow-y: auto;
}

:deep(.el-dialog__header) {
  padding: 0 15px !important;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 56px;
  background: inherit;
  background-color: rgba(237, 242, 244, 1);
  border: none;
  border-radius: 5px;
  border-bottom-right-radius: 0px;
  border-bottom-left-radius: 0px;
}
:deep(.el-overlay .el-overlay-dialog .el-dialog .el-dialog__body) {
  padding: 0 20px !important;
}
.progress {
  padding-top: 10px;
  overflow-y: auto;
  min-width: 300px;
}

.activityBtn {
  display: inline-block;
  cursor: pointer;
  color: #333;
  padding: 0;
  line-height: 1.5;
}

.activityBtn:hover {
  color: #0088ff;
}

.activityBtn.active {
  color: #0088ff;
  font-weight: 500;
  border-bottom: 1px solid;
}
:deep(.rightForm) {
  min-width: 300px;
  overflow-y: auto;
  border-left: 1px solid rgb(202, 202, 202);
  /* padding-top: 20px; */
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
:deep(.el-timeline-item__timestamp) {
  font-size: 14px;
  color: black;
  margin-left: 1em;
}
</style>
<style lang="scss" scoped>
:deep(.current) {
  height: 100%;
  overflow: hidden;
  &.isScroll {
    overflow: hidden;
  }
}
:deep(.active) {
  display: flex;
}
:deep(.emptyBox) {
  display: flex;
  justify-content: center;
  align-content: center;
}
</style>
