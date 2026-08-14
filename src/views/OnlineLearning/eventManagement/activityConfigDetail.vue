<script setup lang="ts">
/**
 * 2026-01-27
 * 注：仅在
 * src/views/OnlineLearning/onlineQuiz/components/MyActivities.vue
 * 中引入使用 "活动流程查看" handleFlow 触发
 *
 */
import { type ActivityConfigVo, type ActivityListVo, getActivityConfigDetailApi } from '@/data/onlineLearningApi/eventManagementApi';
import RulesConfig from './component/rulesConfig.vue';
import Participants from './component/ParticipantsList.vue';
// import ClassRank from './component/ClassRank.vue';
// import ApplicationList from './component/ApplicationList.vue';
import { COMPETITION_TYPE_MAP } from './constants';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const mainRow = ref<ActivityListVo>({});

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
  soCompetitionConfigurations: [],
  maxSort: 0.5,
});
// 默认展示tab
const activeName = ref('activityFlow');
// 规则配置实例
const RulesConfigRef = ref<InstanceType<typeof RulesConfig> | null>(null);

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
      soCompetitionConfigurations: [],
      maxSort: 0.5,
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
        soCompetitionConfigurations: res?.data.soCompetitionConfigurations ?? [],
        maxSort: res?.data.maxSort ?? 0.5,
      };
    });
  });
};

const cancel = () => {
  configVisible.value = false;
  activeName.value = 'activityFlow';
  ActivityConfig.value = {
    sysActivityApplicationScope: {},
    sysActivityManagementVo: {},
    sysActivityRuleConfigurationVo: {},
    sysActivityTopicManVoList: [],
    sysActivitySignUpVoList: [],
    projectAverageScoreList: [],
    regionNameAverageScoreList: [],
    soActivityScoreAllocations: [],
    soCompetitionConfigurations: [],
    maxSort: 0.5,
  };
};

defineExpose<{
  config: (row: ActivityListVo) => void;
}>({
  config: (row: ActivityListVo) => {
    configVisible.value = true;
    mainRow.value = row ?? {};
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
        <div class="text-[16px] font-bold text-[#333333]">{{ ActivityConfig.sysActivityManagementVo?.activityName ?? '' }}</div>
        <div></div>
      </div>
    </template>
    <div class="w-full h-full flex flex-col overflow-hidden" v-loading="loading">
      <div class="w-full bg-[#F2F2F2] p-24px rounded-10px">
        <el-row class="flex gap-y-15px text-[15px]">
          <el-col :span="8">
            <div class="flex flex-nowrap overflow-hidden">
              <span>竞赛类型：</span>
              <span class="truncate flex-1">{{ COMPETITION_TYPE_MAP[ActivityConfig.sysActivityManagementVo?.competitionType ?? ''] ?? '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="flex flex-nowrap overflow-hidden">
              <span>报名时间：</span>
              <span class="truncate flex-1">
                {{ ActivityConfig.sysActivityManagementVo?.registrationTime ?? '-' }} 至
                {{ ActivityConfig.sysActivityManagementVo?.registrationDeadline ?? '-' }}</span
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="flex flex-nowrap overflow-hidden">
              <span>考试时间：</span>
              <span class="truncate flex-1">
                {{ ActivityConfig.sysActivityManagementVo?.eventStartTime ?? '-' }} 至
                {{ ActivityConfig.sysActivityManagementVo?.eventEndTime ?? '-' }}</span
              >
            </div>
          </el-col>
          <el-col :span="8">
            <div class="flex flex-nowrap overflow-hidden">
              <span>主办单位：</span>
              <span class="truncate flex-1">{{ ActivityConfig.sysActivityManagementVo?.unitName ?? '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="flex flex-nowrap overflow-hidden">
              <span>承办单位：</span>
              <span class="truncate flex-1">{{ ActivityConfig.sysActivityManagementVo?.organizer ?? '-' }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="flex flex-nowrap overflow-hidden">
              <span>协办单位：</span>
              <span class="truncate flex-1">{{ ActivityConfig.sysActivityManagementVo?.coOrganizer ?? '-' }}</span>
            </div>
          </el-col>
          <!-- <el-col :span="24">
            <span>活动介绍：</span>
            <span>{{ ActivityConfig.sysActivityManagementVo?.activities ?? '-' }}</span>
          </el-col> -->
        </el-row>
      </div>
      <div class="flex-1 overflow-hidden">
        <el-tabs v-model="activeName">
          <el-tab-pane :label="'活动流程'" name="activityFlow">
            <div class="w-60% h-full">
              <el-input
                disabled
                v-model="ActivityConfig.sysActivityManagementVo.activityFlow"
                :rows="25"
                maxlength="800"
                placeholder="请输入..."
                type="textarea" />
            </div>
          </el-tab-pane>
          <el-tab-pane :label="'参加人员'" name="Participants">
            <Participants v-if="activeName === 'Participants'" ref="RulesConfigRef" :isDetail="true" :data="mainRow" />
          </el-tab-pane>
          <!-- <el-tab-pane :label="'成绩排名'" name="ClassRank">
            <ClassRank v-if="activeName === 'ClassRank'" :data="mainRow" :rankList="ActivityConfig?.projectAverageScoreList ?? []" />
          </el-tab-pane>
          <el-tab-pane :label="'应用范围'" name="application">
            <ApplicationList :applicationChecked="ActivityConfig.sysActivityApplicationScope.json ?? []" :readonly="true" />
          </el-tab-pane> -->
        </el-tabs>
      </div>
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
