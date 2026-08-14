<template>
  <el-timeline class="ml-2">
    <el-timeline-item
      :color="TimeLineColor(opinion)"
      size="large"
      :icon="TimeLineIcon(opinion)"
      v-for="(opinion, index_) in reviewList"
      :key="index_">
      <template v-slot>
        <!-- 发起审批申请 -->
        <div class="w-30%" v-if="index_ === 0">
          <div class="flex justify-between items-center">
            <div>
              <span class="text-[#3D90F0]">“{{ auditOpinionFunc('1', reviewList[0].stepName) }}”</span>
              <span>{{ auditOpinionFunc('2', reviewList[0].stepName) }}；</span>
            </div>
            <div>{{ reviewList[0].recordTime }}</div>
          </div>
          <p class="text-[#909090]">{{ reviewList[0].postName }}</p>
        </div>
        <!-- 撤销审批 -->
        <div class="w-30%" v-else-if="index_ === reviewList.length - 1 && reviewList[reviewList.length - 1].passFlag == 'REVOKED'">
          <div class="flex justify-between items-center">
            <div>
              <span class="text-[#3D90F0]">“{{ auditOpinionFunc('1', reviewList[reviewList.length - 1].stepName) }}”</span>
              <span>{{ auditOpinionFunc('2', reviewList[reviewList.length - 1].stepName) }}；</span>
            </div>
            <div>{{ reviewList[reviewList.length - 1].recordTime }}</div>
          </div>
        </div>
        <div v-else class="w-31%">
          <div>{{ reviewList[index_].stepName }}</div>
          <div class="w-100% bg-[#F8F8F8] rounded-2 p-4 flex flex-col gap-4">
            <div v-for="(item, index) in reviewList[index_].opinions" :key="index" class="w-full flex items-start gap-4">
              <div class="w-12 h-12 rounded-2 bg-[#3D90F0] position-relative">
                <p class="text-[#ffff] text-center leading-12">{{ item.useName[0] }}</p>
                <el-icon v-if="item.pass == true" size="12" class="absolute top-10 left-10 bg-[#10D2A9] text-[#ffff] rounded-5">
                  <Select />
                </el-icon>
              </div>
              <div class="w-86%">
                <div class="flex justify-between">
                  <p class="">{{ item.useName }}</p>
                  <p v-if="item.recordTime">{{ item.recordTime }}</p>
                </div>
                <div class="flex gap-4">
                  <p class="text-[#909090]">{{ item.postName }}</p>
                  <p class="text-[#F23E2F]" v-if="item.pass == false">{{ '不通过' }}</p>
                  <!--当前审核状态 并且和 上一级审核状态不是IN_REVIEW（也就是有了审核结果）  并且 当前的passFlag 当于IN_REVIEW 就显示---等待处理 -->
                  <p
                    class="text-[#FF9900]"
                    v-if="item.pass == null && reviewList[index_ - 1]?.passFlag != 'IN_REVIEW' && opinion.passFlag == 'IN_REVIEW'">
                    {{ '等待处理' }}
                  </p>
                </div>
                <div v-if="item.auditOpinion" class="min-h-12 p-2 rounded-1 bg-[#ffff]">
                  <div class="w-full">
                    <el-tooltip effect="dark" :content="item.auditOpinion" placement="top-end">
                      {{ item.auditOpinion }}
                    </el-tooltip>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </el-timeline-item>
  </el-timeline>
</template>

<script setup>
import { computed } from 'vue';
import returnImg from './returnImg.vue';

import { CloseBold, MoreFilled, Select } from '@element-plus/icons-vue';
const props = defineProps({
  reviewList: {
    type: Array,
    default: () => [],
  },
});
const reviewList = computed(() => props.reviewList);

// 拆字段(用于发起审批和撤销审批)
const auditOpinionFunc = (nameType, auditOpinion) => {
  const regex = /“([^”]+)”(.*)/;
  const result = auditOpinion?.match(regex);
  if (nameType == '1' && result) {
    return result[1];
  } else if (nameType == '2' && result) {
    return result[2];
  }
};
// 节点图标
const TimeLineIcon = (opinion) => {
  // passFlag: "FAIL" - 未通过 "REVOKED"-已撤销, "PASSED"-已通过,"IN_REVIEW" - 审核中
  if (auditOpinionFunc('2', opinion.stepName) == '发起审批申请' && opinion.passFlag == 'IN_REVIEW') {
    return Select;
  } else if (opinion.passFlag == 'PASSED') {
    // 审批通过
    return Select;
  } else if (opinion.passFlag == 'FAIL') {
    // 审批不通过
    return CloseBold;
  } else if (opinion.passFlag == 'IN_REVIEW') {
    // 审批中
    return MoreFilled;
  } else if (opinion.passFlag == 'REVOKED') {
    // 撤销审批
    return returnImg;
    // return Back;
  }
};
// 节点颜色
const TimeLineColor = (opinion) => {
  if (auditOpinionFunc('2', opinion.stepName) === '发起审批申请' && opinion.passFlag == 'IN_REVIEW') {
    return '#10D2A9';
  } else if (opinion.passFlag == 'PASSED') {
    // 审批通过
    return '#10D2A9';
  } else if (opinion.passFlag == 'FAIL') {
    // 审批不通过
    return '#FF4D4F';
  } else if (opinion.passFlag == 'IN_REVIEW') {
    // 审批中
    return '#FF9900';
  } else if (opinion.passFlag == 'REVOKED') {
    // 撤销审批
    // return '#FF4D4F';
  }
};
</script>

<style lang="scss" scoped></style>
