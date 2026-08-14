<script setup lang="ts">
import {
  type ActivityConfigVo,
  type ActivityListVo,
  ActivityStatus,
  addCompetitionConfigApi,
  competitionActivityQuApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import RulesConfig from './component/rulesConfig.vue';
import ScoreConfig from './component/scoreConfig.vue';
import ApplicationList from './component/ApplicationList.vue';
import QuestionBankConfig from './component/QuestionBankConfig.vue';
import BasicInfo from './component/BasicInfo.vue';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const mainRow = ref<ActivityListVo>({});
const actionType = ref('');
const readOnly = ref(false);
const isEnd = ref(false);

const emits = defineEmits(['init']);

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
  maxSort: 0.5,
  soCompetitionConfigurations: [],
});
// 默认展示tab
const activeName = ref('activityFlow');
// 规则配置实例
const RulesConfigRef = ref<InstanceType<typeof RulesConfig> | null>(null);
// 分值配置实例
const ScoreConfigRef = ref<InstanceType<typeof ScoreConfig> | null>(null);
// 初始化配置页面
const BasicInfoRef = ref<InstanceType<typeof BasicInfo> | null>(null);
// 初应用范围页面
const ApplicationListRef = ref<InstanceType<typeof ApplicationList> | null>(null);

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
      maxSort: 0.5,
      soCompetitionConfigurations: [],
    };
    await competitionActivityQuApi(id).then((res) => {
      ActivityConfig.value = {
        sysActivityApplicationScope: res?.data.sysActivityApplicationScope ?? {},
        sysActivityManagementVo: res?.data.sysActivityManagementVo ?? {},
        sysActivityRuleConfigurationVo: res?.data.sysActivityRuleConfigurationVo ?? {},
        sysActivityTopicManVoList: res?.data.sysActivityTopicManVoList ?? [],
        sysActivitySignUpVoList: res?.data.sysActivitySignUpVoList ?? [],
        projectAverageScoreList: res?.data.projectAverageScoreList ?? [],
        regionNameAverageScoreList: res?.data.regionNameAverageScoreList ?? [],
        soActivityScoreAllocations: res?.data.soActivityScoreAllocations ?? [],
        maxSort: res?.data.maxSort ?? 0.5,
        soCompetitionConfigurations: res?.data.soCompetitionConfigurations ?? [],
      };
    });
  });
};

const cancel = () => {
  configVisible.value = false;
  actionType.value = '';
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
    maxSort: 0.5,
    soCompetitionConfigurations: [],
  };
};

// 保存/保存并发布
const handleSubmit = async (type: keyof typeof ActivityStatus) => {
  wrapLoading(async () => {
    const basicData = BasicInfoRef.value?.getBasicInfo() ?? {};
    if (type == 'RELEASE' && basicData?.eventStartTime && basicData?.eventEndTime) {
      if (!(new Date(basicData.eventStartTime as string).getTime() < new Date(basicData.eventEndTime as string).getTime())) {
        ElMessage.error('考核开启日期必须在考核结束日期之前');
        return;
      }
    }
    ActivityConfig.value.sysActivityManagementVo = basicData;

    const checkObj = ApplicationListRef.value?.getConfigInfo() ?? ({} as Partial<ReturnType<InstanceType<typeof ApplicationList>['getConfigInfo']>>);
    const score = ScoreConfigRef.value?.getFormInfo() ?? ({} as Partial<ReturnType<InstanceType<typeof ScoreConfig>['getFormInfo']>>);
    const rules = RulesConfigRef.value?.getConfigInfo() ?? ({} as Partial<ReturnType<InstanceType<typeof RulesConfig>['getConfigInfo']>>);
    ActivityConfig.value.sysActivityRuleConfigurationVo = rules;
    ScoreConfigRef.value?.validate();
    RulesConfigRef.value?.validate();
    BasicInfoRef.value?.validate();
    const params = {
      sysActivityApplicationScope: {
        json: checkObj.checkItems ?? [],
        scopeOrgId: checkObj.orgCheckIds ?? [],
        activityManagementId: mainRow.value?.id,
      },
      sysActivityManagement: { ...ActivityConfig.value.sysActivityManagementVo },
      sysActivityRuleConfiguration: { ...ActivityConfig.value.sysActivityRuleConfigurationVo, activityManagementId: mainRow.value?.id },
      stats: type,
      num: score.totalNum,
      soActivityScoreAllocationBo: score.sortType,

      soCompetitionConfigurations: ActivityConfig.value.soCompetitionConfigurations, // 题库配置
    };
    // console.log('handleSubmit params ===>', params);
    await addCompetitionConfigApi(params).then((res) => {
      if (res?.code == 200) {
        ElMessage.success('保存成功');
        cancel();
        emits('init');
      }
    });
  });
};

// 题库配置-更新选择的题库
const handleUpdateQuestionBankConfig = (data: { type: string; bankId: string; projectId: string; orgId: string }[]) => {
  ActivityConfig.value.soCompetitionConfigurations = data;
  // console.log('handleUpdateQuestionBankConfig ActivityConfig.value ===>', ActivityConfig.value);
};

defineExpose<{
  config: (type: string, row: ActivityListVo) => void;
}>({
  config: (type: string, row: ActivityListVo) => {
    configVisible.value = true;
    mainRow.value = row ?? {};
    // 竞赛开始之后 且 非已取消的 不可编辑设置
    readOnly.value = !row?.activeState ? false : !['DRAFT', 'TO_BEGIN', 'EVENT_CANCELLATION'].includes(row?.activeState);
    if (row?.activeState === 'ENDED') {
      // 结束后 均不可编辑
      readOnly.value = true;
      isEnd.value = true;
    }
    // actionType === 'detail' 实际不会再有 详情改为专门弹窗展示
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
        <div class="text-[16px] font-bold text-[#333333]">{{ ActivityConfig.sysActivityManagementVo?.activityName ?? '' }}</div>
        <div>
          <el-button
            v-if="!readOnly"
            style="width: 80px; height: 30px; font-size: 13px"
            type="primary"
            plain
            :disabled="loading"
            @click="() => handleSubmit('DRAFT')"
            >保存</el-button
          >
          <el-button style="width: 80px; height: 30px; font-size: 13px" type="primary" @click="() => handleSubmit('RELEASE')" :disabled="loading"
            >保存并发布</el-button
          >
        </div>
      </div>
    </template>
    <div class="w-full h-full flex flex-col overflow-hidden min-w-0" v-loading="loading">
      <div class="flex-1 overflow-hidden min-w-0">
        <el-tabs v-model="activeName">
          <el-tab-pane :label="'基础配置'" name="activityFlow">
            <BasicInfo :readOnly="readOnly" :isEnd="isEnd" ref="BasicInfoRef" :modal-value="ActivityConfig.sysActivityManagementVo" />
          </el-tab-pane>
          <!-- 基于 知识竞赛-应用范围调整 字段使用新的 -->
          <el-tab-pane :label="'题库配置'" name="questionBankConfig">
            <QuestionBankConfig
              :activityPage="'regularly'"
              :checkData="ActivityConfig?.soCompetitionConfigurations ?? []"
              @update="handleUpdateQuestionBankConfig"
              :readonly="readOnly" />
          </el-tab-pane>
          <el-tab-pane :label="'题型配置'" name="scoreConfig">
            <ScoreConfig
              :modalValue="ActivityConfig"
              :activityManagementId="mainRow.id ?? ''"
              :tabActive="activeName === 'scoreConfig'"
              ref="ScoreConfigRef"
              :readOnly="readOnly" />
          </el-tab-pane>
          <!-- 原 规则配置 -->
          <el-tab-pane :label="'考核配置'" name="rulesConfig">
            <RulesConfig
              :modalValue="ActivityConfig.sysActivityRuleConfigurationVo"
              :maxSort="ActivityConfig.maxSort"
              ref="RulesConfigRef"
              :isEnd="isEnd"
              :readOnly="readOnly" />
          </el-tab-pane>
          <el-tab-pane :label="'应用范围'" name="application">
            <ApplicationList
              ref="ApplicationListRef"
              :sysActivityApplicationScope="ActivityConfig.sysActivityApplicationScope ?? {}"
              :activityManagementId="mainRow.id ?? ''"
              :competitionType="mainRow?.competitionType ?? ''"
              :readonly="readOnly" />
          </el-tab-pane>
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
