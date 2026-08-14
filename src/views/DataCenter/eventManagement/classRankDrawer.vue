<script setup lang="ts">
/**
 * 成绩排名
 *
 */
import { type ActivityConfigVo, type ActivityListVo, getActivityConfigDetailApi } from '@/data/onlineLearningApi/eventManagementApi';
import ClassRank from './component/ClassRank.vue';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const mainRow = ref<ActivityListVo>({});
const actionType = ref('');

// const emits = defineEmits(['init']);

const { loading, wrapLoading } = useLoading();
// 配置页面状态
const configVisible = ref(false);
// 活动配置实例
const ActivityConfig = ref<ActivityConfigVo>({
  sysActivityApplicationScope: {},
  sysActivityManagementVo: {},
  sysActivityRuleConfigurationVo: {},
  sysActivityTopicManVoList: [],
  sysActivitySignUpVoList: [],
  projectAverageScoreList: [],
  regionNameAverageScoreList: [],
  soActivityScoreAllocations: [],
});

const getActivityConfig = (id: string) => {
  wrapLoading(async () => {
    if (!id) return;
    ActivityConfig.value = {
      sysActivityApplicationScope: {},
      sysActivityManagementVo: {},
      sysActivityRuleConfigurationVo: {},
      sysActivityTopicManVoList: [],
      sysActivitySignUpVoList: [],
      projectAverageScoreList: [],
      regionNameAverageScoreList: [],
      soActivityScoreAllocations: [],
    };
    await getActivityConfigDetailApi(id).then((res) => {
      ActivityConfig.value = {
        sysActivityApplicationScope: res?.data.sysActivityApplicationScope ?? [],
        sysActivityManagementVo: res?.data.sysActivityManagementVo ?? {},
        sysActivityRuleConfigurationVo: res?.data.sysActivityRuleConfigurationVo ?? {},
        sysActivityTopicManVoList: res?.data.sysActivityTopicManVoList ?? [],
        sysActivitySignUpVoList: res?.data.sysActivitySignUpVoList ?? [],
        projectAverageScoreList: res?.data.projectAverageScoreList ?? [],
        regionNameAverageScoreList: res?.data.regionNameAverageScoreList ?? [],
        soActivityScoreAllocations: res?.data.soActivityScoreAllocations ?? [],
      };
    });
  });
};

const cancel = () => {
  configVisible.value = false;
  actionType.value = '';
  ActivityConfig.value = {
    sysActivityApplicationScope: {},
    sysActivityManagementVo: {},
    sysActivityRuleConfigurationVo: {},
    sysActivityTopicManVoList: [],
    sysActivitySignUpVoList: [],
    projectAverageScoreList: [],
    regionNameAverageScoreList: [],
    soActivityScoreAllocations: [],
  };
};

defineExpose<{
  config: (type: string, row: ActivityListVo) => void;
}>({
  config: (type: string, row: ActivityListVo) => {
    configVisible.value = true;
    mainRow.value = row ?? {};
    actionType.value = type;
    getActivityConfig(row?.id ?? '');
  },
});
</script>
<template>
  <DrawerDialog
    v-model="configVisible"
    :size="'85%'"
    style="height: 100%; overflow: hidden"
    destroy-on-close
    :show-close="false"
    :before-close="cancel">
    <template #header>
      <div class="flex justify-between items-center">
        <div class="flex items-center gap-x-5px" @click="cancel">
          <!-- <el-icon :size="25"><Back /></el-icon> -->
          <img style="width: 24px; height: 24px" src="@/assets/images/backIcon.png" alt="" />
          <div class="text-[17px]">{{ '返回' }}</div>
        </div>
        <div class="text-[16px] font-bold text-[#333333]">{{ ActivityConfig.sysActivityManagementVo?.activityName ?? '' }}排名</div>
        <div></div>
      </div>
    </template>
    <div class="w-full h-full flex flex-col overflow-hidden" v-loading="loading">
      <ClassRank
        :data="mainRow"
        :rankList="ActivityConfig?.projectAverageScoreList ?? []"
        :regionList="ActivityConfig?.regionNameAverageScoreList ?? []" />
    </div>
  </DrawerDialog>
</template>
<style scoped lang="scss">
:deep(.el-overlay) {
  .el-drawer {
    height: 100%;
    overflow: hidden;
  }
}
:deep(.el-tabs) {
  padding: 10px 10px;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;

  .el-tabs__content {
    flex: 1;
    overflow: hidden;
    height: 100%;

    .el-tab-pane {
      height: 100%;
      width: 100%;
      overflow: hidden;
    }
  }
  .el-tabs__header {
    margin-top: 10px;
    .el-tabs__item {
      font-size: 15px;
    }
  }
}
.rowBox_tip {
  color: #9fa19f;
}
</style>
