<script setup lang="ts">
import { getQuestionBankDetailApi, type QuestionVo } from '@/data/onlineLearningApi/eventManagementApi';
import type { answerObj, answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { defile } from '@/utils/jsencrypt';
import { QUESTION_CONFIG_TYPE } from './config';
import { useLoading } from '@/composables/useLoading';
import { computed, ref } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';
import { sortBy } from 'lodash';
const { loading, wrapLoading } = useLoading();
const answerList = ref<QuestionListAnswerItem[]>([]);
const Answer = ref<answerObj>({
  correct: undefined,
  selected: undefined,
});
const form = ref<QuestionVo>({ sysActivityStudyQuestionBos: [] });
const infoDialog = ref(false);
// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');

const cancel = () => {
  infoDialog.value = false;
  videoDialog.value = false;
  form.value = { sysActivityStudyQuestionBos: [] };
  answerList.value = [];
  Answer.value = {
    correct: undefined,
    selected: undefined,
  };
};

const getQuestionDetail = (id: string) => {
  wrapLoading(async () => {
    if (id) {
      await getQuestionBankDetailApi({ id: id }).then((res) => {
        form.value = res.data;
        answerList.value = res.data.answer ?? [];
        Answer.value = {
          correct: getCorrectAnswers(),
          selected: getSelectedAnswers(),
        };
        if (res.data.url) {
          const data = defile(res.data.url).split('.');
          form.value.fileFlag = data[data.length - 1] == 'mp4';
        }
      });
    }
  });
};

type DetailFile = {
  id?: string | number;
  filePath?: string;
  fileUrl?: string;
  ossId?: string;
};

const questionFiles = computed<DetailFile[]>(() => {
  if (form.value.sysFiles?.length) return form.value.sysFiles;
  return form.value.questionFile ?? [];
});

const caseQuestionList = computed<answerQuestionListItem[]>(() => {
  const data = form.value as QuestionVo & { questionStudyQuestionBos?: answerQuestionListItem[] };
  return data.sysActivityStudyQuestionBos?.length ? data.sysActivityStudyQuestionBos : (data.questionStudyQuestionBos ?? []);
});

const getFileUrl = (file: DetailFile) => file.filePath ?? file.fileUrl ?? '';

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

function getPreviewList(files: DetailFile[] = []) {
  return files
    .filter((item) => !isMp4File(getFileUrl(item)))
    .map((item) => defile(getFileUrl(item)))
    .filter(Boolean);
}

function getPreviewIndex(image: DetailFile, files: DetailFile[] = []) {
  const previewList = getPreviewList(files);
  const url = defile(getFileUrl(image));
  return previewList.indexOf(url);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getParseFilePreviewList(files: any[] = []) {
  return files.map((item) => defile(item.filePath)).filter(Boolean);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getParseFilePreviewIndex(image: any, files: any[] = []) {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
}

defineExpose<{
  open: (id: string) => void;
}>({
  open: (id: string) => {
    infoDialog.value = true;
    getQuestionDetail(id);
  },
});
</script>

<template>
  <DrawerDialog title="详情" v-model="infoDialog" size="80%" append-to-body destroy-on-close @close="cancel">
    <el-form style="margin: 0 50px; padding: 50px; background-color: #f9f9f9" ref="questionFormRef" :model="form" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="24">
          <!-- <el-form-item label="">【{{ QUESTION_CONFIG_TYPE[form.questionType ?? ''] }}】（{{ form.score }}分）{{ form.describetion }}</el-form-item> -->
          <el-form-item label="">【{{ QUESTION_CONFIG_TYPE[form.questionType ?? ''] }}】{{ form.describetion }}</el-form-item>
        </el-col>
      </el-row>
      <template v-if="form.questionType !== 'CASE_STUDY_QUESTION'">
        <el-row :gutter="20">
          <el-col :span="12" v-if="questionFiles.length">
            <el-form-item label="">
              <el-scrollbar max-height="240px">
                <div :class="['question-image-box', `grid-${questionFiles.length > 9 ? 9 : questionFiles.length}`]" style="padding-right: 20px">
                  <div v-for="image in questionFiles" :key="image.id ?? image.ossId" class="question-image-item">
                    <div v-if="isMp4File(getFileUrl(image))" class="video-wrapper" @click="() => handleViewVideo(getFileUrl(image))">
                      <el-image class="video-snapshot" :src="defile(getFileUrl(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                      <img src=" @/assets/images/play.png" class="play-icon" />
                    </div>
                    <el-image
                      v-else
                      class="question-image"
                      :src="defile(getFileUrl(image)) || ''"
                      :preview-src-list="getPreviewList(questionFiles)"
                      :initial-index="getPreviewIndex(image, questionFiles)"
                      alt="题目相关图片" />
                  </div>
                </div>
              </el-scrollbar>
            </el-form-item>
          </el-col>
          <el-col :span="questionFiles.length ? 12 : 24">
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
        <div>
          <span style="color: red">{{ '正确答案:' }}</span>
          <span style="margin-left: 5px">{{ Answer?.correct?.join('、') || '' }}</span>
        </div>
        <el-row :gutter="20" v-if="form?.parse?.length">
          <el-col :span="24">
            <el-form-item label="">答案解析：{{ form.parse }}</el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="form.parseFiles && form.parseFiles.length > 0">
          <el-col :span="24">
            <el-form-item label="">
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
        <el-row :gutter="20" v-if="questionFiles.length">
          <el-col :span="24">
            <el-form-item label="">
              <el-scrollbar max-height="240px">
                <div :class="['question-image-box', `grid-${questionFiles.length > 9 ? 9 : questionFiles.length}`]" style="padding-right: 20px">
                  <div v-for="image in questionFiles" :key="image.id ?? image.ossId" class="question-image-item">
                    <div v-if="isMp4File(getFileUrl(image))" class="video-wrapper" @click="() => handleViewVideo(getFileUrl(image))">
                      <el-image class="video-snapshot" :src="defile(getFileUrl(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                      <img src=" @/assets/images/play.png" class="play-icon" />
                    </div>
                    <el-image
                      v-else
                      class="question-image"
                      :src="defile(getFileUrl(image)) || ''"
                      :preview-src-list="getPreviewList(questionFiles)"
                      :initial-index="getPreviewIndex(image, questionFiles)"
                      alt="题目相关图片" />
                  </div>
                </div>
              </el-scrollbar>
            </el-form-item>
          </el-col>
        </el-row>
        <CaseQuestionAnswer :list="caseQuestionList" readonly />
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
