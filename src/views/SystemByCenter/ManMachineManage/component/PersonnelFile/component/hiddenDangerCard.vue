<template>
  <div class="h-full w-full">
    <slot></slot>
    <div>
      <div class="header">
        <div class="header-count">
          <div style="display: flex; gap: 20px">
            <div class="header-count-item" v-for="(o, index) in hiddenDangerStatistics" :key="index">
              <div class="header-count-item-num">
                <div>{{ o.num }}</div>
              </div>
              <div class="header-count-item-label">{{ o.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="w-full h-[calc(100%-100px)] overflow-auto" v-if="hiddenDangerList.length > 0">
      <el-scrollbar class="h-full w-full">
        <div
          @click="handleClick(o)"
          v-for="(o, index) in hiddenDangerList"
          :key="index"
          class="cursor-pointer mb-2 px-4 py-2 bg-[#f7f9fc] h-[70px] w-full rounded-[8px] flex flex-col justify-between">
          <div class="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap">
            {{ o.description }}
          </div>

          <div class="flex justify-between">
            <div class="flex justify-between">
              <DictTag :value="o.auditedStatus ?? ''" :options="objectToTagsEnum(HAZARD_AUDIT_TYPE)" />
              <div class="text-[#8E8E8E] ml-2">{{ o.createTime }}</div>
            </div>
            <div class="text-[#8E8E8E]">{{ o.projectName }} - {{ o.orgCode }}</div>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <div v-else class="h-50% flex justify-center">
      <el-empty :image-size="50" description="暂无数据" />
    </div>
    <ReportReviewDetail ref="ReportReviewDetailRef" />
  </div>
</template>

<script setup>
import ReportReviewDetail from './reportReviewDetail.vue';
import { HAZARD_AUDIT_TYPE } from '@/views/HazardReport/reportReview/index.config';
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { computed, ref } from 'vue';
const props = defineProps({
  hiddenDangerStatistics: {
    type: Array,
    default: () => [],
  },
  hiddenDangerList: {
    type: Array,
    default: () => [],
  },
});

const hiddenDangerStatistics = computed(() => props.hiddenDangerStatistics);
const hiddenDangerList = computed(() => props.hiddenDangerList);
const ReportReviewDetailRef = ref();

const handleClick = (o) => {
  ReportReviewDetailRef.value?.open(o ?? {});
};
</script>

<style lang="scss" scoped>
.header {
  margin-bottom: 10px;
  height: 60px;
  &-count {
    &-item {
      width: 140px;
      background-color: rgba(231, 241, 255, 1);
      height: 60px;
      display: flex;
      align-items: center;
      flex-direction: column;
      border-radius: 8px;
      padding: 15px;
      flex: auto;
      color: #0086e6;
      &-num {
        font-weight: 550;
        // font-style: normal;
        // font-size: 30px;
        display: flex;
        align-items: center;
      }
      &-label {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      }
    }
  }
}
</style>
