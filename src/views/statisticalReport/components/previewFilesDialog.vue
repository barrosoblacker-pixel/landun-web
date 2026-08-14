<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="`${dialogType == 'img' ? '图片' : '附件'}预览`"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="600px"
    @close="dialogClosed">
    <el-scrollbar height="400px">
      <!-- 图片 预览 -->
      <div v-if="dialogType == 'img'">
        <FileUpload
          :multiple="true"
          :uploadType="'picture'"
          :nameWidth="430"
          :show-tips="false"
          :limit="imgFiles.length"
          :file-type="['jpg', 'jpeg', 'png']"
          v-model="imgFiles">
          <template #default>
            <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
              <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
              <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
            </div>
          </template>
          <template #file="{ file }">
            <div>
              <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
              <span class="el-upload-list__item-actions">
                <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                  <el-icon><zoom-in /></el-icon>
                </span>
                <span class="el-upload-list__item-delete" @click="handleDownload(file)">
                  <el-icon><Download /></el-icon>
                </span>
              </span>
            </div>
          </template>
        </FileUpload>
      </div>
      <!-- 附件 预览 -->
      <div v-if="dialogType == 'attachments'">
        <FileUpload
          class="w-full"
          :customModule="''"
          :labelRequired="false"
          :limit="attachmentsFiles.length"
          :showLabel="false"
          :formLabel="'附件'"
          :show-tips="false"
          :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']"
          v-model="attachmentsFiles"
          :showDownload="false"
          :showDel="dialogType !== 'detail'"
          :org-id="orgId"
          :project-id="projectId || ''">
          <template #default>
            <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
              <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
              <div class="flex item-center">
                <div style="color: #1892ff">点击上传文件</div>
              </div>
            </div>
          </template>
        </FileUpload>
      </div>
    </el-scrollbar>
  </DefaultDialog>
</template>

<script setup>
import { ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Download, UploadFilled, ZoomIn } from '@element-plus/icons-vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';

const dialogVisible = ref(false);
const dialogType = ref('');
const attachmentsFiles = ref([]);
const imgFiles = ref([]);

// 预览
const handlePictureCardPreview = (file) => {
  handlePreview(file.filePath);
};
// 下载
const handleDownload = (file) => {
  downloadFileByName(file.url, file.fileName);
};

const dialogClosed = () => {
  // 弹窗关闭时，重置表单数据
};
const showDialog = (type, files) => {
  dialogType.value = type; //新增还是编辑
  if (type == 'img') {
    imgFiles.value = files;
  } else {
    attachmentsFiles.value = files;
  }

  dialogVisible.value = true;
};

defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped>
.upload-attachments {
  :deep(.el-upload) {
    width: 100%;
  }
}
</style>
