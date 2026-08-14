<template>
  <!-- 模拟考试 -->
  <DrawerDialog v-model="drawerOpen" size="90%" destroy-on-close :title="title" :before-close="leavePage" @opened="handeldhskad">
    <div class="w-full h-full">
      <div class="exam-container" v-loading="loading">
        <!-- 头部信息 -->
        <div class="exam-header">
          <el-tooltip class="box-item" effect="dark" placement="top-start" v-if="testDetail?.practiceType !== 'QUICK'">
            <template #content>
              <div class="exam-header-text">
                {{ '总分值' }}
                <span>{{ testDetail?.sorce || 0 }}</span>
                {{ '分,单选题共' }}
                <span>{{ testDetail?.singleNum || 0 }}</span>
                {{ '题占比' }}
                <span>{{ testDetail?.singleScore || 0 }}</span>
                {{ '分;判断题共' }}
                <span>{{ testDetail?.judgeNum || 0 }}</span>
                {{ '题,占比' }}
                <span>{{ testDetail?.judgeScore || 0 }}</span>
                {{ '分;多选题共' }}
                <span>{{ testDetail?.multipleNum || 0 }}</span>
                {{ '题,占比' }}
                <span>{{ testDetail?.multipleScore || 0 }}</span>
                {{ '分,看图/视频答题' }}
                <span>{{ testDetail?.resourceNum || 0 }}</span>
                {{ '题,占比' }}
                <span>{{ testDetail?.resourceScore || 0 }}</span>
                {{ '分，案例题共' }}
                <span>{{ testDetail?.caseStudyQuestionNumber || 0 }}</span>
                {{ '题,占比' }}
                <span>{{ testDetail?.caseStudyQuestionSorce || 0 }}</span>
                {{ '分' }}
              </div>
            </template>
            <div class="exam-header-text">
              {{ '总分值' }}
              <span>{{ testDetail?.sorce || 0 }}</span>
              {{ '分,单选题共' }}
              <span>{{ testDetail?.singleNum || 0 }}</span>
              {{ '题占比' }}
              <span>{{ testDetail?.singleScore || 0 }}</span>
              {{ '分;判断题共' }}
              <span>{{ testDetail?.judgeNum || 0 }}</span>
              {{ '题,占比' }}
              <span>{{ testDetail?.judgeScore || 0 }}</span>
              {{ '分;多选题共' }}
              <span>{{ testDetail?.multipleNum || 0 }}</span>
              {{ '题,占比' }}
              <span>{{ testDetail?.multipleScore || 0 }}</span>
              {{ '分,看图/视频答题' }}
              <span>{{ testDetail?.resourceNum || 0 }}</span>
              {{ '题,占比' }}
              <span>{{ testDetail?.resourceScore || 0 }}</span>
              {{ '分，案例题共' }}
              <span>{{ testDetail?.caseStudyQuestionNumber || 0 }}</span>
              {{ '题,占比' }}
              <span>{{ testDetail?.caseStudyQuestionSorce || 0 }}</span>
              {{ '分' }}
            </div>
          </el-tooltip>

          <div class="exam-header-action" v-if="actionType !== 'detail'">
            <div class="alarm_clock_box">
              <div class="w-40px h-40px"><el-image :src="alarmClock" alt="测验倒计时" /></div>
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
                <el-countdown format="HH:mm:ss" :value="maxTime || ''" @change="handleTimeChange" />
              </div>
            </div>
            <el-button class="exam-button" @click="handleFinish">{{ '交卷' }}</el-button>
          </div>
          <div class="exam-header-action" v-else>
            <div class="alarm_score_box blue_coin_box">
              <div class="alarm_score_image">
                <el-image :src="landunbi" alt="奖励蓝盾币" style="width: 20px; height: 20px" />
              </div>
              <div class="alarm_score">
                奖励蓝盾币<span style="padding: 0 5px; color: #ffaa06; font-size: 15px">{{ testDetail?.blueShieldNum || 0 }}</span>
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
                <div class="popup_item">答错：{{ testDetail?.errorsNumber || 0 }}</div>
                <div class="popup_item">奖励蓝盾币：{{ testDetail?.blueShieldNum || 0 }}</div>
                <div class="popup_item">发放状态：{{ testDetail?.distributionStatus == 1 ? '已发' : '未发' }}</div>
              </div>
            </div>
            <div class="alarm_score_box">
              <div class="alarm_score_image">
                <el-image :src="score" alt="测验倒计时" style="width: 20px; height: 20px" />
              </div>
              <div class="alarm_score">
                得分<span style="padding: 0 5px; color: #31e3a3">{{ testDetail.result || 0 }}</span>
              </div>
            </div>

            <div class="alarm_clock_box" v-if="testDetail?.practiceType !== 'QUICK'">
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

            <template v-for="(item, index) in questionsList" :key="item?.id">
              <!-- 在 template 上使用 v-if -->
              <div
                v-if="item && item.id"
                class="progress-item"
                :class="{
                  active: currentQuestionIndex === index,
                  question_select:
                    answerObject[item?.id] && (Array.isArray(answerObject[item?.id]) ? answerObject[item?.id].length > 0 : !!answerObject[item?.id]),
                  question_wrong: item?.isRight == false && actionType == 'detail',
                }"
                @click="goToQuestion(index)">
                {{ index + 1 }}
              </div>
            </template>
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
                ><span>{{ `（${currentQuestion.score}分）` }}</span> {{ currentQuestion?.description || '' }}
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
              v-if="currentQuestion.questionFile?.length"
              :class="[
                'question-image-box',
                'overflow-y-auto',
                'flex-1',
                `grid-${currentQuestion.questionFile.length > 9 ? 9 : currentQuestion.questionFile.length}`,
              ]">
              <div v-for="image in currentQuestion.questionFile" :key="getFileKey(image)" class="question-image-item">
                <div v-if="isMp4File(getFilePath(image))" class="video-wrapper" @click="() => handleViewVideo(getFilePath(image))">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFilePath(image)) || ''"
                  :preview-src-list="getPreviewList(currentQuestion.questionFile)"
                  :initial-index="getPreviewIndex(image, currentQuestion.questionFile)"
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
              v-if="currentQuestion.questionFile?.length"
              :class="[
                'question-image-box',
                'case-image-box',
                'overflow-y-auto',
                'flex-shrink-0',
                `grid-${currentQuestion.questionFile.length > 9 ? 9 : currentQuestion.questionFile.length}`,
              ]"
              style="margin-bottom: 20px">
              <div v-for="image in currentQuestion.questionFile" :key="getFileKey(image)" class="question-image-item">
                <div v-if="isMp4File(getFilePath(image))" class="video-wrapper" @click="() => handleViewVideo(getFilePath(image))">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFilePath(image)) || ''"
                  :preview-src-list="getPreviewList(currentQuestion.questionFile)"
                  :initial-index="getPreviewIndex(image, currentQuestion.questionFile)"
                  alt="题目相关图片" />
              </div>
            </div>

            <!-- 案例题答题与解析区域：超出部分可上下滚动 -->
            <div class="case-content-scroll flex-1 overflow-y-auto min-h-0 pr-10px">
              <CaseQuestionAnswer
                ref="caseQuestionAnswerRef"
                @update-answer-obj="handleAnswerCase"
                :list="currentQuestion.questionStudyQuestionBos ?? []"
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
                    :src="defile(getFilePath(image)) || ''"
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
                :src="defile(getFilePath(image)) || ''"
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
    <video style="height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl || '')" />
  </el-dialog>
</template>

<script setup lang="ts">
import alarmClock from '@/assets/images/alarmClock.png';
import score from '@/assets/images/score.svg?url';
import { queryAnswerAgain, queryAnswerSubmit, queryQuestionGenerate, queryQuestionPracticeDetail } from '@/data/onlineLearningApi/onlineQuizApi';
import useOnlineQuizStore from '@/store/onlineQuiz';
import { defile } from '@/utils/jsencrypt';
import { dayjs, ElMessage, ElMessageBox } from 'element-plus';
import type { answerObj, answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { intersection } from 'remeda';
import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import { computed, h, onMounted, onUnmounted, ref, watch, nextTick } from 'vue';
import { storeToRefs } from 'pinia';
import { onBeforeRouteLeave } from 'vue-router';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import AnswerDetails from '@/components/biz/AnswerDetails.vue';
import { sortBy } from 'lodash';
import landunbi from '@/assets/images/landunbi.svg?url';
import CaseQuestionAnswer from './caseQuestionAnswer.vue';

const emits = defineEmits(['init']);
const OnlineQuizStore = useOnlineQuizStore();
const { updateDrawerOpen, updateParams, updateActionType, updateTitle, updateTesting, updateLoading } = OnlineQuizStore;
const { loading, title, drawerOpen, getQuestionParams, actionType, testing } = storeToRefs(OnlineQuizStore);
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
const answerDetailsRef = ref();
// 题目数据
const questionsList = ref<Array<answerQuestionListItem>>([]);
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
// 练习实例详情
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const testDetail = ref<any>({});
// 视频播放开关
const videoDialog = ref(false);
// 详情---测试用时时间
const timeLog = ref<{ minutes?: string; seconds?: string }>({});
// 视频播放路径
const videoDialogUrl = ref('');

// QUICK 快速刷题的奖励蓝盾币信息按题目维度返回，详情顶部展示需随当前题目切换。
const blueShieldDetailKeys = ['assessmentNumber', 'transactionNumber', 'correctNum', 'errorsNumber', 'blueShieldNum', 'distributionStatus'] as const;

// 将当前题目的蓝盾币奖励信息同步到 testDetail，复用模板里的展示字段。
const updateQuickBlueShieldDetail = (index = currentQuestionIndex.value) => {
  if (testDetail.value?.practiceType !== 'QUICK') return;

  const question = (questionsList.value?.[index] || {}) as Record<string, unknown>;
  const blueShieldDetail = blueShieldDetailKeys.reduce<Record<string, unknown>>((detail, key) => {
    detail[key] = question[key];
    return detail;
  }, {});

  testDetail.value = {
    ...testDetail.value,
    ...blueShieldDetail,
  };
};

onMounted(() => {
  reset();
  window.addEventListener('beforeunload', function (event) {
    if (testing.value) event.preventDefault();
  });
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleBeforeUnload(event: any) {
  if (testing.value) event.preventDefault();
}

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

// 答题板开启后事件
const handeldhskad = async () => {
  nextTick(async () => {
    if (drawerOpen.value) {
      updateLoading(true);
      if (actionType.value === 'answer' && getQuestionParams.value?.id) {
        await queryAnswerAgain({ id: getQuestionParams.value?.id || '' })
          .then((res) => {
            testDetail.value = res?.data || {};
            questionsList.value = res?.data?.questions || [];
            maxTime.value = Date.now() + 1000 * (res?.data?.maxDuration ?? 0);
            maxTimeout.value = maxTime.value + 1000 * testDetail.value.maxTimeout;
            startTime.value = maxTime.value - 1000 * (res?.data?.maxDuration ?? 0);
          })
          .catch(() => {
            reset();
          })
          .finally(() => {
            updateLoading(false);
            updateTesting(true);
          });
      } else if (actionType.value === 'add' && getQuestionParams.value) {
        await queryQuestionGenerate(getQuestionParams.value)
          .then(async (res) => {
            // 注：repeat 后端暂时仅返回 0
            const repeat = Number.isNaN(res?.data?.repeat) ? 0 : Math.abs(Number(res.data.repeat));
            if (Math.abs(repeat) > 0) {
              ElMessageBox.confirm(`当前题目有${repeat}题为重复题目，是否继续答题`, { type: 'info' })
                .then(() => {
                  testDetail.value = res?.data || {};
                  questionsList.value = res?.data?.questions || [];
                  maxTime.value = Date.now() + 1000 * res?.data?.maxDuration;
                  maxTimeout.value = maxTime.value + 1000 * testDetail.value.maxTimeout;
                  startTime.value = maxTime.value - 1000 * res?.data?.maxDuration;
                })
                .catch(() => {
                  reset();
                });
            } else {
              testDetail.value = res?.data || {};
              questionsList.value = res?.data?.questions || [];
              maxTime.value = Date.now() + 1000 * res?.data?.maxDuration;
              maxTimeout.value = maxTime.value + 1000 * testDetail.value.maxTimeout;
              startTime.value = maxTime.value - 1000 * res?.data?.maxDuration;
            }
          })
          .catch(() => {
            reset();
          })
          .finally(() => {
            updateLoading(false);
            updateTesting(true);
          });
      } else if (actionType.value === 'detail' && getQuestionParams.value) {
        const detailId =
          getQuestionParams.value?.practiceType === 'QUICK' ? getQuestionParams.value?.groupId || '' : getQuestionParams.value?.id || '';
        await queryQuestionPracticeDetail(detailId)
          .then((res) => {
            testDetail.value = res?.data || {};
            questionsList.value = res?.data?.questions || [];
            //如果是 practiceType: 'QUICK';快速刷题的时候，奖励蓝盾币里的数据从questions集合里面取值，并且点击goToQuestion方法时候更新蓝盾币的数据
            if (res?.data?.practiceType === 'QUICK') {
              updateQuickBlueShieldDetail(0);
            }

            const startTime = res.data?.startTime ? dayjs(res.data?.startTime).valueOf() : 0;
            const endTime = res.data?.endTime ? dayjs(res.data?.endTime).valueOf() : 0;
            // 计算时间差（以毫秒为单位）
            let differenceMs = endTime - startTime;
            // 将时间差转换为分钟和秒
            let minutes = Math.floor(differenceMs / 60000); // 每分钟有60000毫秒
            let seconds = Math.floor((differenceMs % 60000) / 1000); // 剩余的毫秒转换成秒
            timeLog.value = { minutes: String(minutes ?? ''), seconds: String(seconds ?? '') };
          })
          .catch(() => {
            reset();
          })
          .finally(() => {
            updateLoading(false);
          });
      }
    }
  });
};

const reset = () => {
  updateDrawerOpen(false);
  updateActionType('');
  updateParams({});
  updateTesting(false);
  updateTitle('');
  questionsList.value = [];
  maxTime.value = null;
  answerObject.value = {};
  currentQuestionIndex.value = 0;
  Answer.value = {};
  startTimeOut.value = false;
  maxTimeout.value = null;
  ElMessageBox.close();
};

// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

// 异常离开提示
const leavePage = () => {
  if (actionType.value !== 'detail') {
    ElMessageBox.confirm('离开此页面将自动提交测验结果，确定要退出吗？', { type: 'warning' }).then(() => handleFinish());
  } else {
    updateDrawerOpen(false);
    updateTesting(false);
    reset();
  }
};

// 退出答题
const closePage = () => {
  updateDrawerOpen(false);
  updateTesting(false);
  reset();
};

// 测验提交事件
const handleFinish = async () => {
  const questionLength = questionsList.value.length || 0;
  let list = Object.values(answerObject.value).filter((item) => item && item.length > 0);
  const answerLength = list.length;

  // 1. 确认框
  try {
    await ElMessageBox.confirm(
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
        type: 'warning',
      }
    );
  } catch (cancelErr) {
    console.log('cancelErr: ', cancelErr);
    return; // 用户取消，直接返回
  }

  loading.value = true;
  const last = Date.now();

  try {
    const res = await queryAnswerSubmit({
      ...testDetail.value,
      startTime: startTime.value || '',
      endTime: last,
      questions: questionsList.value || [],
      id: testDetail.value?.id || '',
    });

    const data = res.data;
    console.log('data: ', data);

    if (data == '0') {
      ElMessage.warning('奖励配置未启用！');
    }
    if (data == '1') {
      ElMessage.warning('今日奖励已达上限！');
    }
    if (data == '2') {
      ElMessage.warning('本月支出已达上限！');
    }

    if (answerDetailsRef.value && testDetail.value?.id) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      answerDetailsRef.value.open({
        dataId: testDetail.value.id,
        type: 'detail',
      });
    }
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
    emits('init');
  }
};

const handleAnswerCase = (data: Record<string, string | Array<string>>) => {
  const questionNum = currentQuestion.value.questionStudyQuestionBos?.length;
  if (questionNum === Object.keys(data)?.length) {
    answerObject.value[currentQuestion.value.id ?? ''] = Object.values(data).flat();
  } else {
    delete answerObject.value[currentQuestion.value.id ?? ''];
  }
};

// 超时
async function handleTimeOutChange(time: number) {
  if (!questionsList.value?.length || !maxTime.value) return;
  switch (true) {
    case time >= 1000 * 60 * 3 - 500 && time <= 1000 * 60 * 3 + 500:
      if (!notifiedTimes.has(3)) {
        ElMessage.warning('您的超时时间还剩三分钟');
        notifiedTimes.add(3);
      }
      break;
    case time >= 1000 * 60 * 2 - 500 && time <= 1000 * 60 * 2 + 500:
      if (!notifiedTimes.has(2)) {
        ElMessage.warning('您的超时时间还剩两分钟');
        notifiedTimes.add(2);
      }
      break;
    case time >= 1000 * 60 - 500 && time <= 1000 * 60 + 500:
      if (!notifiedTimes.has(1)) {
        ElMessage.warning('您的超时时间还剩一分钟');
        notifiedTimes.add(1);
      }
      break;
    case time <= 0:
      if (!notifiedTimes.has(0)) {
        ElMessage.info('时间到！自动交卷!');
        notifiedTimes.add(0);
        await autoSubmit();
      }
      break;
  }
}
const notifiedTimes = new Set(); // 用于记录已经提醒过的时间点
const startTimeOut = ref(false);
const handleTimeChange = async (time: number) => {
  if (!questionsList.value?.length || !maxTime.value) return;
  switch (true) {
    case time >= 1000 * 60 * 10 - 500 && time <= 1000 * 60 * 10 + 500:
      if (!notifiedTimes.has(10)) {
        ElMessage.warning('您的答题时间还剩十分钟');
        notifiedTimes.add(10); // 标记10分钟提醒已经触发
      }
      break;
    case time >= 1000 * 60 * 5 - 500 && time <= 1000 * 60 * 5 + 500:
      if (!notifiedTimes.has(5)) {
        ElMessage.warning('您的答题时间还剩五分钟');
        notifiedTimes.add(5);
      }
      break;
    case time >= 1000 * 60 * 3 - 500 && time <= 1000 * 60 * 3 + 500:
      if (!notifiedTimes.has(3)) {
        ElMessage.warning('您的答题时间还剩三分钟');
        notifiedTimes.add(3);
      }
      break;
    case time >= 1000 * 60 * 2 - 500 && time <= 1000 * 60 * 2 + 500:
      if (!notifiedTimes.has(2)) {
        ElMessage.warning('您的答题时间还剩两分钟');
        notifiedTimes.add(2);
      }
      break;
    case time >= 1000 * 60 - 500 && time <= 1000 * 60 + 500:
      if (!notifiedTimes.has(1)) {
        ElMessage.warning('您的答题时间还剩一分钟');
        notifiedTimes.add(1);
      }
      break;
    case time <= 0:
      if (!notifiedTimes.has(0)) {
        let msg = testDetail.value.maxTimeout
          ? `本次答题时间已结束，最长支持超时答题${testDetail.value.maxTimeout / 60}分钟`
          : '答题时间到，即将交卷';

        // 不允许超时时自动提交
        if (testDetail.value.maxTimeout == 0) {
          ElMessage.info(msg);
          notifiedTimes.add(0);
          await autoSubmit();
        } else {
          startTimeOut.value = true;
          // 允许超时
          ElMessageBox.confirm(msg, {
            confirmButtonText: '交卷',
            cancelButtonText: '继续答题',
            type: 'warning',
          })
            .then(async () => {
              // 交卷
              notifiedTimes.add(0);
              await autoSubmit();
            })
            .catch(async () => {
              // 继续答题
            });
        }
      }
      break;
  }
};
// 自动交卷
async function autoSubmit() {
  loading.value = true;
  const last = String(testDetail.value.maxTimeout) === '0' ? maxTime.value : maxTimeout.value;
  await queryAnswerSubmit({
    ...testDetail.value,
    startTime: startTime.value || '',
    endTime: last || '',
    questions: questionsList.value || [],
    id: testDetail.value?.id || '',
  })
    .then(() => ElMessage.success('提交答题成功'))
    .catch(() => ElMessage.error('提交失败'))
    .finally(() => {
      loading.value = false;
      reset();
      emits('init');
    });
}
// 离开当前页面事件
onBeforeRouteLeave(async (_to, from, next) => {
  if (from.path === '/knowledgeContest/onlineQuiz' && testing.value) {
    ElMessageBox.confirm('离开此页面将自动提交测验结果，确定要退出吗？', { type: 'warning' })
      .then(() => {
        updateTesting(false);
        updateDrawerOpen(false);
        next();
      })
      .catch(() => {
        return;
      });
  } else next();
});

const currentQuestion = computed(() => {
  const obj = questionsList.value?.[currentQuestionIndex.value || 0] || {};
  return obj;
});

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
  if (!url) return false;
  const fileName = defile(url);
  const ext = fileName.split('.').pop()?.toLowerCase();
  return ext === 'mp4';
}

type FileLike = {
  filePath?: string;
  fileUrl?: string;
  url?: string;
  id?: string | number;
  ossId?: string | number;
};

function getFilePath(file: FileLike = {}) {
  return file.filePath || file.fileUrl || file.url || '';
}

function getFileKey(file: FileLike = {}) {
  return file.id || file.ossId || getFilePath(file);
}

function getPreviewList(files: FileLike[] = []) {
  return files
    .filter((item) => !isMp4File(getFilePath(item)))
    .map((item) => defile(getFilePath(item)))
    .filter(Boolean);
}

function getPreviewIndex(image: FileLike, files: FileLike[] = []) {
  const previewList = getPreviewList(files);
  const url = defile(getFilePath(image));
  return previewList.indexOf(url);
}

const getParseFilePreviewList = (files: FileLike[] = []) => files.map((item) => defile(getFilePath(item))).filter(Boolean);

function getParseFilePreviewIndex(image: FileLike, files: FileLike[] = []) {
  const previewList = getParseFilePreviewList(files);
  const url = defile(getFilePath(image));
  return previewList.indexOf(url);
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

  const currentQId = currentQuestion.value?.id;
  if (!currentQId) return;

  switch (questionType) {
    case 'RESOURCE':
    case 'INDETERMINATE_QUESTIONS':
    case 'MULTIPLE': {
      const data = [...(answerObject.value[currentQId] || [])] as Array<string>;

      const optionNum = option?.number || '';
      const index = data.indexOf(optionNum);

      if (index > -1) {
        data.splice(index, 1);
      } else {
        data.push(optionNum);
      }

      answerObject.value[currentQId] = data;

      questionsList.value.forEach((item) => {
        if (item?.id === currentQId && item.answer) {
          item.answer.forEach((ans) => {
            ans.selected = data.includes(ans.number || '');
          });
        }
      });

      break;
    }
    default: {
      const currentVal = answerObject.value[currentQId];
      const optionNum = option?.number || '';

      if (currentVal === optionNum) {
        answerObject.value[currentQId] = '';
      } else {
        answerObject.value[currentQId] = optionNum;
      }

      questionsList.value.forEach((item) => {
        if (item?.id === currentQId && item.answer) {
          item.answer.forEach((ans) => {
            ans.selected = answerObject.value[currentQId] === ans.number;
          });
        }
      });
      break;
    }
  }
};
// const selectOption = (option: QuestionListAnswerItem, questionType: string) => {
//   if (actionType.value === 'detail') return;
//   switch (questionType) {
//     case 'RESOURCE':
//     case 'MULTIPLE': {
//       const data = JSON.parse(JSON.stringify([...(answerObject.value[currentQuestion.value?.id || ''] || [])])) as Array<string>;
//       if (data?.includes(option?.number || '')) {
//         answerObject.value[currentQuestion.value?.id || ''] = data.filter((item) => item !== option?.number);
//       } else if (option?.number) {
//         data.push(option?.number);
//         answerObject.value[currentQuestion.value?.id || ''] = data;
//       }
//       questionsList.value.forEach((item) => {
//         if (item?.id === currentQuestion.value?.id) {
//           item.answer?.forEach((item: QuestionListAnswerItem) => {
//             if (item?.number === option?.number) item.selected = !item?.selected;
//           });
//         }
//       });
//       break;
//     }
//     default:
//       answerObject.value[currentQuestion.value?.id || ''] = option?.number || '';
//       questionsList.value.forEach((item) => {
//         if (item?.id === currentQuestion.value?.id) {
//           item.answer?.forEach((item: QuestionListAnswerItem) => {
//             if (item?.number === option?.number) {
//               item.selected = true;
//             } else item.selected = false;
//           });
//         }
//       });
//       if (currentQuestionIndex.value !== questionsList.value.length - 1) goToQuestion(currentQuestionIndex.value + 1);
//       break;
//   }
// };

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
  // QUICK 详情页切题时，奖励蓝盾币弹窗展示当前题目的奖励数据。
  updateQuickBlueShieldDetail(index);
  nextTick(() => {
    scrollToMiddle();
  });
};
</script>

<style lang="scss" scoped>
@use '../styles/answer_Black.scss' as *;

:deep(.el-statistic__number) {
  font-size: 16px !important;
  padding: 0 !important;
  margin: 0 !important;
  text-align: center;
}
// 答错题目样式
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

.question_Index {
  // 必须加这几个样式，确保滚动计算准确
  display: flex;
  align-items: center;
  overflow-x: auto;
  white-space: nowrap;
  scroll-behavior: smooth; // 平滑滚动
  -webkit-overflow-scrolling: touch; // 移动端顺滑

  .progress-item {
    // 固定按钮宽度，避免计算误差
    flex: 0 0 auto;
    width: 40px; // 统一按钮宽度，根据你的设计调整
    height: 40px;
    line-height: 40px;
    text-align: center;
    border-radius: 50%;
    margin: 0 4px;
  }
}
.exam-header-action {
  gap: 20px;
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

// 九宫格图片布局样式
.question-image-box {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill, 100px);
  width: 50% !important;
  max-height: 450px;
  overflow-y: auto;
  padding: 0 20px;
  align-content: start;

  &.case-image-box {
    width: 100% !important;
    max-width: 100% !important;
  }

  .question-image-item {
    aspect-ratio: 1 / 1;
    width: 100px;
    height: 100px;
    overflow: hidden;
    position: relative;
    border-radius: 7px;

    .question-image {
      width: 100%;
      height: 100%;
      min-height: unset !important;
      max-height: unset !important;
      object-fit: cover;
    }

    .video-wrapper {
      position: relative;
      width: 100%;
      height: 100%;

      .video-snapshot {
        width: 100%;
        height: 100%;
        min-height: unset !important;
        max-height: unset !important;
        object-fit: cover;
      }

      .play-icon {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 32px;
        height: 32px;
        cursor: pointer;
      }
    }
  }
}
</style>
