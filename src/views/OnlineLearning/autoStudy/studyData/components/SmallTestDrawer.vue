<template>
  <DrawerDialog v-model="drawerOpen" size="90%" destroy-on-close title="课程测试" :before-close="leavePage" @opened="handeldhskad">
    <div class="w-full h-full">
      <!-- 自主学习进来的课程测试 -->
      <div class="exam-container" v-loading="loading">
        <!-- 头部信息 -->
        <div class="exam-header">
          <el-tooltip class="box-item" effect="dark" placement="top-start">
            <template #content>
              <div class="exam-header-text">
                {{ '总分值' }}
                <span>{{ testDetail?.bscLearningCourse?.totalScore || 0 }}</span>
                {{ '分,单选题共' }}
                <span>{{ testDetail?.bscLearningCourse?.singleNum || 0 }}</span>
                {{ '题占比' }}
                <span>{{ testDetail?.bscLearningCourse?.singleScore || 0 }}</span>
                {{ '分;判断题共' }}
                <span>{{ testDetail?.bscLearningCourse?.judgmentNum || 0 }}</span>
                {{ '题,占比' }}
                <span>{{ testDetail?.bscLearningCourse?.judgmentScore || 0 }}</span>
                {{ '分;多选题共' }}
                <span>{{ testDetail?.bscLearningCourse?.multipleNum || 0 }}</span>
                {{ '题,占比' }}
                <span>{{ testDetail?.bscLearningCourse?.multipleScore || 0 }}</span>
                {{ '分' }}
              </div>
            </template>
            <div class="exam-header-text">
              {{ '总分值' }}
              <span>{{ testDetail?.bscLearningCourse?.totalScore || 0 }}</span>
              {{ '分,单选题共' }}
              <span>{{ testDetail?.bscLearningCourse?.singleNum || 0 }}</span>
              {{ '题占比' }}
              <span>{{ testDetail?.bscLearningCourse?.singleScore || 0 }}</span>
              {{ '分;判断题共' }}
              <span>{{ testDetail?.bscLearningCourse?.judgmentNum || 0 }}</span>
              {{ '题,占比' }}
              <span>{{ testDetail?.bscLearningCourse?.judgmentScore || 0 }}</span>
              {{ '分;多选题共' }}
              <span>{{ testDetail?.bscLearningCourse?.multipleNum || 0 }}</span>
              {{ '题,占比' }}
              <span>{{ testDetail?.bscLearningCourse?.multipleScore || 0 }}</span>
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
            <div class="alarm_score_box">
              <div class="alarm_score_image">
                <el-image :src="score" alt="测验倒计时" style="width: 20px; height: 20px" />
              </div>
              <div class="alarm_score">
                得分<span style="padding: 0 5px; color: #31e3a3">{{ testDetail.result || 0 }}</span>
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
            <div
              v-for="(item, index) in questionsList"
              :key="item?.id"
              class="progress-item"
              :class="{ active: currentQuestionIndex === index, question_select: Object.keys(answerObject).includes(String(item?.id)) }"
              @click="goToQuestion(index)">
              {{ index + 1 }}
            </div>
          </div>
        </div>
        <!-- 题目展示 -->
        <div class="question-section" v-if="questionsList.length">
          <div class="question-section-header">
            <div style="padding: 0 50px 0 0">
              <h3>
                <span>{{ `【${QUESTION_CONFIG_TYPE[currentQuestion.type || '']}】` }}</span
                ><span>{{ `（${currentQuestion.score}分）` }}</span> {{ currentQuestion?.title || '' }}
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
          <div class="question_box">
            <div
              v-if="currentQuestion.questionFile?.length"
              :class="[
                'question-image-box',
                'overflow-y-auto',
                'flex-1',
                `grid-${currentQuestion.questionFile.length > 9 ? 9 : currentQuestion.questionFile.length}`,
              ]">
              <div v-for="image in currentQuestion.questionFile" :key="image.ossId || image.filePath" class="question-image-item">
                <div v-if="isMp4File(image.filePath)" class="video-wrapper" @click="() => handleViewVideo(image.filePath)">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(image.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(image.filePath) || ''"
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
                @click="selectOption(option, currentQuestion?.type || '')">
                <span>{{ `${option?.number || ''}、`.toUpperCase() }}</span>
                <span>{{ option.content }}</span>
              </div>
            </div>
          </div>
          <div v-if="actionType === 'detail'" class="note" style="display: flex">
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
          <div v-if="actionType === 'detail' && currentQuestion?.parse?.length" class="detail_analysis">
            <span>{{ '答案解析：' }}</span>
            <span>{{ currentQuestion?.parse }}</span>
          </div>
        </div>
      </div>
    </div>
  </DrawerDialog>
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
</template>

<script setup>
import { getQuestionParamsApi, queryAnswerSubmitApi } from '@/data/onlineLearningApi/studyDataApi.js';
import alarmClock from '@/assets/images/alarmClock.png';
import score from '@/assets/images/score.svg';
// import { queryAnswerAgain, queryAnswerSubmit, queryQuestionGenerate, queryQuestionPracticeDetail } from '@/data/onlineLearningApi/onlineQuizApi';
import { defile } from '@/utils/jsencrypt';
import { ElMessage, ElMessageBox } from 'element-plus';
// import type { answerObj, answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { intersection } from 'remeda';
import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import { computed, h, onMounted, onUnmounted, ref, watch, nextTick } from 'vue';
// import { storeToRefs } from 'pinia';
// import { onBeforeRouteLeave } from 'vue-router';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { sortBy } from 'lodash';
const drawerOpen = ref(false);
const loading = ref(false);
const actionType = ref('');
const testing = ref(false);
const getQuestionParams = ref({});
// const OnlineQuizStore = useOnlineQuizStore();
// const { updateDrawerOpen, updateParams, updateActionType, updateTitle, updateTesting, updateLoading } = OnlineQuizStore;
// const { loading, title, drawerOpen, getQuestionParams, actionType, testing } = storeToRefs(OnlineQuizStore);
// 定义当前题目索引
const currentQuestionIndex = ref(0);
// 答案列表
const answerObject = ref({});
// 当前题目------正确答案、选择选项
const Answer = ref({
  correct: undefined,
  selected: undefined,
});
// 题目数据
const questionsList = ref([]);
// 滚动实例
const progressSectionRef = ref();
// 测验时间限制

const maxTime = ref('');
// 最大超时时间限制
const maxTimeout = ref();
// 测验开始时间

const startTime = ref('');
// 练习实例详情

const testDetail = ref({});
// 视频播放开关
const videoDialog = ref(false);
// 详情---测试用时时间
const timeLog = ref({});
// 视频播放路径
const videoDialogUrl = ref('');
onMounted(() => {
  reset();
  window.addEventListener('beforeunload', function (event) {
    if (testing.value) event.preventDefault();
  });
});

function handleBeforeUnload(event) {
  if (testing.value) event.preventDefault();
}

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

// 答题板开启后事件
const handeldhskad = async () => {
  nextTick(async () => {
    if (drawerOpen.value) {
      // updateLoading(true);
      loading.value = true;
      if (actionType.value === 'answer' && getQuestionParams.value?.id) {
        await getQuestionParamsApi(getQuestionParams.value?.id)
          .then((res) => {
            testDetail.value = res?.data.data || {};
            questionsList.value = res?.data?.data?.bscLearningCourseQuestionLibraryList || [];
            maxTime.value = Date.now() + 1000 * (res?.data?.data?.maxDuration ?? 0);
            maxTimeout.value = maxTime.value + 1000 * testDetail.value.maxTimeout;
            startTime.value = maxTime.value - 1000 * (res?.data?.data?.maxDuration ?? 0);
          })
          .catch(() => {
            reset();
          })
          .finally(() => {
            loading.value = false;
            // updateLoading(false);
            // updateTesting(true);
          });
      } else if (actionType.value === 'add' && getQuestionParams.value) {
        // await queryQuestionGenerate(getQuestionParams.value)
        //   .then(async (res) => {
        //     // 注：repeat 后端暂时仅返回 0
        //     const repeat = Number.isNaN(res?.data?.repeat) ? 0 : Math.abs(Number(res.data.repeat));
        //     if (Math.abs(repeat) > 0) {
        //       ElMessageBox.confirm(`当前题目有${repeat}题为重复题目，是否继续答题`, { type: 'info' })
        //         .then(() => {
        //           testDetail.value = res?.data || {};
        //           questionsList.value = res?.data?.questions || [];
        //           maxTime.value = Date.now() + 1000 * res?.data?.maxDuration;
        //           maxTimeout.value = maxTime.value + 1000 * testDetail.value.maxTimeout;
        //           startTime.value = maxTime.value - 1000 * res?.data?.maxDuration;
        //         })
        //         .catch(() => {
        //           reset();
        //         });
        //     } else {
        //       testDetail.value = res?.data || {};
        //       questionsList.value = res?.data?.questions || [];
        //       maxTime.value = Date.now() + 1000 * res?.data?.maxDuration;
        //       maxTimeout.value = maxTime.value + 1000 * testDetail.value.maxTimeout;
        //       startTime.value = maxTime.value - 1000 * res?.data?.maxDuration;
        //     }
        //   })
        //   .catch(() => {
        //     reset();
        //   })
        //   .finally(() => {
        //     // updateLoading(false);
        //     // updateTesting(true);
        //   });
      } else if (actionType.value === 'detail' && getQuestionParams.value) {
        // await queryQuestionPracticeDetail(getQuestionParams.value?.id || '')
        //   .then((res) => {
        //     testDetail.value = res?.data || {};
        //     questionsList.value = res?.data?.questions || [];
        //     const startTime = res.data?.startTime ? dayjs(res.data?.startTime).valueOf() : 0;
        //     const endTime = res.data?.endTime ? dayjs(res.data?.endTime).valueOf() : 0;
        //     // 计算时间差（以毫秒为单位）
        //     let differenceMs = endTime - startTime;
        //     // 将时间差转换为分钟和秒
        //     let minutes = Math.floor(differenceMs / 60000); // 每分钟有60000毫秒
        //     let seconds = Math.floor((differenceMs % 60000) / 1000); // 剩余的毫秒转换成秒
        //     timeLog.value = { minutes: String(minutes ?? ''), seconds: String(seconds ?? '') };
        //   })
        //   .catch(() => {
        //     reset();
        //   })
        //   .finally(() => {
        //     // updateLoading(false);
        //   });
      }
    }
  });
};

const reset = () => {
  // updateDrawerOpen(false);
  // updateActionType('');
  // updateParams({});
  // updateTesting(false);
  // updateTitle('');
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
const handleViewVideo = (url) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

// 异常离开提示
const leavePage = () => {
  if (actionType.value !== 'detail') {
    ElMessageBox.confirm('离开此页面将自动提交测验结果，确定要退出吗？', { type: 'warning' }).then(() => handleFinish());
  } else {
    // updateDrawerOpen(false);
    // updateTesting(false);
    reset();
  }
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
    loading.value = true;
    const last = Date.now();
    await queryAnswerSubmitApi({
      startTime: startTime.value || '',
      endTime: last || '',
      questions: questionsList.value || [],
      learningCourseId: testDetail.value.bscLearningCourse.id || '',
    })
      .then(() => {
        ElMessage.success('提交答题成功');
        //关闭弹框
        drawerOpen.value = false;
      })
      .catch(() => ElMessage.error('提交失败'))
      .finally(() => {
        loading.value = false;
        reset();
      });
  });
};
// 超时
async function handleTimeOutChange(time) {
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
const handleTimeChange = async (time) => {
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
  await queryAnswerSubmitApi({
    startTime: startTime.value || '',
    endTime: last || '',
    questions: questionsList.value || [],
    learningCourseId: testDetail.value.bscLearningCourse.id || '',
  })
    .then(() => {
      ElMessage.success('提交答题成功');
      drawerOpen.value = false;
    })
    .catch(() => ElMessage.error('提交失败'))
    .finally(() => {
      loading.value = false;
      reset();
    });
}
// 离开当前页面事件
// onBeforeRouteLeave(async (_to, from, next) => {
//   if (from.path === '/knowledgeContest/onlineQuiz' && testing.value) {
//     ElMessageBox.confirm('离开此页面将自动提交测验结果，确定要退出吗？', { type: 'warning' })
//       .then(() => {
//         // updateTesting(false);
//         // updateDrawerOpen(false);
//         next();
//       })
//       .catch(() => {
//         return;
//       });
//   } else next();
// });

const currentQuestion = computed(() => {
  const obj = questionsList.value?.[currentQuestionIndex.value || 0] || {};
  return obj;
});

// 辅助函数：获取正确的答案列表
function getCorrectAnswers(obj) {
  return sortBy((obj?.answer || []).filter((item) => item.correct).map((item) => (item.number || '').toUpperCase()));
}

// 辅助函数：获取选中的答案列表
function getSelectedAnswers(obj) {
  return sortBy((obj?.answer || []).filter((item) => item.selected).map((item) => (item.number || '').toUpperCase()));
}

// 辅助函数：判断文件类型是否为 mp4
function isMp4File(url) {
  const data = defile(url || '').split('.');
  return data[data.length - 1] === 'mp4';
}

const getPreviewList = (files = []) => {
  return files
    .filter((item) => !isMp4File(item.filePath))
    .map((item) => defile(item.filePath))
    .filter(Boolean);
};

const getPreviewIndex = (image, files = []) => {
  const previewList = getPreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
};

// 监听当前题目变化
watch(
  currentQuestion,
  (newQuestion) => {
    if (newQuestion) {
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
const selectOption = (option, questionType) => {
  if (actionType.value === 'detail') return;
  switch (questionType) {
    case 'RESOURCE':
    case 'INDETERMINATE_QUESTIONS':
    case 'MULTIPLE': {
      const data = JSON.parse(JSON.stringify([...(answerObject.value[currentQuestion.value?.id || ''] || [])]));
      if (data?.includes(option?.number || '')) {
        answerObject.value[currentQuestion.value?.id || ''] = data.filter((item) => item !== option?.number);
      } else if (option?.number) {
        data.push(option?.number);
        answerObject.value[currentQuestion.value?.id || ''] = data;
      }
      questionsList.value.forEach((item) => {
        if (item?.id === currentQuestion.value?.id) {
          item.answer?.forEach((item) => {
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
          item.answer?.forEach((item) => {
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
const goToQuestion = (index) => {
  currentQuestionIndex.value = index;
  scrollToMiddle();
};
// 打开抽屉
const openDrawer = (row) => {
  getQuestionParams.value = row;
  actionType.value = 'answer';
  drawerOpen.value = true;
  testing.value = true;
};

defineExpose({
  openDrawer,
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
</style>
