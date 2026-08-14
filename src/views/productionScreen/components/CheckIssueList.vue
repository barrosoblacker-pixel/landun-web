<template>
  <!-- 检查问题列表 -->
  <div class="high-risk-list overflow-hidden" style="z-index: 3">
    <Vue3SeamlessScroll v-if="checkIssueList?.length > 0" :list="checkIssueList" class="seamless-warp" :step="0.15" :hover="true" direction="up">
      <ul>
        <div class="risk-item" v-for="(item, index) in checkIssueList" :key="index">
          <div class="risk-info">
            <div class="flex">
              <div class="risk-name">{{ item.name }}</div>
            </div>
            <div class="risk-unit">{{ item.date }}</div>
          </div>
          <div class="risk-level-label" :class="`risk-level-${item.tagType}`">
            {{ item.tagLabel }}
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
import { ref, defineProps, watch } from 'vue';
import { Vue3SeamlessScroll } from 'vue3-seamless-scroll';
import { checkProblemList } from '@/data/screen/screen';
import { questionTag } from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/enum.ts';
import dayjs from 'dayjs';

const props = defineProps({
  requestParams: {
    type: Object,
    default: () => ({}),
    required: false,
  },
  checkTimeRange: {
    type: Array,
    default: () => [],
    required: false,
  },
});

const checkIssueList = ref([]);

// 检查问题列表数据
const getCheckProblemList = async () => {
  const checkDateStartTime = dayjs(props.checkTimeRange[0]).startOf('date').format('YYYY-MM-DD HH:mm:ss');
  const checkDateEndTime = dayjs(props.checkTimeRange[1]).endOf('date').format('YYYY-MM-DD HH:mm:ss');
  const res = await checkProblemList({ ...props.requestParams, startTime: checkDateStartTime, endTime: checkDateEndTime });
  const { data } = res || [];
  if (Array.isArray(data)) {
    checkIssueList.value = data.map((item) => {
      const tagInfo = questionTag[item.num] || {};
      return {
        ...item,
        tagLabel: tagInfo.label || '已下发',
        tagType: tagInfo.type || 'default',
      };
    });
  } else {
    checkIssueList.value = [];
  }
};

watch(
  [() => props.checkTimeRange, () => props.requestParams],
  () => {
    getCheckProblemList();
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
  align-items: center;
  padding: 0.8rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  background: rgba(10, 30, 59, 0.5);
  font-size: 0.8rem;

  .risk-info {
    flex: 1;
  }

  .risk-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .risk-unit {
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.9rem;
    margin-top: 0.3rem;
    padding-left: 0.3rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.risk-level-label {
  // width: 4rem;
  height: 1.4rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 11px; // 统一圆角
  font-size: 0.8rem;
  font-weight: 500;
  border: 1px solid;
  background-color: transparent;
}

// 匹配枚举的type类型，对应不同样式
// 待下发（waiting）
.risk-level-waiting {
  color: #ffaa2a !important;
  border-color: #ffaa2a !important;
}
// 待完善/待整改（warning）
.risk-level-warning {
  color: #ffd64b !important;
  border-color: #ffd64b !important;
}
// 已超时（danger）
.risk-level-danger {
  color: #f56c6c !important;
  border-color: #f56c6c !important;
}
// 复查未通过（primary）
.risk-level-primary {
  color: #31b0ff !important;
  border-color: #31b0ff !important;
}
// 已整改（success）
.risk-level-success {
  color: #00e187 !important;
  border-color: #00e187 !important;
}

// 已下发
.risk-level-default {
  color: #ff9a55 !important;
  border-color: #ff9a55 !important;
}

.empty-text {
  text-align: center;
  position: absolute;
  color: #098cff;
}
</style>
