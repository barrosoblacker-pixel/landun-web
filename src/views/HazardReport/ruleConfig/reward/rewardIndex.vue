<script setup lang="ts">
import { TabPaneName } from 'element-plus';
import benefitSuggestion from './benefitSuggestion.vue';
import hazardIssue from './hazardIssue.vue';
import reportReward from './reportReward.vue';
import { ref } from 'vue';
// import { IdentityTypeEnum } from '@/enums/global';
// import { useUserStore } from '@/store/userStore';
// import { storeToRefs } from 'pinia';

// const { userIdentity } = storeToRefs(useUserStore());

// const shouldShowProblem = computed(() => userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION_COMPANY);
const activeTabPaneName = ref<TabPaneName>('hazardIssue');

// watchEffect(() => {
//   if (shouldShowProblem.value) {
//     activeTabPaneName.value = 'hazardIssue';
//   } else {
//     activeTabPaneName.value = 'reportReward';
//   }
// });
</script>

<template>
  <div class="w-full overflow-y-hidden">
    <el-tabs v-model="activeTabPaneName" tab-position="left" class="demo-tabs">
      <el-tab-pane name="hazardIssue" label="隐患问题奖励配置">
        <hazardIssue v-if="activeTabPaneName === 'hazardIssue'" />
      </el-tab-pane>
      <el-tab-pane name="reportReward" label="投诉奖励配置">
        <reportReward v-if="activeTabPaneName === 'reportReward'" />
      </el-tab-pane>
      <el-tab-pane name="benefitSuggestion" label="合理化建议奖励配置">
        <benefitSuggestion v-if="activeTabPaneName === 'benefitSuggestion'" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<style scoped lang="scss">
.demo-tabs {
  .el-tabs__item {
    height: 64px;
  }

  :deep(.el-tabs__content) {
    // padding: 32px;
    height: 90vh;
    overflow: auto;
  }

  :deep(.el-tabs__nav) {
    height: 150px;
  }
}
</style>
