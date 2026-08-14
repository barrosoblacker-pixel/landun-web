<script setup lang="ts">
import {
  type ActivityConfigVo,
  type ActivityListVo,
  ActivityStatus,
  addActivityApiConfig,
  getActivityConfigDetailApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import TestQuestionSetting from './component/TestQuestionSetting.vue';
import RulesConfig from './component/rulesConfig.vue';
import ScoreConfig from './component/scoreConfig.vue';
import ApplicationList from './component/ApplicationList.vue';
import BasicInfo from './component/BasicInfo.vue';
import { COMPETITION_TYPE_MAP } from './constants';
import { useLoading } from '@/composables/useLoading';
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
interface checkedVo {
  name: string;
  orgId: string;
}
const mainRow = ref<ActivityListVo>({});
const actionType = ref('');
const readOnly = ref(false);
const isEnd = ref(false);

const emits = defineEmits(['init']);

const { loading, wrapLoading } = useLoading();

const permissionStore = usePermissionStore();
const { permissions } = storeToRefs(permissionStore);
const hasConfigAuth = computed(() => permissions.value?.includes('system:activityCenter:config'));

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
// 分值配置实例
const ScoreConfigRef = ref<InstanceType<typeof ScoreConfig> | null>(null);
// 初始化配置页面
const BasicInfoRef = ref<InstanceType<typeof BasicInfo> | null>(null);

// 最近一次题目变更对应的 activityTopicId（试卷 id）
const changedActivityTopicId = ref<string>('');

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
    soCompetitionConfigurations: [],
    maxSort: 0.5,
  };
};

// 保存/保存并发布
const handleSubmit = async (type: keyof typeof ActivityStatus) => {
  wrapLoading(async () => {
    const score = ScoreConfigRef.value?.getFormInfo() ?? ({} as Partial<ReturnType<InstanceType<typeof ScoreConfig>['getFormInfo']>>);
    // console.log('handleSubmit score ===>', score);
    const rules = RulesConfigRef.value?.getConfigInfo() ?? {};
    const basicData = BasicInfoRef.value?.getBasicInfo() ?? {};
    ActivityConfig.value.sysActivityRuleConfigurationVo = rules;
    ActivityConfig.value.sysActivityManagementVo = basicData;
    ScoreConfigRef.value?.validate();
    RulesConfigRef.value?.validate();
    BasicInfoRef.value?.validate();
    const params = {
      sysActivityApplicationScope: { json: ActivityConfig.value.sysActivityApplicationScope.json ?? [], activityManagementId: mainRow.value?.id },
      sysActivityManagement: { ...ActivityConfig.value.sysActivityManagementVo },
      sysActivityRuleConfiguration: { ...ActivityConfig.value.sysActivityRuleConfigurationVo, activityManagementId: mainRow.value?.id },
      stats: type,
      num: score.totalNum,
      soActivityScoreAllocationBo: score.sortType,
    };
    // console.log('handleSubmit params ===>', params);
    await addActivityApiConfig(params).then((res) => {
      if (res?.code == 200) {
        ElMessage.success('保存成功');
        cancel();
        emits('init');
      }
    });
  });
};

// 更新标签
const handleUpdateTag = (data: checkedVo[]) => {
  ActivityConfig.value.sysActivityApplicationScope.json = data;
};

// 试题设置中 题目数据变更（新增题干、题库选择、试题导入、编辑、删除成功后触发）
const handleQuestionChanged = (activityTopicId: string) => {
  changedActivityTopicId.value = activityTopicId;
  // 清空 确保下次变更时能再次触发
  setTimeout(() => {
    changedActivityTopicId.value = '';
  }, 100);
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
    // 无权限则强制只读
    if (!hasConfigAuth.value) {
      readOnly.value = true;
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
            >保存草稿</el-button
          >
          <el-button
            v-if="!isEnd && hasConfigAuth"
            style="width: 80px; height: 30px; font-size: 13px"
            type="primary"
            @click="() => handleSubmit('RELEASE')"
            :disabled="loading"
            >保存并发布</el-button
          >
        </div>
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
      <div class="flex-1 overflow-hidden flex flex-col">
        <el-tabs v-model="activeName">
          <el-tab-pane :label="'基础配置'" name="activityFlow">
            <BasicInfo :readOnly="readOnly" :isEnd="isEnd" ref="BasicInfoRef" :modal-value="ActivityConfig.sysActivityManagementVo" />
          </el-tab-pane>
          <el-tab-pane :label="'试题设置'" name="questionSetting" lazy>
            <template v-if="ActivityConfig.sysActivityTopicManVoList?.length">
              <TestQuestionSetting
                :questionList="ActivityConfig.sysActivityTopicManVoList"
                :readOnly="readOnly"
                :data="mainRow"
                @getList="() => getActivityConfig(mainRow.id ?? '')"
                @questionChanged="handleQuestionChanged" />
            </template>
          </el-tab-pane>
          <el-tab-pane :label="'分值配置'" name="scoreConfig">
            <ScoreConfig
              :modalValue="ActivityConfig"
              :activityManagementId="mainRow.id ?? ''"
              :tabActive="activeName === 'scoreConfig'"
              :changedActivityTopicId="changedActivityTopicId"
              ref="ScoreConfigRef"
              :readOnly="readOnly" />
          </el-tab-pane>
          <!-- 原 规则配置 -->
          <el-tab-pane :label="'考试配置'" name="rulesConfig">
            <RulesConfig
              :modalValue="ActivityConfig.sysActivityRuleConfigurationVo"
              :maxSort="ActivityConfig.maxSort"
              ref="RulesConfigRef"
              :isEnd="isEnd"
              :readOnly="readOnly" />
          </el-tab-pane>
          <el-tab-pane :label="'应用范围'" name="application">
            <ApplicationList
              :applicationChecked="ActivityConfig.sysActivityApplicationScope.json ?? []"
              :competitionType="mainRow?.competitionType ?? ''"
              @update="handleUpdateTag"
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
