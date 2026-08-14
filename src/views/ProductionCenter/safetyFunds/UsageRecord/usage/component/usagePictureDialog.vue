<template>
  <DefaultDialog :lock-scroll="false" title="图片" v-model="dialogVoucherVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <div>
      <div v-for="([recordName], groupIdx) in Object.entries(fileMap)" :key="groupIdx">
        <div>
          <p>{{ recordName }}</p>
        </div>
        <div class="flex">
          <FileUpload
            :nameWidth="430"
            :disabled="true"
            :show-tips="false"
            :file-type="['jpg', 'jpeg', 'png']"
            :uploadType="'picture'"
            :limit="fileMap[recordName].length"
            v-model="fileMap[recordName]">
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
      </div>
    </div>
  </DefaultDialog>
</template>

<script setup>
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Download, ZoomIn } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';
import { ref } from 'vue';

// 图片
const fileMap = ref({});
const dialogVoucherVisible = ref(false);
// 关闭
const dialogClosed = () => {
  dialogVoucherVisible.value = false;
};
// 打开
const dialogOpen = (fileMapObj) => {
  fileMap.value = fileMapObj;
  dialogVoucherVisible.value = true;
};
// 预览
const handlePictureCardPreview = (file) => {
  handlePreview(file.filePath);
};
// 下载
const handleDownload = (file) => {
  downloadFileByName(file.url, file.fileName);
};

defineExpose({
  dialogOpen,
});
</script>

<style lang="scss" scoped></style>
