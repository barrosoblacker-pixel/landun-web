<template>
  <div
    class="flex-1 flex flex-col overflow-y-auto text-[14px]"
    :class="{ 'case-answer-readonly': readonly, 'case-answer-editable': !readonly }"
    v-if="questionsList.length">
    <div v-for="(item, questionIndex) in questionsList ?? []" :key="item.id">
      <div class="case_question_box">
        <!-- <h3>
          <span>{{ `${questionIndex + 1 + '、'}(${QUESTION_ITEM_TYPE[item.questionType || '']})` }}</span>
          <span v-if="item.score != null">{{ `（${item.score}分）` }}</span>
          {{ item?.describetion || '' }}
        </h3> -->
        <h3>
          <span>{{ `${questionIndex + 1 + '、'}(${QUESTION_ITEM_TYPE[item.questionType || '']})` }}</span>
          <span v-if="!readonly">{{ `（${item.score}分）` }}</span>
          {{ item?.describetion || '' }}
        </h3>
        <div class="flex-1 overflow-y-hidden flex" v-if="item.questionType !== 'SUBJECTIVE_QUESTIONS'">
          <div
            v-if="item.sysFiles?.length"
            :class="['case_question-image-box', 'overflow-y-auto', `grid-${item.sysFiles.length > 9 ? 9 : item.sysFiles.length}`]">
            <div v-for="image in item.sysFiles" :key="image.id || image.filePath" class="question-image-item">
              <div v-if="isMp4File(image.filePath)" class="video-wrapper" @click="() => handleViewVideo(image.filePath)">
                <el-image class="video-snapshot cursor-pointer" :src="defile(image.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                <img src=" @/assets/images/play.png" class="play-icon cursor-pointer" />
              </div>
              <el-image
                v-else
                class="question-image"
                :src="defile(image.filePath) || ''"
                :preview-src-list="getPreviewList(item.sysFiles)"
                :initial-index="getPreviewIndex(image, item.sysFiles)"
                alt="题目相关图片" />
            </div>
          </div>
          <div class="case_options">
            <div
              v-for="(option, answerIndex) in item?.answer || []"
              :key="answerIndex"
              class="case_option"
              :class="{
                selected: option.selected,
              }"
              @click="() => selectOption(option, item?.questionType || '', String(item?.id ?? ''))">
              <span>{{ `${option?.number || ''}、`.toUpperCase() }}</span>
              <span>{{ option.content }}</span>
            </div>
          </div>
        </div>
        <div v-else>
          <el-input
            :type="'textarea'"
            v-model="item.remark"
            :disabled="readonly"
            @input="(val: string) => handleSubjectivity(item, val, String(item?.id ?? ''))"
            :rows="5"
            maxlength="800"
            show-word-limit />
        </div>
        <template v-if="readonly">
          <div class="note" style="display: flex">
            <div
              style="margin-right: 10px"
              v-if="
                !(
                  intersection([...(getSelectedAnswers(item) || [])], [...(getCorrectAnswers(item) || [])])?.length ===
                    getCorrectAnswers(item)?.length && [...(getCorrectAnswers(item) || [])]?.length === [...(getSelectedAnswers(item) || [])]?.length
                ) && getSelectedAnswers(item)?.length
              ">
              <span style="color: red; font-weight: 700">{{ '错误,您的答案为：' }}</span>
              <span style="margin-left: 5px">{{ getSelectedAnswers(item)?.join('、') || '' }}</span>
            </div>
            <div v-if="item.questionType !== 'SUBJECTIVE_QUESTIONS'">
              <span style="color: red">{{ '正确答案:' }}</span>
              <span style="margin-left: 5px">{{ getCorrectAnswers(item)?.join('、') || '' }}</span>
            </div>
            <div v-else class="w-full">
              <el-form-item label="评分" required style="margin: 0">
                <el-input
                  v-if="isScore"
                  class="w-full max-w-400px"
                  v-model="numObj[item.id ?? '']"
                  type="number"
                  :max="item.score"
                  :min="0"
                  @input="(val: string) => handleInput(val, `${item.id ?? ''}`, item)" />
                <el-input v-else class="w-full max-w-400px" v-model="item.remarkScore" disabled />
              </el-form-item>
            </div>
          </div>
          <div v-if="item?.parse?.length" class="detail_analysis">
            <span>{{ '答案解析：' }}</span>
            <span>{{ item?.parse }}</span>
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
        </template>
      </div>
    </div>
  </div>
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
import { defile } from '@/utils/jsencrypt';
import type { answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { intersection } from 'remeda';
import { QUESTION_ITEM_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import { nextTick, ref, watch } from 'vue';
import { sortBy } from 'lodash';

const props = withDefaults(defineProps<{ list?: Array<answerQuestionListItem>; readonly?: boolean; isScore?: boolean }>(), {
  readonly: false,
  list: () => [],
  isScore: false,
});
const emits = defineEmits<{
  (e: 'updateAnswerObj', answerObj: Record<string, string | Array<string>>): void;
  (e: 'caseScore', data: { remarkScore?: string; id: string; answerDetailsId: string }): void;
}>();
// 答案列表
const answerObject = ref<Record<string, string | Array<string>>>({});
// 题目数据
const questionsList = ref<Array<answerQuestionListItem>>([]);
// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');
const numObj = ref<Record<string, number | undefined>>({});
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

const getPreviewList = (files: Array<{ filePath?: string }> = []) => {
  return files
    .filter((item) => !isMp4File(item.filePath || ''))
    .map((item) => defile(item.filePath || ''))
    .filter(Boolean);
};

const getPreviewIndex = (image: { filePath?: string }, files: Array<{ filePath?: string }> = []) => {
  const previewList = getPreviewList(files);
  const url = defile(image.filePath || '');
  return previewList.indexOf(url);
};

const getParseFilePreviewList = (files: Array<{ filePath?: string }> = []) => {
  return files.map((item) => defile(item.filePath || '')).filter(Boolean);
};

const getParseFilePreviewIndex = (image: { filePath?: string }, files: Array<{ filePath?: string }> = []) => {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath || '');
  return previewList.indexOf(url);
};

// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

// 主观题回答
const handleSubjectivity = debounceFn((row: answerQuestionListItem, val: string, parentId: string) => {
  questionsList.value.forEach((item: answerQuestionListItem) => {
    if (item?.id === row.id) {
      item.remark = val ?? '';
    }
    if (val?.length) {
      answerObject.value[parentId] = val;
    } else {
      delete answerObject.value[parentId];
    }
  });
  getNewAnswer();
}, 500);

const handleInput = (val: string, id: string, row: answerQuestionListItem) => {
  const isOk = val?.length && Number(val) <= Number(row.score);
  if (Number(val) > Number(row.score)) delete numObj.value?.[id];
  emits('caseScore', { remarkScore: isOk ? val : undefined, id: id, answerDetailsId: row.activityAnswerDetailsId ?? '' });
  questionsList.value.forEach((item: answerQuestionListItem) => {
    if (item?.id === row.id) {
      item.remarkScore = isOk ? val : undefined;
    }
  });
};

// 选择选项
const selectOption = (option: QuestionListAnswerItem, questionType: string, parentId: string) => {
  if (props.readonly) return;
  switch (questionType) {
    case 'RESOURCE':
    case 'MULTIPLE':
    case 'INDETERMINATE_QUESTIONS': {
      questionsList.value.forEach((item: answerQuestionListItem) => {
        if (item?.id === parentId) {
          item.answer?.forEach((item: QuestionListAnswerItem) => {
            if (item?.number === option?.number) item.selected = !item?.selected;
          });
        }
      });
      break;
    }
    default:
      questionsList.value.forEach((item: answerQuestionListItem) => {
        if (item?.id === parentId) {
          item.answer?.forEach((item: QuestionListAnswerItem) => {
            if (item?.number === option?.number) {
              item.selected = true;
            } else item.selected = false;
          });
        }
      });
      break;
  }
  getNewAnswer();
};

const getNewAnswer = () => {
  nextTick(() => {
    questionsList.value.map((item: answerQuestionListItem) => {
      if (item.questionType === 'SUBJECTIVE_QUESTIONS') {
        if (item.remark?.length && item.id) {
          answerObject.value[item.id ?? ''] = item.remark ?? '';
        } else {
          delete answerObject.value[item.id ?? ''];
        }
      } else {
        const answerList =
          item.answer
            ?.filter((item) => item.selected)
            .map((item) => item.number ?? '')
            .filter(Boolean) ?? [];
        if (item?.id && answerList?.length) {
          answerObject.value[item.id ?? ''] = answerList;
        } else {
          delete answerObject.value[item.id ?? ''];
        }
      }
    });
    emits('updateAnswerObj', answerObject.value);
  });
};

watch(
  () => props.list,
  (val) => {
    questionsList.value = val ?? [];
  },
  { immediate: true, deep: true }
);

defineExpose<{
  clear: () => void;
  clearData: () => void;
}>({
  clear: () => (numObj.value = {}),
  clearData: () => {
    numObj.value = {};
    answerObject.value = {};
  },
});
</script>

<style lang="scss" scoped>
@use '../styles/answer_Black.scss' as *;
.case_question_box {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
  padding-bottom: 24px;
  overflow: hidden;
  padding-left: 8px;

  .case_question-image-box {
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

  .case_options {
    width: 50%;
    display: flex;
    flex-direction: column;
    height: auto;
    gap: 25px;
    padding: 0 30px;

    .case_option {
      padding: 10px 15px;
      border: 0;
      border-radius: 5px;
      cursor: pointer;
      background: #edecec;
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

.case-answer-readonly .case_option {
  cursor: default;
}

.case-answer-editable .case_option:hover {
  background: #257ad6 !important;
  color: #f2f2f2;
}

.case_option.selected {
  background: #b4dff8 !important;
  color: #37a9eb;
  border-color: #007bff;
}
.case_option.error {
  background: #ffd5d5 !important;
  color: #e15a5a;
  border-color: #ffd5d5;
}

.case_option.success {
  background: #b4dff8 !important;
  color: #37a9eb;
  border-color: #007bff;
}
</style>
