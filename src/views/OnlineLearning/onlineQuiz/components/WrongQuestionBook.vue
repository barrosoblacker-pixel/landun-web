<template>
  <DrawerDialog v-model="drawerOpen" size="90%" title="错题本" :before-close="handleCancel">
    <div class="question-container" v-loading="loading">
      <!-- 头部信息 -->
      <div class="question-header">
        <el-input class="rounded-input" v-model="searchValue" size="large" placeholder="请输入" :suffix-icon="Search" @keyup.enter="handleInput" />
      </div>
      <!-- 错题展示 -->
      <div class="error-section-list" v-infinite-scroll="loadMore" :infinite-scroll-disabled="busy || !hasMore" infinite-scroll-distance="10">
        <div class="error-section" v-for="(item, index) in questions" :key="index">
          <div :class="['error-section-header', { 'has-case-images': item.questionType === 'CASE_STUDY_QUESTION' && item.questionFile?.length }]">
            <h3>
              <span>{{ `【${QUESTION_CONFIG_TYPE[item.questionType || '']}】` }}</span
              >{{ item.description }}
            </h3>
          </div>
          <!-- 案例题的图片/视频展示在题干下方、题目（子题）上方 -->
          <div
            v-if="item.questionType === 'CASE_STUDY_QUESTION' && item.questionFile?.length"
            :class="['case-study-image-box', 'overflow-y-auto', `grid-${item.questionFile.length > 9 ? 9 : item.questionFile.length}`]">
            <div v-for="image in item.questionFile" :key="image.ossId || getFileUrl(image)" class="question-image-item">
              <div v-if="isMp4File(getFileUrl(image))" class="video-wrapper" @click="() => handleViewVideo(getFileUrl(image))">
                <el-image class="video-snapshot cursor-pointer" :src="defile(getFileUrl(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                <img src=" @/assets/images/play.png" class="play-icon cursor-pointer" />
              </div>
              <el-image
                v-else
                class="question-image"
                :src="defile(getFileUrl(image)) || ''"
                :preview-src-list="getPreviewList(item.questionFile)"
                :initial-index="getPreviewIndex(image, item.questionFile)"
                alt="题目相关图片" />
            </div>
          </div>
          <div class="error">
            <!-- 非案例题的图片/视频展示（与选项并排） -->
            <div
              v-if="item.questionType !== 'CASE_STUDY_QUESTION' && item.questionFile?.length"
              :class="['error-image-box', 'overflow-y-auto', `grid-${item.questionFile.length > 9 ? 9 : item.questionFile.length}`]">
              <div v-for="image in item.questionFile" :key="image.ossId || getFileUrl(image)" class="question-image-item">
                <div v-if="isMp4File(getFileUrl(image))" class="video-wrapper" @click="() => handleViewVideo(getFileUrl(image))">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(getFileUrl(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src=" @/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFileUrl(image)) || ''"
                  :preview-src-list="getPreviewList(item.questionFile)"
                  :initial-index="getPreviewIndex(image, item.questionFile)"
                  alt="题目相关图片" />
              </div>
            </div>

            <div v-if="item.questionType !== 'CASE_STUDY_QUESTION'" class="error-options">
              <div
                v-for="(questionItem, index) in item.answer"
                :key="index"
                class="error-option"
                :class="{
                  success: questionItem.selected, // bookError: questionItem.correct ? !questionItem.selected : questionItem.selected
                }">
                <span>{{ `${questionItem?.number || ''}、` }}</span>
                <span>{{ questionItem.content }}</span>
              </div>
            </div>
            <CaseQuestionAnswer v-else :list="getCaseQuestionList(item)" readonly />
          </div>
          <div class="note" style="display: flex">
            <div style="margin-right: 10px" v-if="!arraysEqual(item?.selected || [], item?.correct || []) && item?.selected?.length">
              <span style="color: red; font-weight: 700">{{ '错误,您的答案为：' }}</span>
              <span style="margin-left: 5px">{{ item?.selected?.join('、') || '' }}</span>
            </div>
            <div v-if="item.questionType !== 'CASE_STUDY_QUESTION'">
              <span style="color: red">{{ '正确答案:' }}</span>
              <span style="margin-left: 5px">{{ item?.correct?.join('、') || '' }}</span>
            </div>
          </div>
          <div v-if="item?.parse?.length" style="padding: 20px 40px 10px">
            <span>{{ '答案解析:' }}</span
            ><span>{{ item?.parse }}</span>
          </div>
          <div v-if="item.parseFiles && item.parseFiles.length > 0" class="case_parse-file-list">
            <!-- 案例题子题的答案解析图片由后端 parseFiles 回显。 -->
            <el-image
              v-for="image in item.parseFiles"
              :key="image.id"
              class="case_parse-file-image"
              :src="defile(image.filePath) || ''"
              :preview-src-list="getParseFilePreviewList(item.parseFiles)"
              :initial-index="getParseFilePreviewIndex(image, item.parseFiles)"
              fit="cover"
              alt="答案解析图片" />
          </div>
        </div>
      </div>
    </div>
  </DrawerDialog>
  <!-- 视频播放弹框 -->
  <el-dialog title="播放视频" v-model="videoDialog" width="50%" destroy-on-close>
    <video style="height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl || '')"></video>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { queryWrongQuestionBook } from '@/data/onlineLearningApi/onlineQuizApi';
import { Search } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import type { answerQuestionListItem } from '@/data/onlineLearningApi/eventManagementType';
import { differenceWith, isEmpty, isEqual } from 'lodash';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import CaseQuestionAnswer from './caseQuestionAnswer.vue';

const userInfo = useUserStore();
const { userIdentity } = storeToRefs(userInfo);

// 答题板开关
const drawerOpen = ref(false);
// 查询关键词
const searchValue = ref<string>('');
// 题目数据
const questions = ref<Array<answerQuestionListItem>>([]);
// 加载状态
const busy = ref(false);
// 是否还有更多数据
const hasMore = ref(true);
// 当前页码
const currentPage = ref(1);
// 视频播放开关
const videoDialog = ref(false);
const loading = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');
const PAGE_SIZE = 10;

const params = computed(() => ({
  answerUserId: userIdentity.value?.id,
  description: searchValue.value || undefined,
  page: currentPage.value,
  pageSize: PAGE_SIZE,
}));
const getParseFilePreviewList = (files: Array<{ filePath?: string }> = []) => {
  return files.map((item) => defile(item.filePath || '')).filter(Boolean);
};

const getParseFilePreviewIndex = (image: { filePath?: string }, files: Array<{ filePath?: string }> = []) => {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath || '');
  return previewList.indexOf(url);
};
const formatQuestions = (list: Array<answerQuestionListItem>) =>
  list.map((question) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const correctAnswerList = (question?.answer || []).filter((item: any) => item.correct)?.map((item: any) => (item.number || '').toUpperCase());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selectedAnswerList = (question?.answer || []).filter((item: any) => item.selected)?.map((item: any) => (item.number || '').toUpperCase());
    const data = defile(question.url || '').split('.');
    const fileFlag = data[data.length - 1] == 'mp4';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const questionFile = (question as any).fileList || question.questionFile || [];

    return {
      ...question,
      questionFile,
      correct: correctAnswerList,
      selected: selectedAnswerList,
      fileFlag,
    };
  });

const getCaseQuestionList = (question: answerQuestionListItem) => question.sysActivityStudyQuestionBos ?? question.questionStudyQuestionBos ?? [];

const resetList = () => {
  busy.value = false;
  hasMore.value = true;
  questions.value = [];
  currentPage.value = 1;
};

const loadMore = async () => {
  if (busy.value || !hasMore.value) return;
  busy.value = true;
  loading.value = true;
  try {
    const res = await queryWrongQuestionBook(params.value);
    const newQuestions = formatQuestions((res?.rows || []) as Array<answerQuestionListItem>);

    questions.value = [...questions.value, ...newQuestions];
    currentPage.value += 1;

    if (typeof res?.total === 'number') {
      hasMore.value = questions.value.length < res.total;
    } else {
      hasMore.value = newQuestions.length >= PAGE_SIZE;
    }
  } catch (error) {
    console.error('Failed to load more questions', error);
    hasMore.value = false;
  } finally {
    busy.value = false;
    loading.value = false;
  }
};

// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

interface QuestionFileType {
  fileName?: string;
  fileUrl?: string;
  filePath?: string;
  ossId?: string;
  id?: string | number;
}

// 获取文件 URL/Path
const getFileUrl = (file: QuestionFileType) => file?.filePath || file?.fileUrl || '';

// 辅助函数：判断文件类型是否为 mp4
function isMp4File(url: string) {
  const data = defile(url || '').split('.');
  return data[data.length - 1] === 'mp4';
}

const getPreviewList = (files?: Array<QuestionFileType>) => {
  if (!files) return [];
  return files
    .filter((item) => !isMp4File(getFileUrl(item)))
    .map((item) => defile(getFileUrl(item)))
    .filter(Boolean);
};

const getPreviewIndex = (image: QuestionFileType, files?: Array<QuestionFileType>) => {
  const previewList = getPreviewList(files);
  const url = defile(getFileUrl(image));
  return previewList.indexOf(url);
};

// 判断答案是否正确
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const arraysEqual = (arr1: Array<any>, arr2: Array<any>) => {
  // 如果两个数组长度不同，则直接返回 false
  if (arr1.length !== arr2.length) return false;

  // 检查 arr1 是否包含 arr2 的所有元素（忽略顺序）
  const diff1 = differenceWith(arr1, arr2, isEqual);
  // 检查 arr2 是否包含 arr1 的所有元素（忽略顺序）
  const diff2 = differenceWith(arr2, arr1, isEqual);

  // 如果两个方向都没有差异，说明两个数组相等
  return isEmpty(diff1) && isEmpty(diff2);
};

const handleInput = () => {
  resetList();
  loadMore();
};

const handleCancel = () => {
  searchValue.value = '';
  resetList();
  drawerOpen.value = false;
};

// 初始加载
const handleInitQuestionList = () => {
  resetList();
  drawerOpen.value = true;
  loadMore();
};

defineExpose({
  init: () => handleInitQuestionList(),
});
</script>

<style lang="scss" scoped>
@use '../styles/questionBook.scss';

.error-image-box,
.case-study-image-box {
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
.case_parse-file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
}
.case_parse-file-image {
  width: 100px;
  height: 100px;
  cursor: pointer;
}
.case-study-image-box {
  padding: 0 10px 20px !important;
}

.error-section-header.has-case-images {
  margin-bottom: 20px !important;
}
</style>
