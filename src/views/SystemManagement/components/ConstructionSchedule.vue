<script setup>
// 施工计划
import { ref, watch, onMounted, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { useSectionStore } from '@/store/sectionStore';
const { sectionList } = storeToRefs(useSectionStore());
import dayjs from 'dayjs';

import { queryGridWorkPlan } from '@/data/constructionPlan/constructionPlanPage';

const checkTimeRange = ref([]);
const sectionId = ref('');
const initParameters = ref({});

const sectionOpt = ref([]);
const constructionData = ref([]);

// 处理日期变化
const handleDateChange = (time) => {
  if (!time || time.length < 2) return;
  initParameters.value.startDate = time[0];
  initParameters.value.endDate = time[1];
  getGridWorkPlanList();
};

const initDateRange = () => {
  const now = dayjs();
  const after5Days = now.add(2, 'day');
  const startMonth = now.format('YYYY-MM-DD');
  const endMonth = after5Days.format('YYYY-MM-DD');
  checkTimeRange.value = [startMonth, endMonth];
  initParameters.value.startDate = startMonth;
  initParameters.value.endDate = endMonth;
};

const getGridWorkPlanList = () => {
  if (!initParameters.value.startDate || !initParameters.value.endDate) return;
  wrapLoading(async () => {
    const { data } = await queryGridWorkPlan({ ...initParameters.value });
    constructionData.value = data ?? [];
  });
};

watch(
  () => sectionId.value,
  (value) => {
    if (value) {
      initParameters.value.orgIds = [value];
      getGridWorkPlanList();
    } else {
      initParameters.value.orgIds = sectionOpt.value.map((item) => item?.id).filter(Boolean);
      getGridWorkPlanList();
    }
  },
  { deep: true, immediate: false }
);

watch(
  () => sectionList.value,
  (sectionList) => {
    if (sectionList && sectionList.length > 0) {
      sectionOpt.value = sectionList.filter((item) => item.type === 'CONSTRUCTION_COMPANY_SECTION');
      initParameters.value.orgIds = sectionList.map((item) => item?.id).filter(Boolean);
    }
    getGridWorkPlanList();
  },
  { deep: true, immediate: true }
);

const getTypeName = (item) => {
  if (item.content) {
    return `【${item.orgCode}】${item.content}`;
  } else {
    return `【${item.orgCode}】-`;
  }
};

const constructionClass = computed(() => {
  return userIdentity.value?.type === 'CONSTRUCTION_COMPANY' ? 'isConstruction' : 'unConstruction';
});

// 监听用户身份变化（可选，防止身份动态切换时逻辑异常）
watch(
  () => userIdentity.value?.type,
  () => {
    initDateRange();
    if (!sectionId.value) getGridWorkPlanList();
  },
  { deep: true }
);

onMounted(() => {
  initDateRange();
});
</script>

<template>
  <div class="page-container">
    <div class="w-full flex justify-between">
      <div class="flex items-center">
        <div class="high-risk-title-label">施工计划</div>
      </div>
      <div class="flex gap-x-2" :class="constructionClass">
        <el-select
          size="small"
          v-model="sectionId"
          :clearable="true"
          filterable
          placeholder="请选择标段"
          style="width: 50%"
          v-if="userIdentity?.type !== 'CONSTRUCTION_COMPANY'">
          <el-option v-for="item in sectionOpt" :key="item.id" :label="item.code" :value="item.id" />
        </el-select>
        <el-date-picker
          style="width: 40%"
          size="small"
          v-model="checkTimeRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateChange"
          value-format="YYYY-MM-DD" />
      </div>
    </div>
    <el-scrollbar>
      <div class="construction-log-container" v-loading="loading">
        <div class="log-list">
          <div v-if="constructionData?.length > 0">
            <div v-for="(logItem, index) in constructionData" :key="index" class="log-card">
              <div class="date-title pt-1">{{ logItem.date }}</div>
              <el-tooltip
                :popper-style="{ width: '45%' }"
                placement="top"
                class="box-item"
                effect="dark"
                :content="getTypeName(item)"
                v-for="(item, index) in logItem.constructionItems"
                :key="index">
                <div class="risk-item">
                  <div class="risk-info">
                    <div class="flex">
                      <div class="risk-name">{{ getTypeName(item) }}</div>
                    </div>
                    <div class="risk-unit">{{ item.unitItem }}</div>
                  </div>
                </div>
              </el-tooltip>
            </div>
          </div>
          <div v-else>
            <el-empty :image-size="120" description="暂无数据" />
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<style scoped lang="scss">
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  padding: 12px 16px;
}

.isConstruction {
  width: 30% !important;
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}
.unConstruction {
  width: 50% !important;
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}

.log-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.risk-item {
  display: flex;
  border-width: 1px;
  border-style: solid;
  border-color: rgba(234, 234, 234, 1);
  justify-content: space-between;
  align-items: center;
  border-radius: 8px;
  padding: 0.4rem;
  font-size: 0.8rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  word-break: break-all;

  .risk-info {
    width: 60%;
    flex: 1;
  }

  .risk-name {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .risk-unit {
    color: #666666;
    font-size: 0.7rem;
    // margin-top: 0.3rem;
    margin-left: 0.3rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
