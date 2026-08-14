<template>
  <DrawerDialog v-model="drawerOpen" size="90%" destroy-on-close :before-close="leavePage" @opened="handleQuick">
    <template #header>
      <div class="flex items-center gap-5px cursor-pointer" @click="leavePage">
        <el-icon :size="20"><Back /></el-icon>
        <span class="text-[16px]">{{ '在线答题' }}</span>
      </div>
    </template>
    <div class="h-full pb-50px" v-loading="loading">
      <div class="answer-back">
        <!-- 题目展示 -->
        <div class="question-section flex-1 mb-20px w-full min-w-1000px overflow-x-auto h-full rounded-10px">
          <div class="flex justify-between mb-[40px]">
            <div style="padding: 0 50px 0 0">
              <h3 class="text-[14px]">
                <span>{{ `【${ANSWER_QUESTION_TYPE[answerQuestion?.questionType || ''] ?? ''}】` }}</span>
                <span>{{ `（${answerQuestion?.score ?? ''}分）` }}</span> {{ answerQuestion?.description || '' }}
              </h3>
            </div>
            <!-- 导航按钮 -->
            <div class="flex justify-between">
              <el-button round color="#09A7FF" style="color: #fff; height: 30px" :disabled="answerQuestion?.num === 1" @click="handleThePrevious">
                上一题
              </el-button>
              <el-button round color="#09A7FF" style="color: #fff; height: 30px" :disabled="!answerQuestion?.finish" @click="handleNextPrevious">
                下一题
              </el-button>
              <el-button round color="#FF9846" style="color: #fff; height: 30px" :disabled="answerQuestion?.finish" @click="handleConfirm">
                确认
              </el-button>
            </div>
          </div>
          <div
            v-if="answerQuestion.questionType !== 'CASE_STUDY_QUESTION'"
            class="px-10px flex justify-between gap-20px overflow-hidden w-full h-auto">
            <div
              v-if="answerQuestionFiles.length"
              :class="['question-image-box', 'overflow-y-auto', 'flex-1', `grid-${answerQuestionFiles.length > 9 ? 9 : answerQuestionFiles.length}`]">
              <div v-for="image in answerQuestionFiles" :key="image.id || image.filePath" class="question-image-item">
                <div v-if="isMp4File(image.filePath)" class="video-wrapper" @click="() => handleViewVideo(image.filePath)">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(image.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(image.filePath) || ''"
                  :preview-src-list="getPreviewList(answerQuestionFiles)"
                  :initial-index="getPreviewIndex(image, answerQuestionFiles)"
                  alt="题目相关图片" />
              </div>
            </div>
            <div class="w-50% flex flex-col gap-25px px-30px">
              <div
                v-for="option in answerQuestion?.answer || []"
                :key="option.number"
                class="px-15px py-10px border-0 bg-[#edecec] rounded-5px cursor-pointer option"
                :class="{
                  selected: option.selected,
                }"
                @click="selectOption(option, answerQuestion?.questionType || '')">
                <span>{{ `${option?.number || ''}、`.toUpperCase() }}</span>
                <span>{{ option.content }}</span>
              </div>
            </div>
          </div>
          <template v-else>
            <div
              v-if="answerQuestionFiles.length"
              :class="[
                'question-image-box',
                'case-image-box',
                'overflow-y-auto',
                'flex-1',
                `grid-${answerQuestionFiles.length > 9 ? 9 : answerQuestionFiles.length}`,
              ]">
              <div v-for="image in answerQuestionFiles" :key="image.id || image.filePath" class="question-image-item">
                <div v-if="isMp4File(image.filePath)" class="video-wrapper" @click="() => handleViewVideo(image.filePath)">
                  <el-image class="video-snapshot cursor-pointer" :src="defile(image.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img src="@/assets/images/play.png" class="play-icon cursor-pointer" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(image.filePath) || ''"
                  :preview-src-list="getPreviewList(answerQuestionFiles)"
                  :initial-index="getPreviewIndex(image, answerQuestionFiles)"
                  alt="题目相关图片" />
              </div>
            </div>
            <CaseQuestionAnswer
              ref="caseQuestionAnswerRef"
              @update-answer-obj="handleAnswerCase"
              :list="answerQuestion.questionStudyQuestionBos ?? []"
              :readonly="Boolean(answerQuestion?.finish)" />
          </template>
          <template v-if="answerQuestion?.finish">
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
              <div v-if="answerQuestion.questionType !== 'CASE_STUDY_QUESTION'">
                <span style="color: red">{{ '正确答案:' }}</span>
                <span style="margin-left: 5px">{{ Answer?.correct?.join('、') || '' }}</span>
              </div>
            </div>
            <div class="px-40px py-10px">
              <span>{{ '答案解析：' }}</span>
              <span>{{ answerQuestion?.parse ?? '暂无' }}</span>
            </div>
            <div v-if="answerQuestion?.parseFiles && answerQuestion.parseFiles.length > 0" class="parse-file-list px-40px">
              <!-- 后端返回 parseFiles 用于回显答案解析图片。 -->
              <el-image
                v-for="image in answerQuestion.parseFiles"
                :key="image.id"
                class="parse-file-image"
                :src="defile(image.filePath) || ''"
                :preview-src-list="getParseFilePreviewList(answerQuestion.parseFiles)"
                :initial-index="getParseFilePreviewIndex(image, answerQuestion.parseFiles)"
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

<script setup lang="ts">
import { quicklyPractice, freePracticeErrorApi } from '@/data/onlineLearningApi/onlineQuizApi';
import { defile } from '@/utils/jsencrypt';
import type { answerObj, answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { intersection } from 'remeda';
import { Back } from '@element-plus/icons-vue';
import { ANSWER_QUESTION_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import { useLoading } from '@/composables/useLoading';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { sortBy } from 'lodash';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import CaseQuestionAnswer from './caseQuestionAnswer.vue';
const { userIdentity } = storeToRefs(useUserStore());
const emits = defineEmits(['init']);
const { loading, wrapLoading } = useLoading();
const answerRecord = ref<answerQuestionListItem[]>([]);
const drawerOpen = ref<boolean>(false);
const currentGroupId = ref<string>('');
const generateGroupId = () => {
  return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};
// 当前题目------正确答案、选择选项
const Answer = ref<answerObj>({
  correct: undefined,
  selected: undefined,
});
const caseQuestionAnswerRef = ref<InstanceType<typeof CaseQuestionAnswer> | null>(null);
const caseAnswerObject = ref<Record<string, string | Array<string>>>({});

// 题目数据
const questionData = ref<answerQuestionListItem[]>([]);
// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');
// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};
onMounted(() => {
  reset();
  window.addEventListener('beforeunload', function (event) {
    if (drawerOpen.value) event.preventDefault();
  });
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handleBeforeUnload(event: any) {
  if (drawerOpen.value) event.preventDefault();
}

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload);
});

onBeforeRouteLeave(() => {
  if (drawerOpen.value) {
    ElMessageBox.confirm('确定结束刷题吗？', { type: 'warning' }).then(() => {
      // 刷新父组件数据 主要是 错题本数量
      emits('init');

      drawerOpen.value = false;
      reset();
    });
  }
});

const answerQuestion = computed(() => questionData.value?.[0] ?? {});
type QuestionFileLike = {
  id?: string | number;
  filePath?: string;
};
type QuestionFileWithPath = QuestionFileLike & {
  filePath: string;
};

// 快速刷题接口返回题目附件字段为 files，页面只按该字段渲染。
const answerQuestionFiles = computed<QuestionFileWithPath[]>(() => {
  const question = answerQuestion.value as answerQuestionListItem & { files?: QuestionFileLike[] };
  return (question.files ?? [])
    .filter((file) => Boolean(file.filePath))
    .map((file) => ({
      id: file.id,
      filePath: file.filePath as string,
    }));
});

const getPreviewList = (files: QuestionFileWithPath[] = []) => {
  return files
    .filter((item) => !isMp4File(item.filePath))
    .map((item) => defile(item.filePath))
    .filter(Boolean);
};

const getPreviewIndex = (image: QuestionFileWithPath, files: QuestionFileWithPath[] = []) => {
  const previewList = getPreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
};

const getParseFilePreviewList = (files: answerQuestionListItem['parseFiles'] = []) => files.map((item) => defile(item.filePath)).filter(Boolean);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getParseFilePreviewIndex = (image: any, files: answerQuestionListItem['parseFiles'] = []) => {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
};

// 答题板开启后事件
const handleQuick = () => {
  getQuestion();
};

// 获取题目
const getQuestion = () => {
  wrapLoading(async () => {
    if (drawerOpen.value) {
      await quicklyPractice()
        .then(async (res) => {
          questionData.value = [{ ...res?.data?.[0], num: answerRecord.value?.length ? answerRecord.value?.length + 1 : 1 }];
        })
        .catch(() => {
          reset();
          drawerOpen.value = false;
          ElMessage.error('获取题目失败，请稍后重试！');
        });
    }
  });
};

// 上一题获取
const handleThePrevious = () => {
  const data = JSON.parse(sessionStorage.getItem('answerObject') || '[]') as answerQuestionListItem[];
  const question = data.find((item) => {
    if (answerQuestion.value?.num) {
      return item.num === answerQuestion.value?.num - 1;
    } else {
      return null;
    }
  });
  questionData.value = [{ ...question }];
  getQuestionInfo();
};

// 下一题获取
const handleNextPrevious = () => {
  if (answerQuestion.value.num === answerRecord.value?.length) {
    getQuestion();
  } else {
    const data = JSON.parse(sessionStorage.getItem('answerObject') || '[]') as answerQuestionListItem[];
    const question = data.find((item) => {
      if (answerQuestion.value?.num) {
        return item.num === answerQuestion.value?.num + 1;
      } else {
        return null;
      }
    });
    questionData.value = [question || {}];
    getQuestionInfo();
  }
};

const handleConfirm = () => {
  questionData.value[0].finish = true;
  // console.log(answerQuestion.value, 'answerQuestion');

  Answer.value = {
    correct: getCorrectAnswers(answerQuestion.value),
    selected: getSelectedAnswers(answerQuestion.value),
  };
  answerRecord.value.push(questionData.value[0]);
  sessionStorage.setItem('answerObject', JSON.stringify(answerRecord.value));

  // 自由练习错误入错题本
  freePracticeError();
};

const handleAnswerCase = (data: Record<string, string | Array<string>>) => {
  caseAnswerObject.value = data;
};

const freePracticeError = () => {
  wrapLoading(async () => {
    const params = {
      id: answerQuestion.value.id,
      projectId: userIdentity.value?.projectId,
      orgId: userIdentity.value?.orgId,
      identityId: userIdentity.value?.id,
      accountId: userIdentity.value?.accountId,
      supervisionId: userIdentity.value?.supervisionId,
      practiceType: 'QUICK', // QUICK-快速练习 FREE-自由练习 SPECIAL-专项练习
      groupId: currentGroupId.value,
      questions: [answerQuestion.value],
    };
    // console.log('userIdentity ===>', userIdentity.value);
    // console.log('params ===>', params);
    await freePracticeErrorApi(params);
  });
};

const reset = () => {
  questionData.value = [];
  answerRecord.value = [];
  Answer.value = {};
  caseAnswerObject.value = {};
  sessionStorage.removeItem('answerObject');
};

// 异常离开提示
const leavePage = () => {
  ElMessageBox.confirm('确定结束刷题吗？', { type: 'warning' }).then(() => {
    // 刷新父组件数据 主要是 错题本数量
    emits('init');

    drawerOpen.value = false;
    reset();
  });
};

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

// 辅助函数：匹配题目答案/类型
function getQuestionInfo() {
  Answer.value = {
    correct: getCorrectAnswers(answerQuestion.value),
    selected: getSelectedAnswers(answerQuestion.value),
  };
  questionData.value[0].fileFlag = isMp4File(answerQuestion.value?.url || '');
}

// 辅助函数：判断文件类型是否为 mp4
function isMp4File(url: string) {
  const data = defile(url || '').split('.');
  return data[data.length - 1] === 'mp4';
}

// 选择选项
const selectOption = (option: QuestionListAnswerItem, questionType: string) => {
  if (answerQuestion.value?.finish) return;
  switch (questionType) {
    case 'RESOURCE':
    case 'MULTIPLE': {
      questionData.value[0]?.answer?.forEach((item: QuestionListAnswerItem) => {
        if (item?.number === option?.number) item.selected = !item?.selected;
      });
      break;
    }
    default:
      questionData.value[0]?.answer?.forEach((item: QuestionListAnswerItem) => {
        if (item?.number === option?.number?.toUpperCase()) {
          item.selected = true;
        } else item.selected = false;
      });
      break;
  }
};

defineExpose<{
  open: () => void;
}>({
  open: () => {
    currentGroupId.value = generateGroupId();
    drawerOpen.value = true;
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

// 九宫格图片布局样式
.question-image-box {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 8px !important;
  width: 100% !important;
  max-width: 100% !important;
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
</style>
