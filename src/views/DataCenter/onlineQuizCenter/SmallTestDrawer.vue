<template>
  <el-drawer class="small-test-drawer" v-model="drawerOpen" size="90%" destroy-on-close title="详情" :before-close="reset" @opened="handeldhskad">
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
          <div class="exam-header-action">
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
            <div
              v-for="(item, index) in questionsList"
              :key="item?.id"
              class="progress-item"
              :class="{
                active: currentQuestionIndex === index,
                question_select: Object.keys(answerObject).includes(String(item?.id)),
                question_wrong: item?.isRight == false,
              }"
              @click="goToQuestion(index)">
              {{ index + 1 }}
            </div>
          </div>
        </div>
        <!-- 题目展示 -->
        <div class="question-section" v-if="questionsList.length">
          <div class="question-section-header">
            <div class="question-header-content">
              <h3>
                <span>{{ `【${QUESTION_CONFIG_TYPE[currentQuestion.questionType || '']}】` }}</span
                ><span>{{ `（${currentQuestion.score}分）` }}</span>
              </h3>
              <div class="description-text">
                {{ currentQuestion?.description || '' }}
              </div>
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
                }">
                <span>{{ `${option?.number || ''}、`.toUpperCase() }}</span>
                <span>{{ option.content }}</span>
              </div>
            </div>
          </div>
          <template v-else>
            <div class="case-header-scroll-container" v-if="currentQuestion.questionFile?.length">
              <div class="case-study-image-box">
                <div v-for="image in currentQuestion.questionFile" :key="getFileKey(image)" class="question-image-item">
                  <div v-if="isMp4File(getFilePath(image))" class="video-wrapper" @click="() => handleViewVideo(getFilePath(image))">
                    <el-image
                      class="video-snapshot cursor-pointer"
                      :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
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
            </div>
            <CaseQuestionAnswer :list="currentQuestion.questionStudyQuestionBos ?? []" :readonly="true" />
          </template>
          <div class="note" style="display: flex">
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
            <div v-if="currentQuestion.questionType !== 'CASE_STUDY_QUESTION'">
              <span style="color: red">{{ '正确答案:' }}</span>
              <span style="margin-left: 5px">{{ Answer?.correct?.join('、') || '' }}</span>
            </div>
          </div>
          <div v-if="currentQuestion?.parse?.length" class="detail_analysis">
            <span>{{ '答案解析：' }}</span>
            <span>{{ currentQuestion?.parse }}</span>
          </div>
          <div v-if="currentQuestion?.parseFiles?.length" class="parse-file-list">
            <el-image
              v-for="image in currentQuestion.parseFiles"
              :key="getFileKey(image)"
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
  </el-drawer>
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

<script setup lang="ts">
import alarmClock from '@/assets/images/alarmClock.png';
import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import score from '@/assets/images/score.svg?url';
import { queryQuestionPracticeDetail } from '@/data/onlineLearningApi/onlineQuizApi';
import { defile } from '@/utils/jsencrypt';
import { dayjs } from 'element-plus';
import type { answerObj, answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { sortBy } from 'lodash';
import { intersection } from 'remeda';
import { computed, nextTick, ref, watch } from 'vue';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';
// 定义当前题目索引
const currentQuestionIndex = ref(0);
const drawerOpen = ref(false);
const loading = ref(false);
// 答案列表
const answerObject = ref<Record<string, string | Array<string>>>({});
// 当前题目------正确答案、选择选项
const Answer = ref<answerObj>({});
// 题目数据
const questionsList = ref<Array<answerQuestionListItem>>([]);
// 滚动实例
const progressSectionRef = ref();
// 练习实例详情
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const testDetail = ref<any>({});
// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');
// 详情---测试用时时间
const timeLog = ref<{ minutes?: string; seconds?: string }>({});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const queryParams = ref<any>({});

// 答题板开启后事件
const handeldhskad = async () => {
  nextTick(async () => {
    if (drawerOpen.value) {
      loading.value = true;
      const detailId = queryParams.value?.practiceType === 'QUICK' ? queryParams.value?.groupId || '' : queryParams.value?.id || '';
      await queryQuestionPracticeDetail(detailId)
        .then((res) => {
          testDetail.value = res?.data || {};
          questionsList.value = res?.data?.questions || [];
          const startTime = dayjs(res.data?.startTime).valueOf();
          const endTime = dayjs(res.data?.endTime).valueOf();
          // 计算时间差（以毫秒为单位）
          let differenceMs = endTime - startTime;
          // 将时间差转换为分钟和秒
          let minutes = Math.floor(differenceMs / 60000); // 每分钟有60000毫秒
          let seconds = Math.floor((differenceMs % 60000) / 1000); // 剩余的毫秒转换成秒
          timeLog.value = { minutes: String(minutes || ''), seconds: String(seconds) };
        })
        .catch(() => {
          reset();
        })
        .finally(() => {
          loading.value = false;
        });
    }
  });
};

// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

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

const reset = () => {
  questionsList.value = [];
  answerObject.value = {};
  currentQuestionIndex.value = 0;
  Answer.value = {};
  drawerOpen.value = false;
};

const currentQuestion = computed(() => {
  const obj = questionsList.value?.[currentQuestionIndex.value || 0] || {};
  return obj;
});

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
};

defineExpose({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  open: (params: any) => {
    drawerOpen.value = true;
    queryParams.value = params || {};
  },
});
</script>

<style lang="scss" scoped>
@use './styles/answerblack.scss' as *;

:deep(.small-test-drawer) {
  .el-drawer__body {
    overflow: hidden !important;
    height: 100%;
    box-sizing: border-box;

    & > div {
      height: 100%;
    }
  }
}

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

.question-image-box {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 8px !important;
  width: 100% !important;
  max-height: unset !important;

  .question-image-item {
    width: 100px !important;
    height: 100px !important;
    overflow: hidden !important;
    position: relative !important;
    border-radius: 4px !important;
    aspect-ratio: unset !important;
    max-width: unset !important;
    max-height: unset !important;

    .question-image {
      width: 100% !important;
      height: 100% !important;
      min-height: unset !important;
      max-height: unset !important;
      object-fit: cover !important;
      cursor: pointer !important;
    }

    .video-wrapper {
      position: relative !important;
      width: 100% !important;
      height: 100% !important;

      .video-snapshot {
        width: 100% !important;
        height: 100% !important;
        min-height: unset !important;
        max-height: unset !important;
        object-fit: cover !important;
        cursor: pointer !important;
      }

      .play-icon {
        position: absolute !important;
        left: 50% !important;
        top: 50% !important;
        transform: translate(-50%, -50%) !important;
        width: 30px !important;
        height: 30px !important;
        cursor: pointer !important;
      }
    }
  }
}

.case-study-image-box {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
  padding-bottom: 10px;
  flex-shrink: 0;
  box-sizing: border-box;

  .question-image-item {
    width: 100px;
    height: 100px;
    overflow: hidden;
    position: relative;
    border-radius: 7px;
    flex-shrink: 0;

    .question-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      cursor: pointer;
    }

    .video-wrapper {
      position: relative;
      width: 100%;
      height: 100%;

      .video-snapshot {
        width: 100%;
        height: 100%;
        object-fit: cover;
        cursor: pointer;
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

.question-header-content {
  flex: 1;
  margin-right: 20px;
  min-width: 0;

  h3 {
    margin: 0;
  }

  .description-text {
    font-size: 14px;
    line-height: 1.6;
    color: #333;
    margin-top: 10px;
  }
}

.case-header-scroll-container {
  max-height: 250px;
  overflow-y: auto;
  width: 100%;
  padding: 0 40px 10px;
  margin-bottom: 20px;
  border-bottom: 1px dashed #e4e7ed;
  box-sizing: border-box;
  flex-shrink: 0;

  .case-description-text {
    font-size: 14px;
    line-height: 1.6;
    color: #333;
    margin-bottom: 12px;
  }

  .case-study-image-box {
    padding-bottom: 0;
  }
}
</style>
