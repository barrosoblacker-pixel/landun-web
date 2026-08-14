<template>
  <!-- 较大风险列表 -->
  <div class="high-risk-list" style="overflow: hidden; z-index: 3">
    <Vue3SeamlessScroll v-if="highRiskList?.length > 0" :list="highRiskList" class="seamless-warp" :step="0.15" :hover="true" direction="up">
      <ul>
        <div class="risk-item" v-for="(item, index) in highRiskList" :key="index">
          <div class="risk-info">
            <div class="flex">
              <div class="risk-name">{{ item.name }}</div>
            </div>
            <div class="risk-unit">{{ item.date }}</div>
          </div>
          <div
            class="risk-level-label"
            :style="{
              borderColor: getLevelInfo(item.num).bgColor || '#ccc',
              color: getLevelInfo(item.num).bgColor || '#fff',
            }">
            {{ getLevelInfo(item.num).label || '-' }}
          </div>
        </div>
      </ul>
    </Vue3SeamlessScroll>
    <div class="h-full flex justify-center items-center" v-else style="position: relative">
      <div class="empty-text">
        <div style="position: absolute; top: 0.2rem; left: 1rem">暂无数据</div>
        <img src="@/assets/icons/screenIcons/empty.png" alt="" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, ref, watch } from 'vue';
import { Vue3SeamlessScroll } from 'vue3-seamless-scroll';
import { getLevelInfo } from '@/views/ProductionCenter/RiskManagementAndControl/riskSource/constants.js';
import { higherRiskList } from '@/data/screen/screen';
import dayjs from 'dayjs';
const highRiskList = ref([]);
const props = defineProps({
  requestParams: {
    type: Object,
    default: () => ({}),
    required: false,
  },
  currentMonth: {
    type: String,
    required: false,
  },
});

const getHigherRiskList = async () => {
  const checkDateStartTime = dayjs(props.currentMonth).format('YYYY-MM-DD HH:mm:ss');
  const res = await higherRiskList({ ...props.requestParams, startTime: checkDateStartTime });
  const { data } = res;
  highRiskList.value = data || [];
};

watch(
  [() => props.currentMonth, () => props.requestParams],
  () => {
    getHigherRiskList();
  },
  { immediate: true, deep: true }
);
</script>

<style scoped lang="scss">
.high-risk-list {
  width: 100%;
  height: 100%;
  margin-bottom: 0.5rem;
}

.risk-item {
  display: flex;
  color: rgba(255, 255, 255, 0.8);
  justify-content: space-between;
  gap: 3rem;
  align-items: center;
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  background: rgba(10, 30, 59, 0.5);
  font-size: 0.8rem;
  padding-left: 0.3rem;

  .risk-info {
    width: 60%;
    flex: 1;
  }

  .risk-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .risk-unit {
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.9rem;
    margin-top: 0.3rem;
    margin-left: 0.3rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.risk-level-label {
  height: 1.4rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem;
  border-radius: 11px;
  font-size: 0.8rem;
  font-weight: 500;
  border: 1px solid;
  background-color: transparent;
  flex-shrink: 0;
}

.empty-text {
  text-align: center;
  position: absolute;
  color: #098cff;
}
</style>
