<template>
  <DefaultDialog title="活动列表" :model-value="modelOpen" :width="950" destroy-on-close :before-close="cancelDialog">
    <div class="list_box" v-loading="loading" @mouseScroll="preventScroll">
      <el-tabs v-model="queryType" @tab-change="tabChange" class="customTabs">
        <el-tab-pane v-for="item in activityTypeMap" :key="item.value" :label="item.label" :name="String(item.value)" />
      </el-tabs>
      <template v-if="activitiesList?.length">
        <div v-for="item in activitiesList" class="card_box" :key="item.id">
          <el-form>
            <el-row>
              <el-col :span="24">
                <div class="title">{{ item?.activityName ?? '-' }}</div>
              </el-col>
              <el-col :span="24" v-if="queryType === '2'">
                <el-form-item label="考核时间:">
                  <el-tooltip
                    placement="top-start"
                    :content="`${item?.eventStartTime ?? '2024-12-05 09:00'} 至 ${item?.eventEndTime ?? '2024-12-05 09:00'}`">
                    <span class="truncate flex-1">
                      {{ item?.eventStartTime ?? '2024-12-05 09:00' }} 至 {{ item?.eventEndTime ?? '2024-12-05 09:00' }}
                    </span>
                  </el-tooltip>
                </el-form-item>
              </el-col>
              <el-col :span="10" v-show="queryType !== '1' && queryType !== '2'">
                <el-form-item label="组织单位:">
                  <el-tooltip placement="top" :content="item.unitName ?? ''">
                    {{ item.unitName ?? '-' }}
                  </el-tooltip>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-show="queryType !== '1' && queryType !== '2'">
                <el-form-item label="报名时间:">
                  <el-tooltip placement="top" :content="`${item?.registrationTime ?? '-'} 至 ${item?.registrationDeadline ?? '-'}`">
                    {{ item?.registrationTime ?? '-' }} 至 {{ item?.registrationDeadline ?? '-' }}
                  </el-tooltip>
                </el-form-item>
              </el-col>
              <el-col v-if="['0', '1'].includes(queryType)" :span="24">
                <el-form-item label="考试时间:">
                  <el-tooltip placement="top" :content="`${item?.eventStartTime ?? '-'} 至 ${item?.eventEndTime ?? '-'}`">
                    {{ item?.eventStartTime ?? '-' }} 至 {{ item?.eventEndTime ?? '-' }}
                  </el-tooltip>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
          <div class="button_groups">
            <div class="activities_button_groups">
              <!-- 竞赛、定期考核 -->
              <el-button
                :type="!item.canRegister ? 'info' : 'primary'"
                round
                v-if="!!item.canRegister && queryType !== '2'"
                @click="() => handleSignUp(item)">
                {{ '报名' }}
              </el-button>
              <el-button v-show="queryType === '0'" round type="primary" @click="() => handleFlow(item)">
                {{ '竞赛详情' }}
              </el-button>
              <el-button v-show="queryType === '1' || queryType === '2'" round type="primary" @click="() => handleFlowPerAss(item)">
                {{ '考核详情' }}
              </el-button>
            </div>
            <!-- 培训考核 -->
            <template v-if="queryType === '2'">
              <el-button
                v-if="item.state === 'IN_PROGRESS'"
                :style="{ background: item.state !== 'IN_PROGRESS' ? '#efbf87' : '' }"
                :disabled="item.state !== 'IN_PROGRESS'"
                class="answer_button"
                @click="() => startPracticingProblems(item)">
                {{ '开始刷题' }}
              </el-button>
            </template>
            <template v-else>
              <div v-if="!item.answerTime" class="flex items-center gap-x-10px text-[12px]">
                <el-button
                  class="answer_button"
                  :style="{ background: !item.answeringQuestions ? '#efbf87' : '' }"
                  :disabled="!item.answeringQuestions"
                  @click="() => handleAnswer(item)">
                  {{ '开始答题' }}
                </el-button>
                <div class="mt-10px" v-if="queryType != '1' && item?.numberAnswers !== '0' && Number(item?.numberAnswers) - item?.answerRecord! > 0">
                  共 <span class="text-[red]">{{ item.numberAnswers }}</span
                  >次答题机会，剩余<span class="text-[red]">{{ Number(item?.numberAnswers) - item?.answerRecord! }}</span
                  >次可用
                </div>

                <!-- 答题记录不为0展示答题次数（2026-06-09） -->
                <div v-if="queryType == '1' && item.answerRecord != 0">
                  答题 <span class="text-[red]">{{ item?.answerRecord }}</span> 次
                </div>
              </div>
              <el-button class="answer_button_detail" v-else @click="() => detail(item)">
                {{ '查看结果' }}
              </el-button>
            </template>
          </div>
        </div>
      </template>
      <el-empty v-else description="暂无活动信息" />
    </div>
  </DefaultDialog>
  <ActivityQuiz ref="ActivityQuizRef" @init="cancelDialog" />
  <ActivityQuizDetailList ref="ActivityQuizListRef" />
  <ActivityConfigDetail ref="ActivityConfigDetailRef" />
  <ParticipantsDrawer ref="ParticipantsDrawerRef" />

  <!-- 培训考核--详情 -->
  <TrainingAssessmentDetails ref="trainingDetailsRef" />

  <PracticeProblems ref="practiceProblemsRef" />
</template>

<script lang="ts" setup>
import { queryTrainingActive } from '@/data/onlineLearningApi/trainingAssessment.js';
import {
  type TrainingActivityItem,
  type ActivityCardFormVo,
  type ActivityFormVo,
  type ActivityListVo,
  getMyActivityListApi,
  signUpActivityApi,
} from '@/data/onlineLearningApi/eventManagementApi.ts';
import TrainingAssessmentDetails from './trainingAssessmentDetails.vue';
import ActivityQuiz from './ActivityQuiz.vue';
import ActivityQuizDetailList from './ActivityQuizDetailList.vue';
import ActivityConfigDetail from '@/views/OnlineLearning/eventManagement/activityConfigDetail.vue';
import PracticeProblems from '@/views/OnlineLearning/trainingAssessment/component/practiceProblems.vue';
import ParticipantsDrawer from '@/views/OnlineLearning/perAss/participantsDrawer.vue';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import dayjs from 'dayjs';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());

const trainingDetailsRef = ref();
// dialog开关
const modelOpen = ref(false);
// 活动流程dialog开关
const flowDialog = ref(false);
// 答题板实例
const ActivityQuizRef = ref<InstanceType<typeof ActivityQuiz> | null>(null);
const ActivityQuizListRef = ref<InstanceType<typeof ActivityQuizDetailList> | null>(null);
const ActivityConfigDetailRef = ref<InstanceType<typeof ActivityConfigDetail> | null>(null);
// 考核详情实例
const ParticipantsDrawerRef = ref<InstanceType<typeof ParticipantsDrawer> | null>(null);
// 活动列表数据
const activitiesList = ref<ActivityCardFormVo[]>([]);

const practiceProblemsRef = ref();

const queryType = ref('0'); // 0竞赛/1定期考核/2培训考核
// 原有逻辑 + 新增培训考核选项
const activityTypeMap = ref([
  { label: '竞赛', value: '0' },
  { label: '定期考核', value: '1' },
  { label: '培训考核', value: '2' },
]);
// 原有Tab切换逻辑不变
const tabChange = () => {
  wrapLoading(async () => {
    activitiesList.value = [];
    getActivityList();
  });
};

// 获取活动列表
const getActivityList = () => {
  wrapLoading(async () => {
    if (queryType.value === '2') {
      queryTrainingActive({})
        .then((res) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const resAny: any = res;
          const rawList = resAny.data || [];
          activitiesList.value = rawList.map((item: TrainingActivityItem) => {
            return {
              activityName: item.name || '-',
              eventStartTime: dayjs(item.dateStart).format('YYYY-MM-DD HH:mm'),
              eventEndTime: dayjs(item.dateEnd).format('YYYY-MM-DD HH:mm'),
              ...item,
            };
          });
        })
        .catch(() => {
          cancelDialog();
        });
      return;
    } else {
      // 原有接口逻辑
      await getMyActivityListApi(queryType.value)
        .then((res) => {
          activitiesList.value = res?.data ?? [];
        })
        .catch(() => {
          cancelDialog();
        });
    }
  });
};

// 禁止滚动的方法：原有逻辑不变
const preventScroll = (e: WheelEvent) => {
  if (loading.value) e.preventDefault();
};

// 查看结果
const detail = (item: ActivityFormVo) => {
  ActivityQuizListRef.value?.getDetail(item.id ?? '', userIdentity.value?.id ?? '', queryType.value);
};
// 活动流程查看 - 竞赛详情
const handleFlow = (row: ActivityListVo) => {
  ActivityConfigDetailRef.value?.config(row);
};

// 活动流程查看 - 考核详情
const handleFlowPerAss = (row: ActivityListVo) => {
  if (queryType.value == '1') {
    ParticipantsDrawerRef.value?.config('detail', row);
  } else {
    trainingDetailsRef.value.showWindow(row);
  }
};

// 培训考核刷题
const startPracticingProblems = (item: ActivityCardFormVo) => {
  practiceProblemsRef.value?.open(item);
};

const handleAnswer = (row: ActivityFormVo) => {
  ActivityQuizRef.value?.actionAnswer(row?.id ?? '', 'answer', queryType.value);
};

// 报名事件
const handleSignUp = (active: ActivityFormVo) => {
  ElMessageBox.confirm(`是否确认报名参与本次“${active?.activityName ?? ''}”活动!`, { type: 'warning' }).then(async () => {
    await signUpActivityApi({ activityManagementId: active.id ?? '' }).then(() => {
      ElMessage.success('报名成功！');
      getActivityList();
    });
  });
};

// 活动列表dialog关闭事件
const cancelDialog = () => {
  activitiesList.value = [];
  flowDialog.value = false;
  modelOpen.value = false;
};

// 原有暴露方法不变
defineExpose({
  open: () => {
    modelOpen.value = true;
    getActivityList();
  },
});
</script>

<style scoped lang="scss">
.list_box {
  height: 70vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 16px 8px;

  .card_box {
    background: linear-gradient(to bottom, #f2f8ff, #fefefe);
    padding: 24px;
    border-radius: 12px;
  }

  &::-webkit-scrollbar {
    display: none;
  }
  scrollbar-width: none;
}

.title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 16px;
  line-height: 1.4;
}

:deep(.el-form .el-form-item) {
  margin-bottom: 16px !important;
}

:deep(.el-form .el-form-item__label) {
  font-weight: 500;
  color: #606266;
  line-height: 32px;
  padding-right: 8px;
}

:deep(.el-form .el-form-item__content) {
  line-height: 32px;
}

.button_groups {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding-top: 10px;

  :deep(.el-button) {
    height: 34px;
  }
}

.activities_button_groups {
  display: flex;
  align-items: center;
  gap: 12px;
}

.answer_button {
  font-size: 14px;
  color: #fff;
  background-color: #ffa843;
  padding: 8px 18px;
  border-radius: 20px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  height: 34px;
  line-height: 20px;

  &:hover {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.answer_button_detail {
  font-size: 14px;
  color: #fff;
  background-color: #909399;
  padding: 8px 18px;
  border-radius: 20px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  height: 34px;
  line-height: 20px;

  &:hover {
    opacity: 0.9;
  }
}

.button_groups > div {
  font-size: 12px;
  color: #606266;
  line-height: 36px;
  white-space: nowrap;
  // margin-left: 8px;
}

:deep(.el-form .el-form__body) {
  background-color: transparent;
}

:deep(.customTabs) {
  margin-bottom: 16px;

  .el-tabs__item {
    padding: 0 20px !important;
    font-size: 14px;
    height: 40px;
    line-height: 40px;
  }

  .el-tabs__nav-wrap::after {
    height: 1px;
    background-color: #e4e7ed;
  }
}

.truncate {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
  line-height: 32px;
}

:deep(.el-row) {
  margin: 0;
}

:deep(.el-col) {
  padding: 0 8px;
}
</style>
