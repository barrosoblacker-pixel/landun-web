<script setup lang="ts">
import { getQuestionCaseDetailApi, getQuestionDetailApi, type QuestionVo } from '@/data/onlineLearningApi/eventManagementApi';
import { defile } from '@/utils/jsencrypt';
import { QUESTION_CONFIG_TYPE, QUESTION_ITEM_TYPE } from './config';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';
import type { answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { intersection, sortBy } from 'lodash';
import { useLoading } from '@/composables/useLoading';
import { computed, ref } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const { loading, wrapLoading } = useLoading();
const props = defineProps<{ isQuestionBank?: boolean }>();
const answerList = ref<QuestionListAnswerItem[]>([]);
const form = ref<QuestionVo>({ sysActivityStudyQuestionBos: [] });
const infoDialog = ref(false);
const showCase = ref(false);
// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');

// 与编辑弹窗保持一致：题库管理场景不展示主观题枚举。
const caseQuestionType = computed(() => {
  const typeMap = { ...QUESTION_ITEM_TYPE };
  if (props.isQuestionBank) {
    delete typeMap.SUBJECTIVE_QUESTIONS;
  }
  return typeMap;
});

const cancel = () => {
  infoDialog.value = false;
  videoDialog.value = false;
  form.value = { sysActivityStudyQuestionBos: [] };
  answerList.value = [];
};

const getQuestionDetail = (row: answerQuestionListItem, isCase?: boolean) => {
  wrapLoading(async () => {
    if (row.id) {
      if (isCase) {
        await getQuestionCaseDetailApi(row?.id).then((res) => {
          form.value = res.data;
          answerList.value = res.data.answer ?? [];
          if (res.data.url) {
            const data = defile(res.data.url).split('.');
            form.value.fileFlag = data[data.length - 1] == 'mp4';
          }
        });
      } else {
        await getQuestionDetailApi(row?.id).then((res) => {
          form.value = res.data;
          answerList.value = res.data.answer ?? [];
          if (res.data.url) {
            const data = defile(res.data.url).split('.');
            form.value.fileFlag = data[data.length - 1] == 'mp4';
          }
        });
      }
    } else {
      form.value = { ...row, sysActivityStudyQuestionBos: [] };
      answerList.value = (row?.answer as unknown as QuestionListAnswerItem[]) ?? [];
    }
  });
};

// 辅助函数：获取正确的答案列表
function getCorrectAnswers() {
  return sortBy(
    answerList.value.filter((item: QuestionListAnswerItem) => item.correct).map((item: QuestionListAnswerItem) => (item.number || '').toUpperCase())
  );
}

// 辅助函数：获取选中的答案列表
function getSelectedAnswers() {
  return sortBy(
    answerList.value.filter((item: QuestionListAnswerItem) => item.selected).map((item: QuestionListAnswerItem) => (item.number || '').toUpperCase())
  );
}

// 查看当前视频
const handleViewVideo = (url: string) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

// 辅助函数：判断文件类型是否为 mp4
function isMp4File(url: string) {
  const data = defile(url || '').split('.');
  return data[data.length - 1] === 'mp4';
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

function getParseFilePreviewList(files: FileLike[] = []) {
  return files.map((item) => defile(item.filePath)).filter(Boolean);
}

function getParseFilePreviewIndex(image: FileLike, files: FileLike[] = []) {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
}

defineExpose<{
  open: (row: answerQuestionListItem, isCase?: boolean) => void;
}>({
  open: (row: answerQuestionListItem, isCase?: boolean) => {
    showCase.value = isCase ?? false;
    infoDialog.value = true;
    getQuestionDetail(row, isCase);
  },
});
</script>

<template>
  <DrawerDialog title="详情" v-model="infoDialog" size="85%" append-to-body destroy-on-close @close="cancel">
    <el-form style="margin: 0 50px; padding: 50px; background-color: #f9f9f9" ref="questionFormRef" :model="form" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label=""
            >【{{ showCase ? caseQuestionType[form.questionType ?? ''] : QUESTION_CONFIG_TYPE[form.questionType ?? ''] }}】{{
              form.describetion
            }}</el-form-item
          >
        </el-col>
      </el-row>
      <template v-if="form.questionType !== 'CASE_STUDY_QUESTION'">
        <el-row :gutter="20">
          <el-col :span="12" v-if="form.sysFiles?.length">
            <el-form-item label="">
              <el-scrollbar max-height="240px">
                <div :class="['question-image-box', `grid-${form.sysFiles.length > 9 ? 9 : form.sysFiles.length}`]" style="padding-right: 20px">
                  <div v-for="image in form.sysFiles" :key="image.id" class="question-image-item">
                    <div v-if="isMp4File(image.filePath)" class="video-wrapper" @click="() => handleViewVideo(image.filePath)">
                      <el-image class="video-snapshot" :src="defile(image.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                      <img src=" @/assets/images/play.png" class="play-icon" />
                    </div>
                    <el-image
                      v-else
                      class="question-image"
                      :src="defile(image.filePath) || ''"
                      :preview-src-list="getPreviewList(form.sysFiles)"
                      :initial-index="getPreviewIndex(image, form.sysFiles)"
                      alt="题目相关图片" />
                  </div>
                </div>
              </el-scrollbar>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="">
              <div style="width: 100%">
                <div
                  :class="item?.correct ? 'selected' : null"
                  style="background-color: #f2f2f2; margin-bottom: 20px; padding: 5px 20px; border-radius: 5px"
                  v-for="item in answerList"
                  :key="item.id">
                  {{ item.number }} {{ item.content }}
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="note flex">
          <div
            style="margin-right: 10px"
            v-if="
              !(intersection([...(getSelectedAnswers() || [])], [...(getCorrectAnswers() || [])])?.length === getCorrectAnswers()?.length) &&
              getSelectedAnswers()?.length
            ">
            <span style="color: red; font-weight: 700">{{ '错误,您的答案为：' }}</span>
            <span style="margin-left: 5px">{{ getSelectedAnswers()?.join('、') || '' }}</span>
          </div>
          <div>
            <span style="color: red" class="text-[13px]">{{ '正确答案:' }}</span>
            <span style="margin-left: 5px">{{ getCorrectAnswers()?.join('、') || '' }}</span>
          </div>
        </div>
        <el-row :gutter="20" v-if="form?.parse?.length">
          <el-col :span="24">
            <el-form-item label="">答案解析：{{ form.parse }}</el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="form.parseFiles && form.parseFiles.length > 0">
          <el-col :span="24">
            <el-form-item label="">
              <!-- 后端返回 parseFiles 用于回显答案解析图片，单独展示避免影响题目附件样式。 -->
              <div class="parse-file-list">
                <el-image
                  v-for="image in form.parseFiles"
                  :key="image.id"
                  class="parse-file-image"
                  :src="defile(image.filePath) || ''"
                  :preview-src-list="getParseFilePreviewList(form.parseFiles)"
                  :initial-index="getParseFilePreviewIndex(image, form.parseFiles)"
                  fit="cover"
                  alt="答案解析图片" />
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </template>
      <template v-else>
        <el-row :gutter="20" v-if="form.sysFiles && form.sysFiles.length > 0">
          <el-col :span="24">
            <el-form-item label="">
              <el-scrollbar max-height="240px">
                <div :class="['question-image-box', `grid-${form.sysFiles.length > 9 ? 9 : form.sysFiles.length}`]" style="padding-right: 20px">
                  <div v-for="image in form.sysFiles" :key="image.id" class="question-image-item">
                    <div v-if="isMp4File(image.filePath)" class="video-wrapper" @click="() => handleViewVideo(image.filePath)">
                      <el-image class="video-snapshot" :src="defile(image.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                      <img src=" @/assets/images/play.png" class="play-icon" />
                    </div>
                    <el-image
                      v-else
                      class="question-image"
                      :src="defile(image.filePath) || ''"
                      :preview-src-list="getPreviewList(form.sysFiles)"
                      :initial-index="getPreviewIndex(image, form.sysFiles)"
                      alt="题目相关图片" />
                  </div>
                </div>
              </el-scrollbar>
            </el-form-item>
          </el-col>
        </el-row>
        <CaseQuestionAnswer :list="form.sysActivityStudyQuestionBos ?? []" readonly />
      </template>
    </el-form>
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
      <video style="max-height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl)" />
    </el-dialog>
  </DrawerDialog>
</template>
<style scoped lang="scss">
.note {
  padding: 10px 0;
}

.parse-file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
}

.parse-file-image {
  width: 160px;
  height: 120px;
  cursor: pointer;
}

.question-image-box {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
}

.question-image-box .question-image-item {
  width: 100px;
  height: 100px;
  overflow: hidden;
  position: relative;
  border-radius: 4px;
}

.question-image-box .question-image {
  width: 100%;
  height: 100%;
  min-height: unset !important;
  max-height: unset !important;
  object-fit: cover;
  cursor: pointer;
}

.question-image-box .video-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.question-image-box .video-snapshot {
  width: 100%;
  height: 100%;
  min-height: unset !important;
  max-height: unset !important;
  object-fit: cover;
  cursor: pointer;
}

.question-image-box .play-icon {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 30px;
  height: 30px;
  cursor: pointer;
}

.selected {
  background-color: #dcf2ff !important;
}
</style>
