<template>
  <DrawerDialog
    class="detail-question-drawer"
    :with-header="false"
    title="详情"
    :show-close="false"
    v-model="drawerVisible"
    size="80%"
    append-to-body
    @close="handleClose">
    <div class="detail-question-layout">
      <div class="back-btn-container">
        <div class="cursor-pointer flex items-center w-[100px]" @click="handleClose">
          <el-icon size="16" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 8px; color: #3f97f8">返回</span>
        </div>
      </div>
      <el-form class="detail-question-form">
        <div class="question-header-sticky">
          <el-row :gutter="20">
            <el-col :span="24">
              <!-- <el-form-item label="">【{{ getQuestionTypeLabel(form.questionType) }}】（{{ form.score }}分）{{ form.description }}</el-form-item> -->
              <el-form-item label="">【{{ getQuestionTypeLabel(form.questionType) }}】{{ form.description || form.describetion }}</el-form-item>
            </el-col>
          </el-row>
          <template v-if="form.questionType === 'CASE_STUDY_QUESTION' && detailFiles.length">
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="">
                  <el-scrollbar max-height="260px">
                    <div :class="['question-image-box', `grid-${detailFiles.length > 9 ? 9 : detailFiles.length}`]" style="padding-right: 20px">
                      <div v-for="item in detailFiles" :key="getFileKey(item)" class="question-image-item">
                        <div v-if="isMp4File(getFilePath(item))" class="video-wrapper" @click="clickVideo(item)">
                          <el-image class="video-snapshot" :src="defile(getFilePath(item)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                          <img src="@/assets/images/play.png" class="play-icon" />
                        </div>
                        <el-image
                          v-else
                          class="question-image"
                          :src="defile(getFilePath(item))"
                          :preview-src-list="getPreviewList(detailFiles)"
                          :initial-index="getPreviewIndex(item, detailFiles)" />
                      </div>
                    </div>
                  </el-scrollbar>
                </el-form-item>
              </el-col>
            </el-row>
          </template>
        </div>
        <div class="question-scroll-content">
          <template v-if="form.questionType !== 'CASE_STUDY_QUESTION'">
            <el-row :gutter="20">
              <el-col :span="12" v-if="form.files?.length">
                <el-form-item label="">
                  <el-scrollbar max-height="260px">
                    <div :class="['question-image-box', `grid-${form.files.length > 9 ? 9 : form.files.length}`]" style="padding-right: 20px">
                      <div v-for="item in form.files || []" :key="item.id" class="question-image-item">
                        <div v-if="isMp4File(getFilePath(item))" class="video-wrapper" @click="clickVideo(item)">
                          <el-image class="video-snapshot" :src="defile(getFilePath(item)) + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
                          <img src="@/assets/images/play.png" class="play-icon" />
                        </div>
                        <el-image
                          v-else
                          class="question-image"
                          :src="defile(getFilePath(item))"
                          :preview-src-list="getPreviewList(form.files)"
                          :initial-index="getPreviewIndex(item, form.files)" />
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
                      v-for="item in props.answerList"
                      :key="item.id">
                      {{ item.number }} {{ item.content }}
                    </div>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20" v-if="form.parse" class="long-text-container">
              <el-col :span="24">
                <el-form-item label="">答案解析：{{ form.parse }}</el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20" v-if="form.parseFiles && form.parseFiles.length > 0">
              <el-col :span="24">
                <el-form-item label="">
                  <!-- 后端返回 parseFiles 用于回显答案解析图片。 -->
                  <div class="parse-file-list">
                    <el-image
                      v-for="image in form.parseFiles"
                      :key="image.id"
                      class="parse-file-image"
                      :src="defile(image.filePath)"
                      :preview-src-list="form.parseFiles.map((item) => defile(item.filePath))"
                      fit="cover" />
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </template>
          <template v-else>
            <CaseQuestionAnswer class="case-question-override" :list="form.sysActivityStudyQuestionBos ?? []" readonly />
          </template>
        </div>
      </el-form>
    </div>

    <!-- 视频播放弹框 -->
    <el-dialog title="播放视频" v-model="videoDialog" width="50%" destroy-on-close>
      <video style="height: 500px; width: 100%" controls autoplay :src="defile(videoUrl || '')"></video>
    </el-dialog>
  </DrawerDialog>
</template>

<script setup>
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { ref, watch, computed } from 'vue';
import { defile } from '@/utils/jsencrypt';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  formData: {
    type: Object,
    default: () => ({}),
  },
  answerList: {
    type: Array,
    default: () => [],
  },
});

const emits = defineEmits(['update:visible', 'close']);
const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emits('update:visible', val),
});
const typeOptions = [
  { label: '单选题', value: 'SINGLE' },
  { label: '多选题', value: 'MULTIPLE' },
  { label: '判断题', value: 'JUDGE' },
  { label: '看图/视频答题', value: 'RESOURCE' },
  { label: '案例题', value: 'CASE_STUDY_QUESTION' },
];

const handleClose = () => {
  drawerVisible.value = false;
};

const getQuestionTypeLabel = (val) => {
  const item = typeOptions.find((i) => i.value === val);
  return item ? item.label : '';
};

const getFilePath = (file) => file?.filePath || file?.fileUrl || file?.url || '';
const getFileKey = (file) => file?.id || file?.ossId || getFilePath(file);

const getPreviewList = (files = []) => {
  return files
    .filter((item) => !isMp4File(getFilePath(item)))
    .map((item) => defile(getFilePath(item)))
    .filter(Boolean);
};

const getPreviewIndex = (image, files = []) => {
  const previewList = getPreviewList(files);
  const url = defile(getFilePath(image));
  return previewList.indexOf(url);
};

// 案例题可能来自题库或活动配置，附件字段保持和 DataCenter 详情一致。
const detailFiles = computed(() => form.value.files || form.value.sysFiles || form.value.questionFile || []);

const isMp4File = (url) => {
  const extension = defile(url || '')
    .split('.')
    .pop()
    ?.toLowerCase();
  return extension === 'mp4';
};

const form = ref({});
watch(
  () => props.formData,
  (val) => {
    form.value = { ...val, sysActivityStudyQuestionBos: val?.sysActivityStudyQuestionBos ?? [] };
    // 处理文件数据，确保files数组存在
    if (!form.value.files) {
      form.value.files = [];
    }
  },
  { immediate: true }
);

const videoDialog = ref(false);
const videoUrl = ref('');

const clickVideo = (item) => {
  videoUrl.value = getFilePath(item);
  videoDialog.value = true;
};
</script>

<style scoped>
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

.detail-question-layout {
  display: flex;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
}

.back-btn-container {
  flex-shrink: 0;
  padding-top: 30px;
}

:deep(.el-form.detail-question-form) {
  padding: 40px 50px 30px;
  width: 85%;
  background-color: #f9f9f9;
  border-radius: 8px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
  margin-top: 30px;
  overflow: hidden;
  box-sizing: border-box;
}

.question-header-sticky {
  flex-shrink: 0;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 15px;
  margin-bottom: 20px;
}

.question-scroll-content {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;
}

.case-question-override {
  flex: none !important;
  overflow-y: visible !important;
}

.long-text-container {
  :deep(.el-form-item__content) {
    width: 100%;
    max-width: 100%;
    word-break: break-all;
    overflow-wrap: break-word;
    white-space: normal;
  }
}
</style>

<style lang="scss">
.detail-question-drawer {
  .permission-drawer-body {
    overflow: hidden !important;
    height: 100%;
    box-sizing: border-box;
  }
}
</style>
