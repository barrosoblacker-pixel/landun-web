<template>
  <DrawerDialog title="详情" v-model="infoDialog" size="85%" append-to-body destroy-on-close @close="cancel">
    <template #header>
      <div style="display: flex; justify-content: space-between">
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="infoDialog = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>

        <div></div>
      </div>
    </template>
    <el-form style="margin: 0 50px; padding: 50px; background-color: #f9f9f9" ref="questionFormRef" :model="form" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="">【{{ QUESTION_CONFIG_TYPE[form.type ?? ''] }}】{{ form.title }}</el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="questionFiles.length ? 12 : 24" v-if="questionFiles.length">
          <el-form-item class="w-full h-full overflow-y-auto max-h-240px px-10px">
            <div class="question-file-list">
              <div v-for="image in questionFiles" :key="image.id ?? image.ossId" class="question-file-item">
                <div v-if="isMp4File(getFilePath(image))" class="video-wrapper" @click="() => handleViewVideo(getFilePath(image))">
                  <el-image class="video-snapshot" :src="defile(getFilePath(image)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                  <img
                    style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 30px; height: 30px; cursor: pointer"
                    src="@/assets/images/play.png"
                    class="play-icon" />
                </div>
                <el-image
                  v-else
                  class="question-image"
                  :src="defile(getFilePath(image)) || ''"
                  :preview-src-list="getPreviewList(questionFiles)"
                  :initial-index="getPreviewIndex(image, questionFiles)"
                  fit="cover"
                  alt="题目相关图片" />
              </div>
            </div>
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
      <div class="note flex">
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
<script setup>
import { detailTestQuestionApi } from '@/data/onlineLearningApi/studyDataConfigApi';
import { useLoading } from '@/composables/useLoading';
import { ref, computed } from 'vue';
import { sortBy } from 'lodash';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config.ts';
import { defile } from '@/utils/jsencrypt';

const { loading, wrapLoading } = useLoading();
const answerList = ref([]);
const form = ref({});
const infoDialog = ref(false);
// 视频播放开关
const videoDialog = ref(false);
const videoDialogUrl = ref('');

// 查看当前视频
const handleViewVideo = (url) => {
  videoDialogUrl.value = url;
  videoDialog.value = true;
};

// 辅助函数：判断文件类型是否为 mp4
function isMp4File(url) {
  const data = defile(url || '').split('.');
  return data[data.length - 1] === 'mp4';
}

function getFilePath(file = {}) {
  return file.filePath || file.fileUrl || file.url || '';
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

const questionFiles = computed(() => {
  return form.value.files || form.value.sysFiles || form.value.questionFile || [];
});

function getParseFilePreviewList(files = []) {
  return files.map((item) => defile(item.filePath)).filter(Boolean);
}

function getParseFilePreviewIndex(image, files = []) {
  const previewList = getParseFilePreviewList(files);
  const url = defile(image.filePath);
  return previewList.indexOf(url);
}

const cancel = () => {
  infoDialog.value = false;
  videoDialog.value = false;
  videoDialogUrl.value = '';
  form.value = {};
  answerList.value = [];
};

const getQuestionDetail = (row) => {
  wrapLoading(async () => {
    await detailTestQuestionApi({ id: row?.id }).then((res) => {
      form.value = res.data || {};
      answerList.value = res.data.answer ?? [];
    });
  });
};
// 辅助函数：获取正确的答案列表
function getCorrectAnswers() {
  return sortBy(answerList.value.filter((item) => item.correct).map((item) => (item.number || '').toUpperCase()));
}
defineExpose({
  open: (row) => {
    infoDialog.value = true;
    getQuestionDetail(row);
  },
});
</script>
<style scoped lang="scss">
.note {
  padding: 10px 0;
}

.selected {
  background-color: #dcf2ff !important;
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

.question-file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 100%;
}

.question-file-item {
  width: 100px;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  cursor: pointer;

  .question-image {
    width: 100px;
    height: 100px;
    object-fit: cover;
  }

  .video-wrapper {
    position: relative;
    width: 100px;
    height: 100px;

    .video-snapshot {
      width: 100px;
      height: 100px;
      object-fit: cover;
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
  }
}
</style>
