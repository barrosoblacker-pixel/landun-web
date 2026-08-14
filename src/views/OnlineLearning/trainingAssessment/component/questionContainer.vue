<template>
  <DrawerDialog v-model="drawerOpen" size="90%" :title="dynamicTitle" :before-close="handleCancel" :show-close="false">
    <template #header>
      <div class="flex items-center w-full">
        <div class="flex items-center gap-10px cursor-pointer" @click="handleCancel">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <span class="text-base color-[#027EFA]">{{ dynamicTitle }}</span>
        </div>
      </div>
    </template>

    <div class="question-container" v-loading="loading">
      <!-- 错题展示列表 -->
      <div class="error-section-list" v-infinite-scroll="loadMore" infinite-scroll-disabled="busy" infinite-scroll-distance="10">
        <div class="error-section" v-for="(item, index) in questions" :key="item.id || index">
          <div class="question-description">【{{ QUESTION_CONFIG_TYPE[item.questionType] }}】 {{ item.description }}</div>

          <div class="error-content">
            <div class="error-image-box" v-if="item.questionFile?.length">
              <div v-for="image in item.questionFile" :key="getFileKey(image)" class="question-image-item">
                <div v-if="isMp4File(getFilePath(image))" class="video-preview" @click="() => handleViewVideo(getFilePath(image))">
                  <el-image
                    class="question-video-cover"
                    :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'"
                    fit="cover" />
                  <img src="@/assets/images/play.png" class="play-icon" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFilePath(image)) || ''"
                  :preview-src-list="getPreviewList(item.questionFile)"
                  :initial-index="getPreviewIndex(image, item.questionFile)"
                  fit="cover"
                  alt="题目相关图片" />
              </div>
            </div>

            <div v-if="item.questionType !== 'CASE_STUDY_QUESTION'" class="error-options">
              <div v-for="(option, oIndex) in item.answer" :key="oIndex" class="error-option" :class="getOptionClass(item, option)">
                <span class="option-number">{{ option.number }}、</span>
                <span class="option-content">{{ option.content }}</span>
              </div>
            </div>
            <div v-else class="question-case-answer">
              <CaseQuestionAnswer :list="getCaseQuestionList(item)" readonly />
            </div>
          </div>

          <div class="answer-footer">
            <div v-if="item.errorFlag === 0 && getUserAnswer(item) !== '未作答'" class="user-answer-block">
              <span class="label-error">错误，您的答案为：</span>
              <span class="value-text">{{ getUserAnswer(item) }}</span>
            </div>

            <!-- 正确答案始终显示 -->
            <div class="correct-answer-block" v-if="item.questionType !== 'CASE_STUDY_QUESTION'">
              <span class="label-error">正确答案：</span>
              <span class="value-success">{{ getCorrectAnswer(item) }}</span>
            </div>
          </div>

          <div class="analysis-content" v-if="item?.parse?.length">
            <span>答案解析：</span>
            <span>{{ item?.parse }}</span>
          </div>
          <div v-if="item?.parseFiles?.length" class="parse-file-list">
            <!-- 后端返回 parseFiles 用于回显答案解析图片。 -->
            <el-image
              v-for="image in item.parseFiles"
              :key="getFileKey(image)"
              class="parse-file-image"
              :src="defile(getFilePath(image)) || ''"
              :preview-src-list="getParseFilePreviewList(item.parseFiles)"
              :initial-index="getParseFilePreviewIndex(image, item.parseFiles)"
              fit="cover"
              alt="答案解析图片" />
          </div>
        </div>

        <el-empty v-if="!loading && questions.length === 0" description="暂无记录" />
      </div>
    </div>
  </DrawerDialog>
  <!-- 视频播放弹框 -->
  <el-dialog title="播放视频" v-model="videoDialog" width="50%" destroy-on-close>
    <video style="height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl || '')"></video>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import { getQuestionCardCollection } from '@/data/onlineLearningApi/trainingAssessment.js';
import { defile } from '@/utils/jsencrypt';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';
const QUESTION_CONFIG_TYPE = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
  RESOURCE: '看图/视频答题',
  CASE_STUDY_QUESTION: '案例题',
  INDETERMINATE_QUESTIONS: '不定项题',
};
// --- 状态定义 ---
const drawerOpen = ref(false);
const searchValue = ref('');
const questions = ref([]);
const busy = ref(false);
const hasMore = ref(true);
const currentPage = ref(1);
const loading = ref(false);
const videoDialog = ref(false);
const videoDialogUrl = ref('');

// 内部筛选条件
const currentFilter = ref({
  trainingId: '',
  errorFlag: '', // 0: 错题，1: 对题 (根据需求调整)
});

// --- 请求参数 ---
const params = computed(() => ({
  trainingId: currentFilter.value.trainingId || undefined,
  errorFlag: currentFilter.value.errorFlag !== '' ? currentFilter.value.errorFlag : undefined,
  description: searchValue.value || undefined,
  page: currentPage.value,
  pageSize: 10,
}));

const loadMore = async () => {
  if (busy.value || !hasMore.value) return;
  busy.value = true;
  loading.value = true;

  try {
    const res = await getQuestionCardCollection(params.value);
    if (res?.code !== 200) return;
    drawerOpen.value = true;
    const newList = res?.data?.detailList || [];

    if (newList.length === 0) {
      hasMore.value = false;
      return;
    }

    const formattedList = newList.map((item) => {
      let selectedOpts = [];
      if (item.answerCard && item.answerCard.length > 0) {
        item.answerCard.forEach((card) => {
          if (card.number && Array.isArray(card.number)) {
            selectedOpts = [...selectedOpts, ...card.number];
          }
        });
      } else if (item.answer && item.answer.length > 0) {
        selectedOpts = item.answer.filter((opt) => opt.selected === true).map((opt) => opt.number);
      }

      // 提取正确答案
      const correctOpts = (item.answer || []).filter((opt) => opt.correct === true).map((opt) => opt.number);

      return {
        ...item,
        _selectedList: selectedOpts.map((s) => s.toUpperCase()),
        _correctList: correctOpts.map((c) => c.toUpperCase()),
      };
    });

    questions.value = [...questions.value, ...formattedList];
    hasMore.value = newList.length >= (params.value.pageSize || 10);
  } catch (error) {
    console.error('Failed to load questions:', error);
    hasMore.value = false;
  } finally {
    busy.value = false;
    loading.value = false;
  }
};

const handleCancel = () => {
  searchValue.value = '';
  questions.value = [];
  currentPage.value = 1;
  hasMore.value = true;
  drawerOpen.value = false;
};

const dynamicTitle = computed(() => {
  if (currentFilter.value.errorFlag == '0') {
    return '答错题目详情';
  } else {
    return '答对题目详情';
  }
});

// --- 初始化方法 ---
const handleInitQuestionList = (initParams = {}) => {
  currentFilter.value = {
    trainingId: initParams.trainingId || '',
    errorFlag: initParams.errorFlag !== undefined ? String(initParams.errorFlag) : '0', // 默认查错题
  };
  questions.value = [];
  currentPage.value = 1;
  hasMore.value = true;
  searchValue.value = '';
  // drawerOpen.value = true;
  setTimeout(() => {
    loadMore();
  }, 0);
};

// 计算选项样式类名
const getOptionClass = (item, option) => {
  const isSelected = item._selectedList.includes(option.number);
  const isCorrect = option.correct;

  if (isSelected && isCorrect) {
    // 选中且正确
    return 'option-selected-correct';
  }

  if (isSelected && !isCorrect) {
    // 选中但错误
    return 'option-selected-error';
  }

  if (!isSelected && isCorrect) {
    return 'option-unselected-correct';
  }

  // 普通未选 -> 灰色
  return 'option-normal';
};

const getUserAnswer = (item) => {
  if (!item._selectedList || item._selectedList.length === 0) return '未作答';
  return item._selectedList.join(', ');
};

const getCorrectAnswer = (item) => {
  if (!item._correctList || item._correctList.length === 0) return '-';
  return item._correctList.join(', ');
};

// 案例题子题字段根据接口来源不同可能不一致，这里统一给展示组件。
const getCaseQuestionList = (question) => question.sysActivityStudyQuestionBos ?? question.questionStudyQuestionBos ?? [];

const handleViewVideo = (url) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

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

defineExpose({
  init: handleInitQuestionList,
});
</script>

<style lang="scss" scoped>
.question-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.error-section-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.error-section {
  width: 65%;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #f9f9f9;
  padding: 24px;
  margin-bottom: 16px;
  border-radius: 10px;
  box-sizing: border-box;
}

.question-description {
  font-size: 15px;
  color: #303133;
  line-height: 1.6;
  margin-bottom: 20px;
  font-weight: 500;
}

.error-content {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.error-image-box {
  width: 50%;
  max-height: 260px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, 100px);
  gap: 8px;
  align-content: start;
}

.question-image-item {
  width: 100px;
  height: 100px;
  overflow: hidden;
  position: relative;
  border-radius: 8px;
}

.video-preview {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.question-video-cover,
.question-image {
  width: 100%;
  height: 100%;
  min-height: unset !important;
  max-height: unset !important;
  object-fit: cover;
  cursor: pointer;
}

.play-icon {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  cursor: pointer;
}

.error-options {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 12px;
}

.error-option {
  padding: 12px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.5;
  cursor: default;
  display: flex;
  align-items: flex-start;
  border: 1px solid transparent;
  transition: all 0.2s;

  .option-number {
    font-weight: bold;
    margin-right: 8px;
    min-width: 20px;
    color: inherit;
  }
}

.option-selected-correct,
.option-unselected-correct {
  background-color: #d3ecfa;
  color: #37a9eb;
}

.option-selected-error {
  background-color: #fef0f0;
  color: #f56c6c;
}

.option-normal {
  background: #edecec;
  color: #606266;
}

.answer-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  font-size: 14px;
  line-height: 1.5;

  .label-error {
    color: #f56c6c;
    font-weight: 700;
  }

  .value-text {
    color: #606266;
    margin-left: 4px;
    font-weight: 500;
  }

  .value-success {
    font-weight: 500;
    margin-left: 4px;
  }
}

.analysis-content {
  padding-top: 16px;
  color: #303133;
  font-size: 14px;
  line-height: 1.6;
}

.parse-file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 12px;
}

.parse-file-image {
  width: 160px;
  height: 120px;
  border-radius: 8px;
  cursor: pointer;
}

.question-case-answer {
  flex: 1;
  min-width: 0;

  :deep(.case_options) {
    width: 100%;
    max-width: 520px;
  }

  :deep(.case_option) {
    width: 100%;
    box-sizing: border-box;
  }
}
</style>
