<template>
  <DrawerDialog v-model="modelOpen" size="90%" destroy-on-close :title="actionType === 'answer' ? '在线答题' : '答题详情'" :before-close="leavePage">
    <div v-loading="loading" class="overflow-hidden w-full h-full">
      <div class="exam-container">
        <!-- 头部信息 -->
        <div class="exam-header">
          <el-tooltip class="box-item" :content="hint" effect="dark" placement="top-start">
            <div class="exam-header-text">{{ hint }}</div>
          </el-tooltip>

          <div class="exam-header-action" v-if="actionType !== 'detail'">
            <div class="alarm_clock_box">
              <el-image class="w-40px h-40px" :src="alarmClock" alt="测验倒计时" />
              <div class="alarm_clock" v-if="startTimeOut">
                <div style="display: flex; align-items: center; color: #ff2f2f">{{ '超时时间剩余：' }}</div>
                <el-countdown
                  value-style="color: #ff2f2f"
                  format="HH:mm:ss"
                  :value="startTimeOut ? maxTimeout : undefined"
                  @change="handleTimeOutChange" />
              </div>
              <div class="alarm_clock" v-else>
                <div style="display: flex; align-items: center">{{ '本次答题剩余：' }}</div>
                <el-countdown format="HH:mm:ss" :value="maxTime ?? undefined" @change="handleTimeChange" />
              </div>
            </div>
            <el-button class="exam-button" @click="handleFinish">{{ '交卷' }}</el-button>
          </div>
          <div class="exam-header-action" v-else>
            <div class="alarm_score_box blue_coin_box" v-if="testDetail?.configuration === true">
              <div class="alarm_score_image">
                <el-image :src="landunbi" alt="奖励蓝盾币" style="width: 20px; height: 20px" />
              </div>
              <div class="alarm_score">
                奖励蓝盾币<span style="padding: 0 5px; color: #ffaa06; font-size: 15px">{{ testDetail?.money || 0 }}</span>
                <svg viewBox="0 0 1024 1024" width="14" height="14" style="cursor: help" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fill="currentColor"
                    d="M512 64a448 448 0 1 1 0 896 448 448 0 0 1 0-896zm0 832a384 384 0 0 0 0-768 384 384 0 0 0 0 768zm48-176a48 48 0 1 1-96 0 48 48 0 0 1 96 0zm-48-464a176 176 0 0 1 73.28 333.12c-34.816 18.752-41.28 22.592-41.28 42.88V608a32 32 0 1 1-64 0v-32c0-43.2 21.056-52.544 56.128-71.488A112 112 0 1 0 432 416a32 32 0 1 1-64 0 176 176 0 0 1 144-160z"></path>
                </svg>
              </div>
              <!-- 蓝盾币奖励 弹窗 -->
              <div class="blue_coin_popup">
                <div class="popup_item">练习编号：{{ testDetail?.assessmentNumber || '-' }}</div>
                <div class="popup_item">交易编号：{{ testDetail?.transactionNumber || '-' }}</div>
                <div class="popup_item">答对：{{ testDetail?.correctNum || 0 }}</div>
                <div class="popup_item">答错：{{ testDetail?.answerIncorrectly || 0 }}</div>
                <div class="popup_item">奖励蓝盾币：{{ testDetail?.money || 0 }}</div>
                <div class="popup_item">发放状态：{{ testDetail?.distributionStatus == 1 ? '已发' : '未发' }}</div>
              </div>
            </div>
            <div class="alarm_score_box">
              <div class="alarm_score_image">
                <el-image :src="score" alt="测验倒计时" style="width: 20px; height: 20px" />
              </div>
              <div class="alarm_score">
                得分<span style="padding: 0 5px; color: #31e3a3">{{ testDetail?.result || 0 }}</span>
              </div>
            </div>
            <div class="alarm_clock_box">
              <div style="width: 40px; height: 40px">
                <el-image :src="alarmClock" alt="测验倒计时" />
              </div>
              <div class="alarm_clock">
                本次答题共耗时：<span class="time">{{ timeLog.minutes || 0 }}</span
                >分钟<span class="time">{{ timeLog.seconds || 0 }}</span
                >秒
              </div>
            </div>
          </div>
        </div>

        <!-- 进度条 -->
        <div class="progress-section">
          <div class="questionNum">
            {{ '共计' }} <span>{{ questionsList.length }}</span
            >{{ '题' }}
          </div>
          <div class="question_Index" ref="progressSectionRef">
            <!-- isRight 是true 是答对了 false 是答错了就显示红色背景色  -->
            <div
              v-for="(item, index) in questionsList"
              :key="item?.id"
              class="progress-item"
              :class="{
                active: currentQuestionIndex === index,
                question_select: Object.keys(answerObject).includes(String(item?.id)),
                question_wrong: item?.isRight === false && actionType == 'detail',
              }"
              @click="goToQuestion(index)">
              {{ index + 1 }}
            </div>
          </div>
        </div>
        <!-- 题目展示 -->
        <div
          class="question-section"
          v-if="questionsList.length"
          :class="{ 'case-question-layout': currentQuestion.questionType === 'CASE_STUDY_QUESTION' }">
          <div class="question-section-header">
            <div style="padding: 0 50px 0 0">
              <h3>
                <span>{{ `【${QUESTION_CONFIG_TYPE[currentQuestion.questionType || '']}】` }}</span
                ><span>{{ `（${currentQuestion.score}分）` }}</span> {{ currentQuestion?.describetion || '' }}
              </h3>
            </div>
            <!-- 导航按钮 -->
            <div class="navigation">
              <el-button class="navigation-button" :disabled="currentQuestionIndex === 0" @click="() => goToQuestion(currentQuestionIndex - 1)">
                上一题
              </el-button>
              <el-button
                class="navigation-button"
                :disabled="currentQuestionIndex === questionsList?.length - 1"
                @click="() => goToQuestion(currentQuestionIndex + 1)">
                下一题
              </el-button>
            </div>
          </div>
          <div v-if="currentQuestion.questionType !== 'CASE_STUDY_QUESTION'" class="question_box">
            <div
              v-if="currentQuestionFiles.length"
              :class="[
                'question-image-box',
                'overflow-y-auto',
                'flex-1',
                `grid-${currentQuestionFiles.length > 9 ? 9 : currentQuestionFiles.length}`,
              ]">
              <div v-for="(image, index) in currentQuestionFiles" :key="getFileKey(image, index)" class="question-image-item">
                <div v-if="isMp4File(getFilePath(image))" class="video-wrapper" @click="() => handleViewVideo(getFilePath(image))">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFilePath(image)) || ''"
                  :preview-src-list="getPreviewList(currentQuestionFiles)"
                  :initial-index="getPreviewIndex(image, currentQuestionFiles)"
                  alt="题目相关图片" />
              </div>
            </div>
            <div class="options">
              <div
                v-for="(option, index) in currentQuestion?.answer || []"
                :key="index"
                class="option"
                :class="{
                  selected: option.selected,
                }"
                @click="selectOption(option, currentQuestion?.questionType || '')">
                <span>{{ `${option?.number || ''}、`.toUpperCase() }}</span>
                <span>{{ option.content }}</span>
              </div>
            </div>
          </div>
          <template v-else>
            <!-- 案例题图片区域：固定在顶部，不随答题区域滚动 -->
            <div
              v-if="currentQuestionFiles.length"
              :class="[
                'question-image-box',
                'case-image-box',
                'overflow-y-auto',
                'flex-shrink-0',
                `grid-${currentQuestionFiles.length > 9 ? 9 : currentQuestionFiles.length}`,
              ]"
              style="margin-bottom: 20px">
              <div v-for="(image, index) in currentQuestionFiles" :key="getFileKey(image, index)" class="question-image-item">
                <div v-if="isMp4File(getFilePath(image))" class="video-wrapper" @click="() => handleViewVideo(getFilePath(image))">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFilePath(image)) || ''"
                  :preview-src-list="getPreviewList(currentQuestionFiles)"
                  :initial-index="getPreviewIndex(image, currentQuestionFiles)"
                  alt="题目相关图片" />
              </div>
            </div>

            <!-- 案例题答题与解析区域：超出部分可上下滚动 -->
            <div class="case-content-scroll flex-1 overflow-y-auto min-h-0 pr-10px">
              <CaseQuestionAnswer
                ref="caseQuestionAnswerRef"
                @update-answer-obj="handleAnswerCase"
                :list="currentQuestion.sysActivityStudyQuestionBos ?? []"
                :readonly="actionType === 'detail'" />

              <!-- 案例题的详情/解析区域 -->
              <div
                v-if="actionType === 'detail' && (currentQuestion?.parse?.length || currentQuestion?.parseFiles?.length)"
                class="parse-info-block-case mt-20px">
                <div v-if="currentQuestion?.parse?.length" class="detail_analysis px-0">
                  <span>{{ '答案解析：' }}</span>
                  <span>{{ currentQuestion?.parse }}</span>
                </div>
                <div v-if="currentQuestion?.parseFiles?.length" class="parse-file-list px-0">
                  <el-image
                    v-for="image in currentQuestion.parseFiles"
                    :key="image.id"
                    class="parse-file-image"
                    :src="defile(image.filePath) || ''"
                    :preview-src-list="getParseFilePreviewList(currentQuestion.parseFiles)"
                    :initial-index="getParseFilePreviewIndex(image, currentQuestion.parseFiles)"
                    fit="cover"
                    alt="答案解析图片" />
                </div>
              </div>
            </div>
          </template>

          <!-- 正常题目的详情与解析区域 -->
          <div v-if="actionType === 'detail' && currentQuestion.questionType !== 'CASE_STUDY_QUESTION'" class="note" style="display: flex">
            <div
              style="margin-right: 10px"
              v-if="
                !(
                  intersection([...(Answer.selected || [])], [...(Answer?.correct || [])])?.length === Answer.correct?.length &&
                  Answer.selected?.length === Answer.correct?.length
                ) && Answer.selected?.length
              ">
              <span style="color: red; font-weight: 700">{{ '错误,您的答案为：' }}</span>
              <span style="margin-left: 5px">{{ Answer?.selected?.join('、') || '' }}</span>
            </div>
            <div>
              <span style="color: red">{{ '正确答案:' }}</span>
              <span style="margin-left: 5px">{{ Answer?.correct?.join('、') || '' }}</span>
            </div>
          </div>
          <div
            v-if="
              actionType === 'detail' &&
              currentQuestion.questionType !== 'CASE_STUDY_QUESTION' &&
              (currentQuestion?.parse?.length || currentQuestion?.parseFiles?.length)
            "
            class="parse-info-block">
            <div v-if="currentQuestion?.parse?.length" class="detail_analysis">
              <span>{{ '答案解析：' }}</span>
              <span>{{ currentQuestion?.parse }}</span>
            </div>
            <div v-if="currentQuestion?.parseFiles?.length" class="parse-file-list">
              <!-- 后端返回 parseFiles 用于回显答案解析图片。 -->
              <el-image
                v-for="image in currentQuestion.parseFiles"
                :key="image.id"
                class="parse-file-image"
                :src="defile(image.filePath) || ''"
                :preview-src-list="getParseFilePreviewList(currentQuestion.parseFiles)"
                :initial-index="getParseFilePreviewIndex(image, currentQuestion.parseFiles)"
                fit="cover"
                alt="答案解析图片" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </DrawerDialog>

  <!-- 答题详情页 -->
  <AnswerDetails @close="closePage" :data-id="testDetail.id" ref="answerDetailsRef" />
  <!-- 视频播放弹框 -->
  <el-dialog
    title="播放视频"
    v-model="videoDialog"
    width="50%"
    destroy-on-close
    :before-close="
      () => {
        videoDialog = false;
        videoDialogUrl = '';
      }
    ">
    <video style="height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl)" />
  </el-dialog>

  <!-- 自动交卷提示弹框 -->
  <el-dialog
    title="提示"
    v-model="autoSubmitDialogVisible"
    width="400px"
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    align-center>
    <div style="text-align: center; font-size: 16px; padding: 10px 0">
      您已有一段时间未操作，系统将在 <span style="color: #ff4d4f; font-weight: bold; font-size: 20px">{{ autoSubmitCountdown }}</span> 秒后自动交卷。
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button type="primary" @click="cancelAutoSubmit">继续答题</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import alarmClock from '@/assets/images/alarmClock.png';
import score from '@/assets/images/score.svg?url';
import landunbi from '@/assets/images/landunbi.svg?url';
import { defile } from '@/utils/jsencrypt';
import {
  getStudyPersonalAnswerDetailApi,
  questionTopAnswer,
  questionTopDetail,
  regularlyDetailsInfo,
  questionTopSubmit,
  regularlySubmission,
  ActivityAnswerDetailVo,
} from '@/data/onlineLearningApi/eventManagementApi.ts';
import { dayjs, ElMessage, ElMessageBox } from 'element-plus';
import type { answerObj, answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';

import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import CaseQuestionAnswer from './caseQuestionAnswer.vue';
import { useLoading } from '@/composables/useLoading';
import { computed, h, onMounted, onUnmounted, ref, watch, nextTick } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { intersection } from 'remeda';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import AnswerDetails from '@/components/biz/AnswerDetails.vue';
import { sortBy } from 'lodash';

const emits = defineEmits(['init']);
const { loading, wrapLoading } = useLoading();
const modelOpen = ref(false);

const answerDetailsRef = ref();
// 操作类型
const actionType = ref('');
// 定义当前题目索引
const currentQuestionIndex = ref(0);
// 答案列表
const answerObject = ref<Record<string, string | Array<string>>>({});
// 当前题目------正确答案、选择选项
const Answer = ref<answerObj>({
  correct: undefined,
  selected: undefined,
});
const caseQuestionAnswerRef = ref<InstanceType<typeof CaseQuestionAnswer> | null>(null);
// 题目数据
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const questionsList = ref<Array<any>>([]);
// 滚动实例
const progressSectionRef = ref();
// 测验时间限制
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const maxTime = ref<any>('');
// 最大超时时间限制
const maxTimeout = ref();
// 测验开始时间
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const startTime = ref<any>('');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const testDetail = ref<any>({});
// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');
// 详情---测试用时时间
const timeLog = ref<{ minutes?: string; seconds?: string }>({});
const timeoutNotified = new Set();
const notifiedTimes = new Set(); // 用于记录已经提醒过的时间点
const startTimeOut = ref(false);
// 提示信息
const hint = computed(() => {
  const {
    judgeSorce = 0,
    singleSorce = 0,
    multipleSorce = 0,
    resourceSorce = 0,
    caseStudyQuestionNumber = 0,
    caseStudyQuestionSorce = 0,
  } = testDetail.value;
  const allSucre = judgeSorce + singleSorce + multipleSorce + resourceSorce + caseStudyQuestionSorce;
  let msg =
    tabQueryType.value == 'autoStudy'
      ? `总分值${allSucre ?? 0}分,单选题共${testDetail.value?.singleNum ?? 0}题占比${testDetail.value?.singleSorce ?? 0}分;判断题共${testDetail.value?.judgeNum ?? 0}题,占比${testDetail.value?.judgeSorce ?? 0}分;多选题共${testDetail.value?.multipleNum ?? 0}题,占比${testDetail.value?.multipleSorce ?? 0}分`
      : `总分值${allSucre ?? 0}分,单选题共${testDetail.value?.singleNum ?? 0}题占比${testDetail.value?.singleSorce ?? 0}分;判断题共${testDetail.value?.judgeNum ?? 0}题,占比${testDetail.value?.judgeSorce ?? 0}分;多选题共${testDetail.value?.multipleNum ?? 0}题,占比${testDetail.value?.multipleSorce ?? 0}分,看图/视频答题${testDetail.value?.resourceNum ?? 0}题,占比${testDetail.value?.resourceSorce ?? 0}分;案例题共${caseStudyQuestionNumber ?? 0}题,占比${caseStudyQuestionSorce ?? 0}分;`;
  return msg;
});
// 在线练习 - 活动列表tab类型
const tabQueryType = ref('');

// --- 自动交卷/无操作提示相关逻辑 ---
const autoSubmitDialogVisible = ref(false);
const autoSubmitCountdown = ref(30);
let inactivityTimer: ReturnType<typeof setTimeout> | null = null;
let countdownTimer: ReturnType<typeof setInterval> | null = null;

// 清除所有自动交卷相关的定时器
const clearInactivityTimers = () => {
  if (inactivityTimer) {
    clearTimeout(inactivityTimer);
    inactivityTimer = null;
  }
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
};

// 获取当前考试剩余时间（秒）
const getRemainingExamSeconds = (): number => {
  if (startTimeOut.value) {
    if (!maxTimeout.value) return 30;
    return Math.floor((maxTimeout.value - Date.now()) / 1000);
  } else {
    if (!maxTime.value) return 30;
    return Math.floor((maxTime.value - Date.now()) / 1000);
  }
};

// 开启 1 分钟无操作倒计时
const startInactivityTimer = () => {
  clearInactivityTimers();
  if (actionType.value !== 'answer' || !modelOpen.value) return;

  inactivityTimer = setTimeout(() => {
    const remainingSeconds = getRemainingExamSeconds();
    if (remainingSeconds <= 0) {
      // 考试总时长已用完，交由主计时器处理
      return;
    }

    autoSubmitDialogVisible.value = true;
    autoSubmitCountdown.value = Math.min(30, remainingSeconds);

    countdownTimer = setInterval(() => {
      autoSubmitCountdown.value--;
      if (autoSubmitCountdown.value <= 0) {
        clearInactivityTimers();
        autoSubmitDialogVisible.value = false;
        handleSubmit();
      }
    }, 1000);
  }, 60000); // 1 分钟
};

// 重置无操作倒计时
const resetInactivityTimer = () => {
  if (autoSubmitDialogVisible.value) {
    autoSubmitDialogVisible.value = false;
  }
  startInactivityTimer();
};

// 继续答题
const cancelAutoSubmit = () => {
  autoSubmitDialogVisible.value = false;
  startInactivityTimer();
};

// 监听弹窗开启状态和操作类型
watch(
  [modelOpen, actionType],
  ([newModelOpen, newActionType]) => {
    if (newModelOpen && newActionType === 'answer') {
      startInactivityTimer();
    } else {
      clearInactivityTimers();
      autoSubmitDialogVisible.value = false;
    }
  },
  { immediate: true }
);

onMounted(() => {
  handleCancel();
  window.addEventListener('beforeunload', handleBeforeUnload);
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleBeforeUnload(event: any) {
  if (modelOpen.value) event.preventDefault();
}

// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
  clearInactivityTimers();
});

// 答题板开启事件
const handelAnswerInit = (id: string, type: 'answer' | 'detail') => {
  wrapLoading(async () => {
    if (type === 'answer' && id) {
      await questionTopAnswer(id)
        .then((res) => {
          const { sysActivityRuleConfigurationVo, sysActivityTopicManVo, ...other } = res.data;
          testDetail.value = {
            ...sysActivityRuleConfigurationVo,
            ...sysActivityTopicManVo,
            activityTopicId: res.data?.sysActivityTopicManVo?.id ?? '',
            ...other,
          };
          // 定期考核需换新字段
          questionsList.value =
            tabQueryType.value && tabQueryType.value == '1'
              ? (res?.data?.regularlyActivityQuestionVosList ?? [])
              : (res?.data?.sysActivityQuestionVosList ?? []);
          startTime.value = new Date().valueOf();
          maxTime.value = startTime.value + 1000 * ((res?.data?.sysActivityRuleConfigurationVo?.answeringTime ?? 0) * 60);
          maxTimeout.value = maxTime.value + testDetail.value.maxOutTime * 60 * 1000;
        })
        .catch(() => {
          handleCancel();
        })
        .finally(() => {});
    } else if (type === 'detail') {
      try {
        let res;
        if (tabQueryType.value == 'autoStudy') {
          res = await getStudyPersonalAnswerDetailApi(id);
        } else {
          // 详情 定期考核/自主学习需换口
          res = tabQueryType.value == '1' ? await regularlyDetailsInfo(id) : await questionTopDetail(id);
        }
        createAnswerDetail(res.data || {});
      } catch (error) {
        console.error(error);
        handleCancel();
      }
    }
  });
};
//构建答题详情
function createAnswerDetail(data: ActivityAnswerDetailVo) {
  testDetail.value = data;
  questionsList.value =
    tabQueryType.value == '1' || tabQueryType.value == 'autoStudy' ? data?.soQuestionVos || [] : data?.sysActivityQuestionVos || [];
  if (tabQueryType.value == 'autoStudy') {
    questionsList.value = createStudyMaterialsQuestionList(data);
  }
  const startTime = dayjs(data?.startTime).valueOf();
  const endTime = dayjs(data?.endTime).valueOf();
  // 计算时间差（以毫秒为单位）
  let differenceMs = endTime - startTime;
  // 将时间差转换为分钟和秒
  let minutes = Math.floor(differenceMs / 60000); // 每分钟有60000毫秒
  let seconds = Math.floor((differenceMs % 60000) / 1000); // 剩余的毫秒转换成秒
  timeLog.value = { minutes: String(minutes || ''), seconds: String(seconds) };
}

function getQuestionKey(item: Record<string, unknown> = {}) {
  return String(item.questionId || item.id || item.soQuestionId || item.questionBankId || item.activityTopicId || '');
}

function getAnswerCardList(data: ActivityAnswerDetailVo & { answerCard?: unknown[] }) {
  return Array.isArray(data?.answerCard) ? data.answerCard : [];
}

type StudyMaterialsAnswerCard = {
  id?: string | number;
  questionId?: string | number;
  soQuestionId?: string | number;
  questionBankId?: string | number;
  activityTopicId?: string | number;
  number?: Array<string | number> | string | number;
  numbers?: Array<string | number> | string | number;
  answer?: Array<string | number> | string | number;
  answers?: Array<string | number> | string | number;
  answerCard?: StudyMaterialsAnswerCard[];
};

type StudyMaterialsQuestion = NonNullable<ActivityAnswerDetailVo['soQuestionVos']>[number] & {
  type?: string;
  title?: string;
  description?: string;
  answer?: QuestionListAnswerItem[];
  questionStudyQuestionBos?: StudyMaterialsQuestion[];
  sysActivityStudyQuestionBos?: StudyMaterialsQuestion[];
};

function getSelectedNumbers(card: StudyMaterialsAnswerCard = {}) {
  const numbers = card.number || card.numbers || card.answer || card.answers;
  return (Array.isArray(numbers) ? numbers : numbers ? [numbers] : []).map((item) => String(item).toUpperCase());
}

function syncAnswerSelected(question: StudyMaterialsQuestion, selectedNumbers: string[]) {
  if (!Array.isArray(question.answer)) return question;
  const selectedSet = new Set(selectedNumbers);
  question.answer = question.answer.map((option: QuestionListAnswerItem) => ({
    ...option,
    selected: selectedSet.has(String(option.number || '').toUpperCase()),
  }));
  return question;
}

function syncCaseAnswerSelected(question: StudyMaterialsQuestion, cardList: StudyMaterialsAnswerCard[]) {
  const children = question.sysActivityStudyQuestionBos || question.questionStudyQuestionBos || [];
  if (!Array.isArray(children) || !children.length) return question;

  const cardMap = new Map(cardList.map((card) => [getQuestionKey(card), card]));
  question.sysActivityStudyQuestionBos = children.map((child) => {
    const card = cardMap.get(getQuestionKey(child));
    return card ? syncAnswerSelected({ ...child }, getSelectedNumbers(card)) : child;
  });
  return question;
}

function normalizeStudyMaterialsQuestion(question: StudyMaterialsQuestion, card: StudyMaterialsAnswerCard = {}) {
  const nextQuestion = {
    ...question,
    questionType: question.questionType || question.type,
    describetion: question.describetion || question.description || question.title,
  };
  const answerCard = Array.isArray(card?.answerCard) ? card.answerCard : [];

  if (nextQuestion.questionType === 'CASE_STUDY_QUESTION') return syncCaseAnswerSelected(nextQuestion, answerCard);
  return syncAnswerSelected(nextQuestion, answerCard.length ? getSelectedNumbers(answerCard[0]) : getSelectedNumbers(card));
}

function createStudyMaterialsQuestionList(data: ActivityAnswerDetailVo & { answerCard?: unknown[] }) {
  const questions = data?.soQuestionVos || [];
  const answerCardList = getAnswerCardList(data) as StudyMaterialsAnswerCard[];
  if (!answerCardList.length) return questions.map((item) => normalizeStudyMaterialsQuestion(item));

  const questionMap = new Map<string, StudyMaterialsQuestion>();
  questions.forEach((question) => {
    const key = getQuestionKey(question);
    if (key) questionMap.set(key, question);
  });

  const usedKeys = new Set<string>();
  const orderedQuestions = answerCardList
    .map((card) => {
      const key = getQuestionKey(card);
      const question = questionMap.get(key);
      if (!question) return null;
      usedKeys.add(key);
      return normalizeStudyMaterialsQuestion(question, card);
    })
    .filter(Boolean);

  const restQuestions = questions.filter((question) => !usedKeys.has(getQuestionKey(question))).map((item) => normalizeStudyMaterialsQuestion(item));
  return [...orderedQuestions, ...restQuestions];
}
const handleCancel = () => {
  ElMessageBox.close();
  modelOpen.value = false;
  actionType.value = '';
  questionsList.value = [];
  maxTime.value = null;
  answerObject.value = {};
  currentQuestionIndex.value = 0;
  Answer.value = {};
  startTimeOut.value = false;
  maxTimeout.value = null;
  timeoutNotified.clear();
  notifiedTimes.clear();
  clearInactivityTimers();
  autoSubmitDialogVisible.value = false;
};

// 异常离开提示
const leavePage = () => {
  if (actionType.value !== 'detail' && modelOpen.value) {
    ElMessageBox.confirm('离开此页面将自动提交测验结果，确定要退出吗？', { type: 'warning' }).then(() => handleFinish());
  } else {
    handleCancel();
  }
};

// 退出答题
const closePage = () => {
  handleCancel();
};

// 测验提交事件
const handleFinish = async () => {
  const questionLength = questionsList.value.length || 0;
  let list = Object.values(answerObject.value).filter((item) => item.length > 0);
  const answerLength = list.length;
  ElMessageBox.confirm(
    h('p', [
      h('span', '当前问题总数'),
      h('span', { style: { color: '#09a7ff', fontSize: '16px', padding: '0 3px' } }, questionLength),
      h('span', '题，已答'),
      h('span', { style: { color: '#09a7ff', fontSize: '16px', padding: '0 3px' } }, answerLength),
      h('span', '题，未答'),
      h('span', { style: { color: '#e15a5a', fontSize: '20px', fontWeight: 'bold', padding: '0 3px' } }, questionLength - answerLength),
      h('span', '题，是否确认提交。'),
    ]),
    {
      title: '结束答题',
      confirmButtonText: '交卷',
      cancelButtonText: '继续答题',
      center: true,
    }
  ).then(async () => {
    handleSubmit();
  });
};

const handleAnswerCase = (data: Record<string, string | Array<string>>) => {
  resetInactivityTimer();
  const questionNum = currentQuestion.value.sysActivityStudyQuestionBos?.length;
  if (questionNum === Object.keys(data)?.length) {
    answerObject.value[currentQuestion.value.id ?? ''] = Object.values(data).flat();
  } else {
    delete answerObject.value[currentQuestion.value.id ?? ''];
  }
};

// 超时
async function handleTimeOutChange(time: number) {
  if (!questionsList.value?.length || !maxTimeout.value) return;
  switch (true) {
    case time >= 1000 * 60 - 500 && time <= 1000 * 60 + 500:
      if (!timeoutNotified.has(1)) {
        ElMessage.warning(`请注意，本次答题将于“${(time / 1000).toFixed(0)}秒”后结束！`);
        timeoutNotified.add(1);
      }
      break;
    case time <= 0:
      if (!timeoutNotified.has(0)) {
        timeoutNotified.add(0);
        handleSubmit(maxTimeout.value ?? 0);
      }
      break;
  }
}

const handleTimeChange = async (time: number) => {
  if (!questionsList.value?.length || !maxTime.value) return;
  switch (true) {
    case time >= 1000 * 60 - 500 && time <= 1000 * 60 + 500:
      if (!notifiedTimes.has(1)) {
        ElMessage.warning(`请注意，本次答题将于“${(time / 1000).toFixed(0)}秒”后结束！`);
        notifiedTimes.add(1);
      }
      break;
    case time <= 0:
      if (!notifiedTimes.has(0)) {
        // 不允许超时----自动提交
        if (testDetail.value.setDuration === '0') {
          notifiedTimes.add(0);
          handleSubmit(maxTime.value ?? null);
        } else {
          startTimeOut.value = true;
          // 允许超时
          ElMessageBox.confirm(`本次答题时间已结束，但最长支持超时答题 ${testDetail.value.maxOutTime} 分钟，是否继续答题！`, {
            confirmButtonText: '交卷',
            cancelButtonText: '继续答题',
            type: 'warning',
          }).then(async () => {
            // 交卷
            notifiedTimes.add(0);
            handleSubmit(maxTime.value ?? 0);
          });
        }
      }
      break;
  }
};

// 交卷事件
const handleSubmit = (customTime?: number) => {
  clearInactivityTimers();
  autoSubmitDialogVisible.value = false;
  wrapLoading(async () => {
    try {
      const last = customTime ?? Date.now();
      const params = {
        ...testDetail.value,
        startTime: startTime.value || '',
        endTime: last || '',
        questions: questionsList.value || [],
        id: testDetail.value?.id || '',
        activityManagementId: testDetail.value?.activityManagementId ?? '',
      };
      // 定期考核 使用新交卷接口
      const res = tabQueryType.value == '1' ? await regularlySubmission(params) : await questionTopSubmit(params);
      // console.log('handleSubmit res ===>', res);
      if (res?.data?.code === 200) {
        ElMessage.success('提交答题成功');
        if (answerDetailsRef.value && testDetail.value?.id) {
          answerDetailsRef.value.open({
            dataId: res?.data?.data,
            type: tabQueryType.value == '0' ? 'activity' : 'assessment',
          });
        }
      } else {
        ElMessage.error('提交失败');
      }
    } catch (error) {
      console.error(error);
      ElMessage.error('提交失败');
    } finally {
      // handleCancel();
      emits('init');
    }
  });
};
// 离开当前页面事件
onBeforeRouteLeave(async (_to, from, next) => {
  if (from.path === '/knowledgeContest/onlineQuiz' && modelOpen.value) {
    ElMessageBox.confirm('离开此页面将自动提交测验结果，确定要退出吗？', { type: 'warning' })
      .then(() => {
        next();
      })
      .catch(() => {
        return;
      });
  } else next();
});

const currentQuestion = computed(() => {
  const obj = questionsList.value?.[currentQuestionIndex.value || 0] || {};
  if (tabQueryType.value && tabQueryType.value == '1') {
    // 定期考核 题干 使用新字段
    obj.describetion = obj.description;
  }
  return obj;
});

type QuestionFileLike = {
  id?: string | number;
  ossId?: string | number;
  filePath?: string;
  fileUrl?: string;
  url?: string;
};

const getQuestionFiles = (question: answerQuestionListItem = {}) => {
  // 不同答题/详情接口返回的附件字段不完全一致，这里统一成页面可渲染的文件列表。
  if (question.sysFiles?.length) return question.sysFiles;
  if (question.questionFile?.length) return question.questionFile;
  const files = (question as answerQuestionListItem & { files?: QuestionFileLike[] }).files;
  return files?.length ? files : [];
};

const currentQuestionFiles = computed(() => getQuestionFiles(currentQuestion.value));

// 兼容 sysFiles.filePath、questionFile.fileUrl 以及题库 files.url 等字段。
const getFilePath = (file: QuestionFileLike) => file.filePath || file.fileUrl || file.url || '';

const getFileKey = (file: QuestionFileLike, index: number) => (file.id ?? file.ossId ?? getFilePath(file)) || index;

const getParseFilePreviewList = (files: answerQuestionListItem['parseFiles'] = []) => files.map((item) => defile(item.filePath)).filter(Boolean);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getParseFilePreviewIndex(image: any, files: answerQuestionListItem['parseFiles'] = []) {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
}

const getPreviewList = (files: QuestionFileLike[] = []) => {
  return files
    .filter((item) => !isMp4File(getFilePath(item)))
    .map((item) => defile(getFilePath(item)))
    .filter(Boolean);
};

function getPreviewIndex(image: QuestionFileLike, files: QuestionFileLike[] = []) {
  const previewList = getPreviewList(files);
  const url = defile(getFilePath(image));
  return previewList.indexOf(url);
}

// 辅助函数：获取正确的答案列表
function getCorrectAnswers(obj: answerQuestionListItem) {
  return sortBy(
    (obj?.answer || [])
      .filter((item: QuestionListAnswerItem) => item.correct)
      .map((item: QuestionListAnswerItem) => (item.number || '').toUpperCase())
  );
}

// 辅助函数：获取选中的答案列表
function getSelectedAnswers(obj: answerQuestionListItem) {
  return sortBy(
    (obj?.answer || [])
      .filter((item: QuestionListAnswerItem) => item.selected)
      .map((item: QuestionListAnswerItem) => (item.number || '').toUpperCase())
  );
}

// 辅助函数：判断文件类型是否为 mp4
function isMp4File(url: string) {
  const data = defile(url || '').split('.');
  return data[data.length - 1] === 'mp4';
}

// 监听当前题目变化
watch(
  currentQuestion,
  (newQuestion) => {
    if (newQuestion) {
      caseQuestionAnswerRef.value?.clearData();
      // 更新 Answer 响应式数据
      Answer.value = {
        correct: getCorrectAnswers(newQuestion),
        selected: getSelectedAnswers(newQuestion),
      };
      // 更新 fileFlag 属性
      newQuestion.fileFlag = isMp4File(newQuestion?.url || '');
    }
  },
  { immediate: true }
);

// 选择选项
const selectOption = (option: QuestionListAnswerItem, questionType: string) => {
  if (actionType.value === 'detail') return;
  resetInactivityTimer();
  switch (questionType) {
    case 'RESOURCE':
    case 'MULTIPLE': {
      const data = JSON.parse(JSON.stringify([...(answerObject.value[currentQuestion.value?.id || ''] || [])])) as Array<string>;
      if (data?.includes(option?.number || '')) {
        const newData = data.filter((item) => item !== option?.number);
        if (newData?.length) {
          answerObject.value[currentQuestion.value?.id || ''] = data.filter((item) => item !== option?.number);
        } else {
          delete answerObject.value[currentQuestion.value?.id || ''];
        }
      } else if (option?.number) {
        data.push(option?.number);
        answerObject.value[currentQuestion.value?.id || ''] = data;
      }
      questionsList.value.forEach((item) => {
        if (item?.id === currentQuestion.value?.id) {
          item.answer?.forEach((item: QuestionListAnswerItem) => {
            if (item?.number === option?.number) item.selected = !item?.selected;
          });
        }
      });
      break;
    }
    default:
      answerObject.value[currentQuestion.value?.id || ''] = option?.number || '';
      questionsList.value.forEach((item) => {
        if (item?.id === currentQuestion.value?.id) {
          item.answer?.forEach((item: QuestionListAnswerItem) => {
            if (item?.number === option?.number) {
              item.selected = true;
            } else item.selected = false;
          });
        }
      });
      if (currentQuestionIndex.value !== questionsList.value.length - 1) goToQuestion(currentQuestionIndex.value + 1);
      break;
  }
};

// 滚动到中间位置
const scrollToMiddle = () => {
  nextTick(() => {
    const container = progressSectionRef.value;
    if (container) {
      const activeItem = container.children[currentQuestionIndex.value];
      if (activeItem) {
        const itemOffsetLeft = activeItem.offsetLeft;
        const itemWidth = activeItem.clientWidth;
        const containerWidth = container.clientWidth;
        const targetPosition = itemOffsetLeft - containerWidth / 2 + itemWidth / 2;
        container.scrollTo({ left: targetPosition, behavior: 'smooth' });
      }
    }
  });
};

// 跳转到指定题目
const goToQuestion = (index: number) => {
  currentQuestionIndex.value = index;
  scrollToMiddle();
  resetInactivityTimer();
};

defineExpose<{
  actionAnswer: (id: string, type: 'answer' | 'detail', queryType?: string | undefined) => void;
}>({
  actionAnswer: (id: string, type: 'answer' | 'detail', queryType?: string | undefined) => {
    modelOpen.value = true;
    actionType.value = type;
    tabQueryType.value = queryType || '';
    handelAnswerInit(id, type);
  },
});
</script>

<style lang="scss" scoped>
@use '../styles/answer_Black.scss' as *;

:deep(.el-statistic__number) {
  font-size: 16px !important;
  padding: 0 !important;
  margin: 0 !important;
  text-align: center;
}
.question_wrong {
  background-color: #fef0f0 !important;
  color: #f56c6c !important;
  border-color: #fbc4c4 !important;
}

.question-section.case-question-layout {
  overflow-y: hidden;
}

.case-content-scroll {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  padding-right: 10px;
}

.parse-file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
  padding: 0 40px 10px;
}

.parse-file-image {
  width: 100px;
  height: 100px;
  cursor: pointer;
}

.parse-info-block {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.exam-header-action {
  gap: 20px;

  .alarm_score_box,
  .alarm_clock_box {
    margin-right: 0 !important;
  }

  .alarm_score,
  .alarm_clock {
    margin-right: 0 !important;
    white-space: nowrap;
    width: auto !important;
    flex-shrink: 0;
  }
}

.blue_coin_box {
  position: relative;
  cursor: pointer;

  .alarm_score_image {
    background: linear-gradient(180deg, #ffe7b9 0%, #ffaa06 100%) !important;
  }
  .alarm_score {
    display: flex;
    align-items: center;
    color: #333;

    svg {
      flex-shrink: 0;
      margin-left: 2px;
    }
  }

  .blue_coin_popup {
    display: none;
    position: absolute;
    top: 45px;
    left: 0;
    width: max-content;
    min-width: 150px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    padding: 10px 15px;
    z-index: 100;
    font-size: 13px;
    color: #333;
    line-height: 1.8;

    .popup_item {
      text-align: left;
    }
  }

  &:hover .blue_coin_popup {
    display: block;
  }
}
</style>
