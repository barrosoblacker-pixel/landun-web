<template>
  <!-- 培训考核 - 快速刷题弹窗 -->
  <DrawerDialog v-model="drawerOpen" size="90%" destroy-on-close :before-close="leavePage" @opened="handleQuick" :show-close="false">
    <template #header>
      <div class="flex items-center w-full">
        <div class="flex items-center gap-10px cursor-pointer" @click="leavePage">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <span class="text-base color-[#027EFA]">返回</span>
        </div>
      </div>
    </template>
    <div class="h-full pb-50px" v-loading="loading">
      <div class="answer-back">
        <!-- 题目展示 -->
        <div
          class="question-section flex-1 mb-20px w-full min-w-1000px overflow-x-auto h-full rounded-10px"
          :class="{ 'case-question-layout': currentQuestion?.questionType === 'CASE_STUDY_QUESTION' }">
          <div class="flex justify-between mb-[40px]">
            <div style="padding: 0 50px 0 0">
              <h3 class="text-[14px]">
                <span>{{ `【${ANSWER_QUESTION_TYPE[currentQuestion?.questionType || ''] ?? ''}】` }}</span>
                <span>{{ `（${currentQuestion?.score ?? ''}分）` }}</span> {{ currentQuestion?.description || '' }}
              </h3>
            </div>
            <!-- 导航按钮 -->
            <div class="flex justify-between gap-10px">
              <el-button round color="#09A7FF" style="color: #fff; height: 30px" :disabled="currentQuestionNum === 1" @click="handleThePrevious">
                上一题
              </el-button>
              <el-button round color="#09A7FF" style="color: #fff; height: 30px" :disabled="!currentQuestion?.finish" @click="handleNextPrevious">
                下一题
              </el-button>
              <el-button round color="#FF9846" style="color: #fff; height: 30px" :disabled="currentQuestion?.finish" @click="handleConfirm">
                确认
              </el-button>
            </div>
          </div>
          <div
            v-if="currentQuestion.questionType !== 'CASE_STUDY_QUESTION'"
            class="px-10px flex justify-between gap-20px overflow-hidden w-full h-auto">
            <!-- 题目文件/图片/视频区域 - 保留原有逻辑 -->
            <div
              v-if="currentQuestion?.questionFile?.length"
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
            <!-- 选项区域 -->
            <div class="w-50% flex flex-col gap-25px px-30px">
              <div
                v-for="option in currentQuestion?.answer || []"
                :key="option.number"
                class="px-15px py-10px border-0 bg-[#edecec] rounded-5px cursor-pointer option"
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
              v-if="currentQuestion?.questionFile?.length"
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

            <!-- 案例题答题区域：超出部分可上下滚动 -->
            <div class="case-content-scroll flex-1 overflow-y-auto min-h-0 pr-10px">
              <CaseQuestionAnswer
                ref="caseQuestionAnswerRef"
                @update-answer-obj="handleAnswerCase"
                :list="currentQuestion.questionStudyQuestionBos ?? []"
                :readonly="Boolean(currentQuestion?.finish)" />

              <!-- 案例题的答案解析区域 -->
              <template v-if="currentQuestion?.finish">
                <div class="px-40px py-10px" v-if="currentQuestion?.parse">
                  <span>{{ '答案解析：' }}</span>
                  <span>{{ currentQuestion?.parse ?? '暂无' }}</span>
                </div>
                <div v-if="currentQuestion?.parseFiles?.length" class="parse-file-list px-40px">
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
              </template>
            </div>
          </template>
          <!-- 正常题目的答案解析区域 -->
          <template v-if="currentQuestion?.finish && currentQuestion.questionType !== 'CASE_STUDY_QUESTION'">
            <div class="px-40px pt-10px" style="display: flex">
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
            <div class="px-40px py-10px">
              <span>{{ '答案解析：' }}</span>
              <span>{{ currentQuestion?.parse ?? '暂无' }}</span>
            </div>
            <div v-if="currentQuestion?.parseFiles?.length" class="parse-file-list px-40px">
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
          </template>
        </div>
      </div>
    </div>
  </DrawerDialog>
  <!-- 视频播放弹框 -->
  <el-dialog title="播放视频" v-model="videoDialog" width="50%" destroy-on-close>
    <video style="height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl || '')"></video>
  </el-dialog>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
// import { Back } from '@element-plus/icons-vue';
import { sortBy } from 'lodash';
import { intersection } from 'remeda';
// import { storeToRefs } from 'pinia';

// 引入组件和工具函数
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { defile } from '@/utils/jsencrypt';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';
// import { useUserStore } from '@/store/userStore';

// 引入常量
import { ANSWER_QUESTION_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';

// API接口 - 请替换为实际的API路径
// import { getNextQuestion, submitAnswer } from '@/api/onlineLearning';

import { getNextQuestion, submitAnswer } from '@/data/onlineLearningApi/trainingAssessment.js';

// 定义emit
const emits = defineEmits(['init']);

// 状态管理
// const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();

// 响应式数据
const drawerOpen = ref(false);
const videoDialog = ref(false);
const videoDialogUrl = ref('');
const answerRecord = ref([]);
const currentQuestionData = ref({});
const Answer = ref({});
const currentQuestionNum = ref(0);
const currentData = ref({});
const caseQuestionAnswerRef = ref(null);
const caseAnswerObject = ref({});

// 计算属性 - 当前题目
const currentQuestion = computed(() => currentQuestionData.value);

// 生命周期
onMounted(() => {
  reset();
  window.addEventListener('beforeunload', handleBeforeUnload);
});

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

onBeforeRouteLeave(() => {
  if (drawerOpen.value) {
    ElMessageBox.confirm('确定结束刷题吗？', { type: 'warning' }).then(() => {
      emits('init');
      drawerOpen.value = false;
      reset();
    });
  }
});

// 方法定义

/**
 * 页面卸载前处理
 */
function handleBeforeUnload(event) {
  if (drawerOpen.value) {
    event.preventDefault();
    event.returnValue = ''; // 兼容不同浏览器
  }
}

/**
 * 重置答题状态
 */
const reset = () => {
  currentQuestionData.value = {};
  answerRecord.value = [];
  Answer.value = {};
  currentQuestionNum.value = 0;
  caseAnswerObject.value = {};
  sessionStorage.removeItem('answerObject');
};

/**
 * 打开答题抽屉后获取题目
 */
const handleQuick = () => {
  getQuestion();
};

/**
 * 获取题目数据
 */
const getQuestion = () => {
  wrapLoading(async () => {
    if (!drawerOpen.value) return;

    try {
      // 调用新的API接口
      const res = await getNextQuestion({ trainingId: currentData.value.id });

      if (res.code === 200 && res.data?.question) {
        // 设置题目序号
        const questionNum = answerRecord.value.length ? answerRecord.value.length + 1 : 1;
        currentQuestionNum.value = questionNum;

        // 组装题目数据
        currentQuestionData.value = {
          ...res.data.question,
          num: questionNum,
          finish: false, // 初始状态未完成
          // 后端将附件字段放在 question 同级，前端展示前合并到当前题目对象。
          questionFile: res.data.questionFile || [],
          parseFiles: res.data.parseFiles || [],
          // questionStudyQuestionBos: res.data.questionStudyQuestionBos || [],
        };

        // 初始化选项选中状态
        if (currentQuestionData.value.answer) {
          currentQuestionData.value.answer.forEach((option) => {
            option.selected = false;
          });
        }
      }
    } catch (error) {
      console.log('error: ', error);
      reset();
      drawerOpen.value = false;
      ElMessage.error('获取题目失败，请稍后重试！');
    }
  });
};

/**
 * 上一题
 */
const handleThePrevious = () => {
  if (currentQuestionNum.value <= 1) return;

  const data = JSON.parse(sessionStorage.getItem('answerObject') || '[]');
  const question = data.find((item) => item.num === currentQuestionNum.value - 1);

  if (question) {
    currentQuestionData.value = { ...question };
    currentQuestionNum.value -= 1;
    getQuestionInfo();
  }
};

/**
 * 下一题
 */
const handleNextPrevious = () => {
  const data = JSON.parse(sessionStorage.getItem('answerObject') || '[]');
  const nextNum = currentQuestionNum.value + 1;

  if (nextNum > answerRecord.value.length) {
    getQuestion();
  } else {
    const question = data.find((item) => item.num === nextNum);
    if (question) {
      currentQuestionData.value = { ...question };
      currentQuestionNum.value = nextNum;
      getQuestionInfo();
    } else {
      getQuestion();
    }
  }
};

/**
 * 确认答题
 */
const handleConfirm = () => {
  if (!currentQuestionData.value.id) return;

  // 标记题目为已完成
  currentQuestionData.value.finish = true;

  // 获取答案信息
  Answer.value = {
    correct: getCorrectAnswers(currentQuestionData.value),
    selected: getSelectedAnswers(currentQuestionData.value),
  };

  // 错题录入并提交答案，提交成功后会在其内部回调中进行数据合并与保存
  freePracticeError();
};

/**
 * 错题录入接口调用
 */
/**
 * 错题录入/答题提交接口调用
 */
const freePracticeError = () => {
  wrapLoading(async () => {
    try {
      const isCaseQuestion = currentQuestionData.value.questionType === 'CASE_STUDY_QUESTION';
      // 案例题的答案在子题 questionStudyQuestionBos 中，父题 answer 为空时不能用普通题逻辑判断，
      // 否则会出现 selected/correct 都是空数组，被误判为答对。
      const isAnswerCorrect = isCaseQuestion
        ? isCaseAnswerCorrect(currentQuestionData.value)
        : isSameAnswer(Answer.value.selected, Answer.value.correct);
      const caseAnswerCard = Object.entries(caseAnswerObject.value).map(([id, number]) => ({
        id,
        number: Array.isArray(number) ? number : [number],
        questionType: currentQuestionData.value.questionType || '',
      }));
      const params = {
        trainingId: currentData.value?.id || '',
        questionId: currentQuestionData.value.id || '',
        answerCard: isCaseQuestion
          ? caseAnswerCard
          : [
              {
                id: currentQuestionData.value.id || '',
                number: Answer.value.selected || [],
                questionType: currentQuestionData.value.questionType || '',
              },
            ],
        answer: currentQuestionData.value.answer || [],
        errorFlag: isAnswerCorrect ? 1 : 0,
      };

      const res = await submitAnswer(params);
      if (res.code === 200) {
        ElMessage.success(res.msg);

        // 从提交接口返回的 res.data 中获取答案解析和图片并合并到当前题目对象中
        if (res.data) {
          currentQuestionData.value.parse = res.data.parse || '';
          currentQuestionData.value.parseFiles = res.data.parseFiles || [];
          if (res.data.questionFile) {
            currentQuestionData.value.questionFile = res.data.questionFile;
          }
        }

        // 保存答题记录 (更新已包含解析和图片的题目数据)
        const recordIndex = answerRecord.value.findIndex((item) => item.id === currentQuestionData.value.id);
        if (recordIndex > -1) {
          answerRecord.value[recordIndex] = { ...currentQuestionData.value };
        } else {
          answerRecord.value.push({ ...currentQuestionData.value });
        }
        sessionStorage.setItem('answerObject', JSON.stringify(answerRecord.value));
      }
    } catch (error) {
      console.log('答题提交失败: ', error);
      ElMessage.warning('答题提交失败，不影响继续答题');

      // 提交失败时，仍保存当前状态以防导航丢失
      const recordIndex = answerRecord.value.findIndex((item) => item.id === currentQuestionData.value.id);
      if (recordIndex > -1) {
        answerRecord.value[recordIndex] = { ...currentQuestionData.value };
      } else {
        answerRecord.value.push({ ...currentQuestionData.value });
      }
      sessionStorage.setItem('answerObject', JSON.stringify(answerRecord.value));
    }
  });
};

const handleAnswerCase = (data) => {
  caseAnswerObject.value = data;
};

function isCaseAnswerCorrect(question) {
  const childQuestions = question.questionStudyQuestionBos || question.sysActivityStudyQuestionBos || [];
  if (!childQuestions.length) return false;

  return childQuestions.every((item) => isSameAnswer(getSelectedAnswers(item), getCorrectAnswers(item)));
}

function isSameAnswer(selected = [], correct = []) {
  return intersection([...(selected || [])], [...(correct || [])])?.length === correct?.length && selected?.length === correct?.length;
}

/**
 * 离开答题页面确认
 */
const leavePage = () => {
  ElMessageBox.confirm('确定结束刷题吗？', { type: 'warning' }).then(() => {
    emits('init');
    drawerOpen.value = false;
    reset();
  });
};

/**
 * 查看视频
 */
const handleViewVideo = (url) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

/**
 * 选择选项
 */
const selectOption = (option, questionType) => {
  if (currentQuestionData.value?.finish) return;

  switch (questionType) {
    case 'RESOURCE':
    case 'INDETERMINATE_QUESTIONS':
    case 'MULTIPLE': {
      // 多选题/资源题 - 可多选
      const targetOption = currentQuestionData.value.answer?.find((item) => item.number === option.number);
      if (targetOption) {
        targetOption.selected = !targetOption.selected;
      }
      break;
    }
    default:
      // 单选题 - 只能选一个
      currentQuestionData.value.answer?.forEach((item) => {
        if (item.number === option.number) {
          item.selected = true;
        } else {
          item.selected = false;
        }
      });
      break;
  }
};

/**
 * 获取正确答案列表
 */
function getCorrectAnswers(obj) {
  return sortBy((obj?.answer || []).filter((item) => item.correct).map((item) => (item.number || '').toUpperCase()));
}

/**
 * 获取选中答案列表
 */
function getSelectedAnswers(obj) {
  return sortBy((obj?.answer || []).filter((item) => item.selected).map((item) => (item.number || '').toUpperCase()));
}

/**
 * 更新题目答案信息
 */
function getQuestionInfo() {
  Answer.value = {
    correct: getCorrectAnswers(currentQuestionData.value),
    selected: getSelectedAnswers(currentQuestionData.value),
  };
}

/**
 * 判断是否为MP4文件
 */
function isMp4File(url) {
  if (!url) return false;
  const fileName = defile(url);
  const ext = fileName.split('.').pop()?.toLowerCase();
  return ext === 'mp4';
}

function getFilePath(file = {}) {
  return file.filePath || file.fileUrl || file.url || '';
}

function getFileKey(file = {}) {
  return file.id || file.ossId || getFilePath(file);
}

function getPreviewList(files = []) {
  return files
    .filter((item) => !isMp4File(getFilePath(item)))
    .map((item) => defile(getFilePath(item)))
    .filter(Boolean);
}

function getPreviewIndex(image, files = []) {
  const previewList = getPreviewList(files);
  const url = defile(getFilePath(image));
  return previewList.indexOf(url);
}

function getParseFilePreviewList(files = []) {
  return files.map((item) => defile(getFilePath(item))).filter(Boolean);
}

function getParseFilePreviewIndex(image, files = []) {
  const previewList = getParseFilePreviewList(files);
  const url = defile(getFilePath(image));
  return previewList.indexOf(url);
}

// 暴露方法给父组件
defineExpose({
  open: (params = {}) => {
    drawerOpen.value = true;
    currentData.value = params || {};
  },
});
</script>

<style lang="scss" scoped>
.answer-back {
  width: 100%;
  margin: auto;
  font-family: Arial, sans-serif;
  padding: 0 20px 20px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
}

/* 题目部分 */
.question-section {
  flex: 1;
  margin-bottom: 20px;
  width: 70%;
  min-width: 1000px;
  overflow-x: auto;
  overflow-y: auto;
  height: 100%;
  border-radius: 10px;
  margin: 0 auto;
  background-color: #f9f9f9;
  padding: 30px 40px 20px;
  display: flex;
  flex-direction: column;

  &.case-question-layout {
    overflow-y: hidden;
  }
}

.case-content-scroll {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  padding-right: 10px;
}

.option {
  transition: all 0.2s ease;
}

.option:hover {
  background: #257ad6;
  color: #f2f2f2;
}

.option.selected {
  background: #b4dff8;
  color: #37a9eb;
  border-color: #007bff;
}

.option.error {
  background: #ffd5d5;
  color: #e15a5a;
  border-color: #ffd5d5;
}

.option.success {
  background: #b4dff8;
  color: #37a9eb;
  border-color: #007bff;
}

.question-image {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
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

.parse-file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
}

.parse-file-image {
  width: 100px;
  height: 100px;
  cursor: pointer;
}

// 修复flex布局间距问题
.flex.justify-between {
  gap: 10px;
}
</style>
