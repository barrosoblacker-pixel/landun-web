<template>
  <div class="flex-container overflow-hidden h-full bg-[#f3f6fb]">
    <div class="container-center h-full w-full bg-white rounded-[12px] p-4 flex flex-col">
      <div class="text-[16px] font-bold text-[#303133] mb-4">安全生产费用汇总</div>
      <div class="main">
        <div class="charts-pie">
          <!-- 项目安全经费子目占比 -->
          <ProportionFundsChart :pie-data="requestParams" />
        </div>
        <div class="charts">
          <!-- 项目安全经费统计 -->
          <BarChart :bar-data="requestParams" />
        </div>
      </div>
      <div class="footer pt-4">
        <ListStatistics :statisticDetailData="statisticParams" :options="options" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import ProportionFundsChart from './component/ProportionFundsChart.vue';
import BarChart from './component/BarChart.vue';
import ListStatistics from './component/ListStatistics.vue';
// import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value;
import { useSectionStore } from '@/store/sectionStore';
const { sectionList, projectId: pullProjectId, sectionId: pullSectionId } = storeToRefs(useSectionStore());
const options = ref([]); // 标段号
const requestParams = ref({});
const statisticParams = ref({});

watch(
  () => sectionList.value,
  (val) => {
    options.value = val;
  },
  { immediate: true, deep: true }
);

watch(
  [pullProjectId, pullSectionId, sectionList.value],
  ([newProjectId, newSectionId, newSectionList]) => {
    requestParams.value = {
      orgId: newSectionId,
      // orgId: newSectionId || orgId,
      projectId: newProjectId,
    };
    statisticParams.value = {
      orgId: newSectionId,
      // projectId: newProjectId || projectId,
      projectId: newProjectId,
    };
    options.value = newSectionList || [];
  },
  { immediate: true, deep: true }
);

onMounted(() => {});
</script>

<style lang="scss" scoped>
.flex-container {
  display: flex;
  .container-center {
    // width: 100%;
    // flex-grow: 1;
    .main {
      height: 350px;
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
      height: calc(100% - 430px);
      &-text {
        padding: 10px 0;
        font-size: 16px;
      }
    }
  }
}
</style>
<style>
:deep(.el-date-picker-dropdown) {
  border: 1px solid #ccc;
}
</style>
