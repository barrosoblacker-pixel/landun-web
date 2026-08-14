<template>
  <div v-loading="loading" class="h-[290px] border border-solid border-[#d8d8d8] rounded-[12px] p-18px box-border flex flex-col bg-white">
    <div class="relative flex items-center justify-center h-[24px]">
      <div class="text-16px font-700">蓝盾币</div>
      <el-button link type="info" class="absolute right-0" @click="handleViewRecord">交易记录</el-button>
    </div>

    <div class="mt-12px flex items-center text-13px color-[#333]">
      <span>{{ accountLabel }}：{{ maskedAccountNum || '-' }}</span>
      <el-icon class="ml-5px cursor-pointer color-[#666]" @click="toggleBalance">
        <View v-if="isHide" />
        <Hide v-else />
      </el-icon>
    </div>

    <div class="mt-6px flex items-end justify-between">
      <div class="text-26px font-700 color-[#333] leading-[32px]">{{ maskedBalance }}</div>
      <el-button link type="primary" @click="handleRecharge">充值</el-button>
    </div>

    <div class="grid grid-cols-2 gap-10px mt-12px flex-1">
      <div
        v-for="item in accountOverviewList"
        :key="item.label"
        class="h-[70px] rounded-[6px] px-18px py-12px box-border flex flex-col justify-center"
        :class="item.className">
        <div class="text-18px leading-[22px]">{{ item.value }}</div>
        <div class="mt-5px text-13px leading-[18px]">{{ item.label }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { Hide, View } from '@element-plus/icons-vue';
import { AccountType } from '@/views/FundManagement/component/enum';

const emit = defineEmits(['viewRecord', 'recharge']);

const props = defineProps({
  accountData: {
    type: Object,
    default: () => ({}),
  },
  // overviewData: {
  //   type: Object,
  //   default: () => ({}),
  // },
  loading: {
    type: Boolean,
    default: false,
  },
});

const isHide = ref(false);
const projectAccount = computed(() => props.accountData || {});
const overviewData = computed(() => props.accountData.accountOverview || {});

const accountLabel = computed(() => {
  if (projectAccount.value?.type === AccountType.SECTION) return '标段账户';
  return '项目账户';
});

const maskedBalance = computed(() => {
  const balance = projectAccount.value?.balance ?? 0;
  return isHide.value ? '******' : balance;
});

const maskedAccountNum = computed(() => {
  const accountNum = projectAccount.value?.num;
  if (accountNum === undefined || accountNum === null) return '';
  return isHide.value ? '*'.repeat(accountNum.toString().length) : accountNum;
});

const accountOverviewList = computed(() => [
  {
    label: '累计充值',
    value: overviewData.value?.cumulativeRechargeAmount ?? '0',
    className: 'bg-[#d9ecff] color-[#007aff]',
  },
  {
    label: '累计支出',
    value: overviewData.value?.used ?? '0',
    className: 'bg-[#d9ecff] color-[#007aff]',
  },
  {
    label: '隐患内部报告支出',
    value: overviewData.value?.rewardHiddenDanger ?? '0',
    className: 'bg-[#ffe2ec] color-[#ff4d86]',
  },
  {
    label: '在线学习支出',
    value: overviewData.value?.onlineStudy ?? '0',
    className: 'bg-[#fff2dc] color-[#ff8a00]',
  },
]);

const toggleBalance = () => {
  isHide.value = !isHide.value;
};

const handleViewRecord = () => {
  emit('viewRecord', projectAccount.value);
};

const handleRecharge = () => {
  emit('recharge', projectAccount.value);
};
</script>
